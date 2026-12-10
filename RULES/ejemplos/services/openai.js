const UsoOpenAI = require('../models/uso-openai');

const RESPONSES_API_URL = 'https://api.openai.com/v1/responses';
const TRANSCRIPTIONS_API_URL = 'https://api.openai.com/v1/audio/transcriptions';
const DECISIONS_API_URL = 'https://api.openai.com/v1/decisions';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODELO_TEXTO_PREDETERMINADO = process.env.OPENAI_MODEL || 'gpt-6-luna';
const MODELO_DECISION_PREDETERMINADO = process.env.OPENAI_DECISIONS_MODEL || 'gpt-6-luna';
const MODELO_AUDIO_PREDETERMINADO = process.env.OPENAI_TRANSCRIPTION_MODEL || process.env.OPENAI_AUDIO_MODEL || 'gpt-4o-mini-transcribe';
const LIMITE_TEXTO = Number(process.env.LLM_MONTHLY_TEXT_QUERY_LIMIT ?? 1000);
const LIMITE_WEB = Number(process.env.LLM_MONTHLY_WEB_SEARCH_LIMIT ?? 100);
const LIMITE_AUDIO = Number(process.env.LLM_MONTHLY_AUDIO_SECONDS_LIMIT ?? 3600);
const MAX_CARACTERES_ENTRADA = 30_000;
const MAX_BYTES_AUDIO = 15_000_000;
const TIMEOUT_MS = 90_000;
const EXTENSIONES_AUDIO = {
    'audio/webm': 'webm',
    'audio/mp4': 'mp4',
    'audio/mpeg': 'mp3',
    'audio/ogg': 'ogg',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/flac': 'flac',
    'audio/x-m4a': 'm4a',
};
let registroPendiente = Promise.resolve();

function _crearConfiguracion(opciones = {}) {
    const modelo = opciones.modelo || MODELO_TEXTO_PREDETERMINADO;

    const configuracion = {
        maxTokensSalida: 1000,
        json: false,
        razonamiento: /^gpt-[56]/.test(modelo) ? 'low' : undefined,
        ...opciones,
        modelo,
    };
    return configuracion;
}

function _validarTexto(texto, maxCaracteres = MAX_CARACTERES_ENTRADA) {
    if (typeof texto !== 'string' || !texto.trim()) throw new Error('El texto no puede estar vacío.');
    if (texto.length > maxCaracteres) throw new Error(`El texto no puede superar los ${maxCaracteres.toLocaleString('en-US').replaceAll(',', '_')} caracteres.`);
}

function _crearCuerpo(input, configuracion) {
    const cuerpo = { model: configuracion.modelo, input, max_output_tokens: configuracion.maxTokensSalida, store: false };
    if (configuracion.instrucciones !== undefined) {
        cuerpo.instructions = configuracion.instrucciones;
    }
    if (configuracion.razonamiento) cuerpo.reasoning = { effort: configuracion.razonamiento };

    if (configuracion.esquema) {
        const { nombre, schema } = configuracion.esquema;
        cuerpo.text = { format: { type: 'json_schema', name: nombre, schema, strict: true } };
    } else if (configuracion.json) {
        cuerpo.text = { format: { type: 'json_object' } };
        cuerpo.instructions = `Respondé en formato JSON.\n${cuerpo.instructions || ''}`;
    }

    return cuerpo;
}

function _obtenerUso(datos) {
    const entrada = datos?.usage?.input_tokens ?? datos?.usage?.prompt_tokens ?? null;
    const salida = datos?.usage?.output_tokens ?? datos?.usage?.completion_tokens ?? null;
    const total = datos?.usage?.total_tokens ?? (entrada !== null && salida !== null ? entrada + salida : null);
    return { entrada, salida, total };
}

function _validarDecision(datos, opciones) {
    const resultado = datos.answers?.[0];
    if (!Array.isArray(datos.answers) || datos.answers.length !== 1 || !['choice', 'refusal'].includes(resultado?.type)) {
        throw new Error('OpenAI no devolvió una decisión válida.');
    }
    if (resultado.type === 'choice' && (!opciones.some(opcion => opcion.value === resultado.choice)
        || !Number.isFinite(resultado.confidence) || resultado.confidence < 0 || resultado.confidence > 1)) {
        throw new Error('OpenAI devolvió una opción o confianza inválida.');
    }

    return resultado;
}

