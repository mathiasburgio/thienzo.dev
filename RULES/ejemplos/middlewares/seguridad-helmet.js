const helmet = require("helmet");

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID?.trim();
const R2_ENDPOINT = process.env.R2_ENDPOINT?.trim();
const R2_PUBLIC_BUCKET = process.env.R2_PUBLIC_BUCKET?.trim();
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL?.trim();

const CDNS_PERMITIDOS = {
    scripts: [
        "https://cdn.jsdelivr.net", // browser-image-compression, Mediabunny y editor.
        "https://cdnjs.cloudflare.com", // qrcode-generator y dependencias visuales.
        "https://static.cloudflareinsights.com" // Beacon de Cloudflare Analytics.
    ],
    estilos: ["https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
    fuentes: ["https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
    conexiones: ["https://cdn.jsdelivr.net", "https://cloudflareinsights.com"]
};

const ORIGEN_CUENTA_R2 = R2_ACCOUNT_ID && `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
const ORIGENES_PUBLICOS_R2 = R2_PUBLIC_URL ? [new URL(R2_PUBLIC_URL).origin] : [];
const ORIGENES_SUBIDA_R2 = new Set();

for (const url of [ORIGEN_CUENTA_R2, R2_ENDPOINT]) {
    if (!url) continue;
    const endpoint = new URL(url);
    ORIGENES_SUBIDA_R2.add(endpoint.origin);
    if (R2_PUBLIC_BUCKET) {
        ORIGENES_SUBIDA_R2.add(`${endpoint.protocol}//${R2_PUBLIC_BUCKET}.${endpoint.host}`);
    }
}

// Una política compartida para todas las pantallas y sus recursos.
module.exports = helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'", "'unsafe-inline'", ...CDNS_PERMITIDOS.scripts],
            styleSrc: ["'self'", "'unsafe-inline'", ...CDNS_PERMITIDOS.estilos],
            fontSrc: ["'self'", "data:", ...CDNS_PERMITIDOS.fuentes],
            connectSrc: ["'self'", "blob:", ...CDNS_PERMITIDOS.conexiones, ...ORIGENES_SUBIDA_R2, ...ORIGENES_PUBLICOS_R2],
            imgSrc: ["'self'", "data:", "blob:", ...ORIGENES_PUBLICOS_R2],
            mediaSrc: ["'self'", "blob:", ...ORIGENES_PUBLICOS_R2],
            workerSrc: ["'self'", "blob:"]
        }
    }
});
