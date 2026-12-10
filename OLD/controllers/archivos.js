'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const dataDir = path.join(__dirname, '../resources/data');

// These are public content files, not arbitrary paths on the server.
const files = new Set([
    'hardware.json',
    'inicio-productos.json',
    'inicio-proyectos.json',
    'inicio-laboratorio.json',
    'inicio-publicaciones.json',
    'inicio-asistencia.json'
]);
const maxFileBytes = 1024 * 1024;
const windowMs = 15 * 60 * 1000;
const maxFailures = 8;

const failures = new Map();

exports.noStore = (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
};

exports.mostrar = (req, res) => res.sendFile(path.join(__dirname, '../html/archivos.html'));

exports.gestionar = async (req, res) => {
    const expected = process.env.ARCHIVOS_PASSWORD;
    if (!expected) return res.status(503).json({ error: 'La contraseña de archivos todavía no está configurada en el servidor.' });
    if (!req.is('application/json') || !req.body || typeof req.body !== 'object') {
        return res.status(400).json({ error: 'Solicitud inválida.' });
    }
    const now = Date.now();
    for (const [key, entry] of failures) if (entry.until <= now) failures.delete(key);
    const client = req.ip || req.socket.remoteAddress || 'unknown';
    const entry = failures.get(client);
    if (entry && entry.count >= maxFailures) return res.status(429).json({ error: 'Demasiados intentos. Esperá 15 minutos y volvé a intentar.' });
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const digest = value => crypto.createHash('sha256').update(value).digest();
    if (!password || !crypto.timingSafeEqual(digest(password), digest(expected))) {
        if (!entry && failures.size >= 10000) return res.status(429).json({ error: 'Demasiados intentos. Intentá más tarde.' });
        const current = entry || { count: 0, until: now + windowMs };
        current.count++;
        failures.set(client, current);
        return res.status(401).json({ error: 'Contraseña incorrecta.' });
    }
    failures.delete(client);
    const name = req.body.name;
    if (!files.has(name)) return res.status(400).json({ error: 'Archivo no permitido.' });
    const target = path.join(dataDir, name);
    try {
        const stat = await fs.lstat(target);
        if (!stat.isFile() || stat.isSymbolicLink()) return res.status(400).json({ error: 'El archivo seleccionado no está disponible.' });
        if (req.path === '/descargar') {
            const content = await fs.readFile(target);
            res.set('Content-Type', 'application/json; charset=utf-8');
            res.set('Content-Disposition', `attachment; filename="${name}"`);
            return res.send(content);
        }
        const content = req.body.content;
        if (typeof content !== 'string' || Buffer.byteLength(content, 'utf8') > maxFileBytes) {
            return res.status(400).json({ error: 'Seleccioná un archivo JSON de hasta 1 MB.' });
        }
        let parsed;
        try { parsed = JSON.parse(content); } catch (_) { return res.status(400).json({ error: 'El archivo no contiene JSON válido.' }); }
        if (!Array.isArray(parsed) || !parsed.every(item => typeof item?.name === 'string')) {
            return res.status(400).json({ error: 'El JSON debe ser un array de objetos que tengan un campo "name" de texto.' });
        }
        const temporary = path.join(dataDir, `.upload-${crypto.randomUUID()}.tmp`);
        try {
            await fs.writeFile(temporary, content, { encoding: 'utf8', flag: 'wx', mode: 0o644 });
            await fs.rename(temporary, target);
        } finally {
            await fs.unlink(temporary).catch(() => {});
        }
        return res.json({ message: 'Archivo actualizado correctamente.' });
    } catch (error) {
        console.error('Error al gestionar archivo de contenido:', error.code || error.message);
        return res.status(500).json({ error: 'No se pudo acceder al archivo en el servidor.' });
    }
};