// Comprobar y registrar juntos evita que llamadas simultáneas del servidor excedan el cupo.
// Esta cola es local: si se ejecutan varios procesos, el control debe hacerse en MongoDB.
function _registrarUso(tipo, modelo, segundos, configuracion, signal) {
    const registro = registroPendiente.then(async () => {
        if (UsoOpenAI.db.readyState !== 1) throw new Error('MongoDB debe estar conectado para registrar el uso de OpenAI.');

        const ahora = new Date();
        const inicioMes = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), 1));
        const [consumo = { consultas: 0, busquedas: 0, segundos: 0 }] = await UsoOpenAI.aggregate([
            { $match: { servicio: 'openai', createdAt: { $gte: inicioMes }, estado: { $ne: 'rechazado' } } },
            { $group: {
                _id: null,
                consultas: { $sum: { $cond: [{ $or: ['$esTexto', '$esImagen'] }, 1, 0] } },
                busquedas: { $sum: { $cond: ['$esBusquedaWeb', 1, 0] } },
                segundos: { $sum: { $cond: ['$esAudio', '$segundos', 0] } },
            } },
        ]);

        if (![LIMITE_TEXTO, LIMITE_WEB, LIMITE_AUDIO].every(valor => Number.isFinite(valor) && valor >= 0)) {
            throw new Error('Los límites mensuales deben ser números mayores o iguales a cero.');
        }
        if (tipo !== 'audio' && consumo.consultas + 1 > LIMITE_TEXTO) throw new Error('Se alcanzó el límite mensual de consultas de OpenAI.');
        if (tipo === 'web' && consumo.busquedas + 1 > LIMITE_WEB) throw new Error('Se alcanzó el límite mensual de búsquedas web.');
        if (tipo === 'audio' && consumo.segundos + segundos > LIMITE_AUDIO) throw new Error('Se alcanzó el límite mensual de segundos de audio.');

        signal.throwIfAborted();
        return UsoOpenAI.create({
            servicio: 'openai',
            modelo,
            estado: 'pendiente',
            segundos,
            esTexto: tipo === 'texto' || tipo === 'web' || tipo === 'decision',
            esImagen: tipo === 'imagen',
            esBusquedaWeb: tipo === 'web',
            esAudio: tipo === 'audio',
            esDecision: tipo === 'decision',
            conversacionId: configuracion.conversacionId,
            mensajeId: configuracion.mensajeId,
        });
    });
    registroPendiente = registro.catch(() => {});
    return registro;
}

// Centraliza la reserva de cupo, la solicitud y el guardado de su resultado.
async function _consultarOpenAI(url, cuerpo, configuracion, tipo, segundos = 0) {
    if (!OPENAI_API_KEY?.trim()) throw new Error('Falta definir OPENAI_API_KEY.');

    const signal = configuracion.signal
        ? AbortSignal.any([configuracion.signal, AbortSignal.timeout(TIMEOUT_MS)])
        : AbortSignal.timeout(TIMEOUT_MS);
    signal.throwIfAborted();
    const uso = await _registrarUso(tipo, cuerpo.model || configuracion.modelo, segundos, configuracion, signal);

    const inicio = performance.now();
    let respuesta, datos, enviado = false;
    try {
        signal.throwIfAborted();
        const headers = { Authorization: `Bearer ${OPENAI_API_KEY}` };
        if (tipo !== 'audio') headers['Content-Type'] = 'application/json';
        enviado = true;
        respuesta = await fetch(url, {
            method: 'POST',
            headers,
            body: tipo === 'audio' ? cuerpo : JSON.stringify(cuerpo),
            signal,
        });
        datos = await respuesta.json();

        const tokens = _obtenerUso(datos);
        uso.tokensEntrada = tokens.entrada;
        uso.tokensSalida = tokens.salida;
        uso.tokensTotal = tokens.total;
        if (!respuesta.ok) throw new Error(datos.error?.message || 'No fue posible consultar OpenAI.');
        if (datos.status === 'incomplete' || datos.status === 'failed' || datos.error) throw new Error('OpenAI no pudo completar la respuesta.');

        if (tipo === 'decision') {
            const resultado = _validarDecision(datos, cuerpo.questions[0].choices);
            // Una negativa es una respuesta tipada y puede consumir tokens.
            uso.estado = 'completado';
            return {
                resultado,
                tokensGastados: tokens,
                uso: datos.usage,
                modelo: datos.model || cuerpo.model,
                tiempoRespuestaMs: Math.round(performance.now() - inicio),
            };
        }

        const contenidos = (datos.output || []).filter(item => item.type === 'message').flatMap(item => item.content || []);
        if (contenidos.some(item => item.type === 'refusal')) throw new Error('OpenAI rechazó la solicitud.');
        const resultado = tipo === 'audio' ? datos.text : datos.output_text || contenidos
            .filter(item => item.type === 'output_text')
            .map(item => item.text)
            .join('\n');
        if (typeof resultado !== 'string' || !resultado.trim()) throw new Error('OpenAI no devolvió contenido.');

        const resultadoJson = (configuracion.json || configuracion.esquema) && tipo !== 'audio' ? JSON.parse(resultado) : undefined;
        uso.estado = 'completado';
        return {
            resultado: configuracion.esquema && tipo !== 'audio' ? resultadoJson : resultado,
            tokensGastados: tokens,
            tiempoRespuestaMs: Math.round(performance.now() - inicio),
            fuentes: contenidos.flatMap(item => item.annotations || [])
                .filter(item => item.type === 'url_citation')
                .map(({ url, title }) => ({ url, titulo: title || url })),
            ...(tipo === 'audio' && { segundosAudio: segundos }),
        };
    } catch (error) {
        // Los errores de red conservan cupo: la solicitud puede haber sido procesada.
        const rechazado = !enviado || (respuesta?.status >= 400 && respuesta.status < 500 && respuesta.status !== 408 && !datos?.usage);
        uso.estado = rechazado ? 'rechazado' : datos?.status === 'incomplete' ? 'incompleto' : 'fallido';
        error.tokensGastados = _obtenerUso(datos);
        throw error;
    } finally {
        uso.tiempoRespuestaMs = Math.round(performance.now() - inicio);
        await uso.save();
    }
}

