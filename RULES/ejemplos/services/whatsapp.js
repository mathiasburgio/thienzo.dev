const crypto = require('node:crypto');
const MensajeWhatsapp = require('../models/mensaje-whatsapp');
const ConversacionWhatsapp = require('../models/conversacion-whatsapp');

const WHATSAPP_API_VERSION = process.env.WHATSAPP_API_VERSION || 'v25.0';
const WHATSAPP_GRAPH_API_URL = process.env.WHATSAPP_GRAPH_API_URL || 'https://graph.facebook.com';
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WEBHOOK_VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;
const WHATSAPP_APP_SECRET = process.env.WHATSAPP_APP_SECRET;
const MAX_BYTES_MEDIA = 15_000_000;
const TIMEOUT_DESCARGA_MS = 30_000;
const TIMEOUT_ENVIO_MS = 10_000;

// El webhook ya respondió cuando se procesa el lote. Un error individual queda en los logs.
async function _procesarNotificacion(notificacion) {
    for (const estado of notificacion.statuses || []) {
        try {
            await module.exports.registrarEstado(estado);
        } catch (error) {
            console.error('No se pudo actualizar el estado del mensaje de WhatsApp:', { id: estado.id, error: error.message });
        }
    }

    // Cada proyecto debe incorporar aquí el procesamiento de notificacion.messages.
}

async function _enviarPayload(payload, phoneNumberId) {
    const response = await fetch(
        `${WHATSAPP_GRAPH_API_URL}/${WHATSAPP_API_VERSION}/${encodeURIComponent(phoneNumberId)}/messages`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(TIMEOUT_ENVIO_MS),
        },
    );

    const responseText = await response.text();
    let responseBody;
    try {
        responseBody = JSON.parse(responseText);
    } catch {
        responseBody = responseText;
    }

    if (!response.ok) throw Object.assign(new Error(`WhatsApp API ${response.status}: ${JSON.stringify(responseBody)}`), { status: response.status });

    return responseBody;
}

module.exports.recibirMensajeWebhook = async function(req, res) {
    // Verifica la firma sobre los bytes originales que el parser conserva en req.rawBody.
    if (!WHATSAPP_APP_SECRET) return res.sendStatus(503);
    if (!Buffer.isBuffer(req.rawBody)) return res.sendStatus(400);
    const firma = req.get('x-hub-signature-256');
    if (!firma || !/^sha256=[a-f0-9]{64}$/i.test(firma)) return res.sendStatus(401);

    const esperada = Buffer.from(`sha256=${crypto.createHmac('sha256', WHATSAPP_APP_SECRET).update(req.rawBody).digest('hex')}`);
    const recibida = Buffer.from(firma);
    const firmaValida = esperada.length === recibida.length && crypto.timingSafeEqual(esperada, recibida);
    if (!firmaValida) return res.sendStatus(401);

    // Confirmamos el webhook antes de procesar el lote para evitar reintentos mientras se ejecuta.
    res.sendStatus(200);

    for (const entry of req.body?.entry || []) {
        for (const change of entry.changes || []) {
            if (change.field !== 'messages') continue;
            await _procesarNotificacion(change.value || {});
        }
    }
};

// Registra entregas y lecturas, y deja constancia de fallos de mensajes salientes.
module.exports.registrarEstado = async function(estado) {
    if (typeof estado?.id !== 'string' || !estado.id || !['delivered', 'read', 'failed'].includes(estado.status)) return false;
    const segundos = Number(estado.timestamp);
    const fecha = new Date(segundos * 1000);
    if (!Number.isFinite(segundos) || segundos <= 0 || Number.isNaN(fecha.getTime())) return false;

    const filtro = { whatsappId: estado.id, deSistemaParaCliente: true };
    if (estado.status === 'failed') {
        const mensaje = await MensajeWhatsapp.findOne(filtro);
        if (!mensaje || mensaje.fechaEntregada || mensaje.fechaLeida) return false;
        const motivo = String(estado.errors?.[0]?.message || estado.errors?.[0]?.title || 'WhatsApp informó que no pudo entregar el mensaje.').slice(0, 900);
        console.error('WhatsApp no pudo entregar el mensaje:', { whatsappId: estado.id, motivo });
        // Cada proyecto puede agregar aquí su gestión de fallos de entrega.
        return true;
    }

    const cambios = {};
    if (estado.status === 'delivered') {
        filtro.fechaEntregada = null;
        cambios.fechaEntregada = fecha;
    } else if (estado.status === 'read') {
        filtro.fechaLeida = null;
        cambios.fechaLeida = fecha;
    }

    const mensaje = await MensajeWhatsapp.findOneAndUpdate(filtro, { $set: cambios }, { returnDocument: 'after' });
    if (!mensaje) return false;

    const copia = Object.fromEntries(Object.entries(cambios).map(([campo, valor]) => [`ultimoMensaje.${campo}`, valor]));
    // Solo actualiza la copia en la conversación si el mensaje sigue siendo el último.
    await ConversacionWhatsapp.findOneAndUpdate(
        { _id: mensaje.conversacionId, 'ultimoMensaje._id': mensaje._id },
        { $set: copia },
        { returnDocument: 'after' },
    );
    return true;
};