module.exports.procesarTexto = async function(texto, opciones = {}) {
    _validarTexto(texto, opciones.maxCaracteresEntrada ?? MAX_CARACTERES_ENTRADA);

    const configuracion = _crearConfiguracion(opciones);
    return _consultarOpenAI(RESPONSES_API_URL, _crearCuerpo(texto, configuracion), configuracion, 'texto');
};

module.exports.procesarDecision = async function(prompt, opciones, configuracion = {}) {
    _validarTexto(prompt);
    const choices = opciones.map(opcion => {
        const choice = typeof opcion === 'string' || typeof opcion === 'boolean' ? { value: opcion } : opcion;
        return { value: choice.value, ...(choice.description !== undefined && { description: choice.description }) };
    });

    const modelo = configuracion.modelo || MODELO_DECISION_PREDETERMINADO;
    const instrucciones = configuracion.instrucciones ?? 'Elegí la opción que mejor corresponda al texto de entrada.';
    const nombre = configuracion.nombre ?? 'decision';
    const cuerpo = {
        model: modelo,
        input: prompt,
        questions: [{ type: 'choice', name: nombre, instructions: instrucciones, choices }],
    };
    if (configuracion.safetyIdentifier !== undefined) {
        cuerpo.safety_identifier = configuracion.safetyIdentifier;
    }

    return _consultarOpenAI(DECISIONS_API_URL, cuerpo, { ...configuracion, modelo }, 'decision');
};

module.exports.procesarImagen = async function(imagenUrl, prompt = 'Describí esta imagen.', opciones = {}) {
    _validarTexto(prompt);
    if (typeof imagenUrl !== 'string' || !/^(https?:\/\/|data:image\/)/.test(imagenUrl)) throw new Error('Indicá una URL HTTP(S) o una imagen en base64.');

    const configuracion = _crearConfiguracion(opciones);
    const input = [{
        role: 'user',
        content: [{ type: 'input_text', text: prompt }, { type: 'input_image', image_url: imagenUrl }],
    }];
    return _consultarOpenAI(RESPONSES_API_URL, _crearCuerpo(input, configuracion), configuracion, 'imagen');
};

module.exports.transcribirAudio = async function(buffer, mimeType = 'audio/webm', opciones = {}) {
    if (!Buffer.isBuffer(buffer) || !buffer.length || buffer.length > MAX_BYTES_AUDIO) throw new Error('El audio debe ser un Buffer de hasta 15 MB.');
    const tipo = mimeType.split(';')[0].trim().toLowerCase();
    if (!EXTENSIONES_AUDIO[tipo]) throw new Error('Formato de audio no compatible.');

    const contexto = opciones.prompt || 'Transcribí este audio.';
    const { parseBuffer } = await import('music-metadata');
    const { format } = await parseBuffer(buffer, { mimeType: tipo, size: buffer.length }, { duration: true });

    // MediaRecorder puede producir WebM sin duración en sus metadatos.
    const duracionGrabacion = Number(opciones.duracionGrabacionSegundos);
    const duracion = Number.isFinite(format.duration) && format.duration > 0 ? format.duration
        : (Number.isFinite(duracionGrabacion) && duracionGrabacion > 0 && duracionGrabacion <= 120 ? duracionGrabacion : NaN);
    const segundosAudio = Math.ceil(duracion);
    if (!Number.isFinite(segundosAudio) || segundosAudio <= 0) throw new Error('No se pudo determinar la duración del audio.');

    const modelo = opciones.modeloAudio || opciones.modelo || MODELO_AUDIO_PREDETERMINADO;
    const configuracion = _crearConfiguracion({ ...opciones, modelo });
    const cuerpo = new FormData();
    cuerpo.append('file', new Blob([buffer], { type: tipo }), `audio.${EXTENSIONES_AUDIO[tipo]}`);
    cuerpo.append('model', modelo);
    cuerpo.append('language', 'es');
    cuerpo.append('response_format', 'json');
    cuerpo.append('prompt', contexto);

    return _consultarOpenAI(TRANSCRIPTIONS_API_URL, cuerpo, configuracion, 'audio', segundosAudio);
};

module.exports.procesarBusquedaWeb = async function(consulta, opciones = {}) {
    _validarTexto(consulta);

    const configuracion = _crearConfiguracion(opciones);
    const cuerpo = _crearCuerpo(consulta, configuracion);
    cuerpo.tools = [{ type: 'web_search' }];
    cuerpo.tool_choice = 'required';
    cuerpo.max_tool_calls = 1;

    return _consultarOpenAI(RESPONSES_API_URL, cuerpo, configuracion, 'web');
};