module.exports.obtenerMediaDesdeWhatsapp = async function(mediaId, { phoneNumberId = WHATSAPP_PHONE_NUMBER_ID, maxBytes = MAX_BYTES_MEDIA } = {}) {
    if (!WHATSAPP_ACCESS_TOKEN) throw new Error('Falta definir WHATSAPP_ACCESS_TOKEN.');

    const headers = { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}` };
    const signal = AbortSignal.timeout(TIMEOUT_DESCARGA_MS);
    const url = new URL(`${WHATSAPP_GRAPH_API_URL}/${WHATSAPP_API_VERSION}/${encodeURIComponent(mediaId)}`);
    if (phoneNumberId) url.searchParams.set('phone_number_id', phoneNumberId);
    const respuesta = await fetch(url, { headers, signal });
    if (!respuesta.ok) throw new Error(`No se pudo obtener el archivo de WhatsApp: HTTP ${respuesta.status}.`);
    const media = await respuesta.json();
    if (typeof media.url !== 'string' || !media.url.startsWith('https://')) throw new Error('WhatsApp no devolvió una URL HTTPS del archivo.');
    if (Number(media.file_size) > maxBytes) throw new Error('El archivo de WhatsApp supera el tamaño admitido.');

    // El tamaño declarado por la API puede faltar. También se controla durante la descarga.
    const archivo = await fetch(media.url, { headers, signal, redirect: 'error' });
    if (!archivo.ok) throw new Error(`No se pudo descargar el archivo de WhatsApp: HTTP ${archivo.status}.`);
    const mimeType = (media.mime_type || archivo.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const partes = [];
    let bytes = 0;
    for await (const parte of archivo.body) {
        bytes += parte.length;
        if (bytes > maxBytes) throw new Error('El archivo de WhatsApp supera el tamaño admitido.');
        partes.push(Buffer.from(parte));
    }
    if (!bytes) throw new Error('El archivo de WhatsApp está vacío.');

    return { buffer: Buffer.concat(partes), mimeType };
};

// Devuelve el desafío de Meta cuando se verifica la suscripción al webhook.
module.exports.configurarWebhook = async function(req, res) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token && token === WEBHOOK_VERIFY_TOKEN) {
        console.log("Webhook verificado correctamente");
        return res.status(200).send(challenge);
    }

    return res.sendStatus(403);
};

module.exports.enviarMensaje = async function({ to, text, phoneNumberId = WHATSAPP_PHONE_NUMBER_ID, replyToMessageId = null }) {
    if (!WHATSAPP_ACCESS_TOKEN || !phoneNumberId) {
        throw Object.assign(new Error('Faltan credenciales de WhatsApp.'), { envioNoIniciado: true });
    }

    const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
            preview_url: true,
            body: text,
        },
    };

    if (replyToMessageId) payload.context = { message_id: replyToMessageId };
    return _enviarPayload(payload, phoneNumberId);
};

module.exports.enviarMensajeConImagen = async function({ to, text = '', imageUrl, phoneNumberId = WHATSAPP_PHONE_NUMBER_ID, replyToMessageId = null }) {
    if (!WHATSAPP_ACCESS_TOKEN || !phoneNumberId) {
        throw Object.assign(new Error('Faltan credenciales de WhatsApp.'), { envioNoIniciado: true });
    }

    const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'image',
        image: {
            link: imageUrl,
            ...(text.trim() ? { caption: text } : {}),
        },
    };

    if (replyToMessageId) payload.context = { message_id: replyToMessageId };

    return _enviarPayload(payload, phoneNumberId);
};
