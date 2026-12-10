// Cargo las variables de entorno antes de usar los servicios.
process.loadEnvFile();

const { spawn } = require("child_process");
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const utils = require('./utils');

const MONGO_URI = process.env.MONGO_URI;
const R2_ACCOUNT_ID = (process.env.R2_ACCOUNT_ID || "").trim();
const R2_ENDPOINT = (process.env.R2_ENDPOINT || "").trim().replace(/\/+$/, "") ||
    (/^[a-f0-9]{32}$/i.test(R2_ACCOUNT_ID) ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "");
const R2_BACKUP_BUCKET = (process.env.R2_BACKUP_BUCKET || "").trim();
const R2_PUBLIC_BUCKET = (process.env.R2_PUBLIC_BUCKET || "").trim();
const R2_ACCESS_KEY_ID = (process.env.R2_ACCESS_KEY_ID || "").trim();
const R2_SECRET_ACCESS_KEY = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
const BACKUP_TIMES = {
    TIME_FIRST_BACKUP: process.env.TIME_FIRST_BACKUP,
    TIME_SECOND_BACKUP: process.env.TIME_SECOND_BACKUP,
    TIME_THIRT_BACKUP: process.env.TIME_THIRT_BACKUP,
    TIME_FOUR_BACKUP: process.env.TIME_FOUR_BACKUP
};

const horariosBackup = new Set();
for (const [propiedad, valor] of Object.entries(BACKUP_TIMES)) {
    const horario = (valor || "").trim();
    if (!horario) continue;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
        throw new Error(`${propiedad} debe tener formato HH:mm (00:00 a 23:59)`);
    }
    horariosBackup.add(horario);
}

const args = process.argv.slice(2);
const r2 = new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT,
    forcePathStyle: true,
    credentials: {accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY},
});

let currentDump = null;

function backup() {
    let t0 = performance.now();
    return new Promise((resolve, reject) => {
        let fx = new Date().toISOString().replace(/[:.]/g, '-');
        let outputPath = path.join(__dirname, "..", "uploads", "backups");
        let backupName = `backup_${fx}.gz`;

        //verifico si existe la URI
        if (!MONGO_URI) return reject(new Error("MONGO_URI no definida"));

        //creo la carpeta si no existe
        fs.mkdirSync(outputPath, { recursive: true });

        const args = [
            `--uri=${MONGO_URI}`,
            `--archive=${path.join(outputPath, backupName)}`,
            "--gzip"
        ];

        const command = process.platform === "win32" ? `C:\\Program Files\\MongoDB\\tools\\mongodump.exe` : "mongodump";
        const dump = spawn(command, args, { stdio: "pipe" });
        currentDump = dump;

        dump.stderr.on("data", d => console.error(d.toString()));
        dump.stdout.on("data", d => console.log(d.toString()));

        dump.on("error", code=>{
            currentDump = null;
            reject(new Error(`mongodump error: ${code?.message}`));
        });

        dump.on("close", async code => {
            currentDump = null;
            if (code !== 0) return reject(new Error(`mongodump exit code ${code}`));

            try {
                await subirBackupR2(outputPath, backupName);
                await limpiarBackupsLocales(outputPath, 5);
                let t1 = performance.now();
                console.log(`Backup OK en ${(t1 - t0).toFixed(2)} ms`);
                resolve();
            } catch (e) {
                reject(e);
            }
        });
    });
}

async function subirBackupR2(outputPath, zipName) {
    try{
        if(!/^https:\/\/[a-f0-9]{32}(?:\.[a-z0-9-]+)?\.r2\.cloudflarestorage\.com$/i.test(R2_ENDPOINT)){
            throw new Error("R2_ENDPOINT debe ser el endpoint HTTPS de la API S3 de Cloudflare R2.");
        }
        if(!R2_BACKUP_BUCKET) throw new Error("Falta configurar R2_BACKUP_BUCKET con el nombre del bucket privado de backups.");
        if(R2_BACKUP_BUCKET === R2_PUBLIC_BUCKET) throw new Error("R2_BACKUP_BUCKET debe ser distinto del bucket público.");
        if(!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) throw new Error("Falta configurar R2_ACCESS_KEY_ID o R2_SECRET_ACCESS_KEY.");

        const ruta = path.join(outputPath, zipName);
        const {size} = await fs.promises.stat(ruta);
        if(size === 0) throw new Error("El archivo de backup quedó vacío.");
        const stream = fs.createReadStream(ruta);
        try{
            await r2.send(new PutObjectCommand({
                Bucket: R2_BACKUP_BUCKET,
                Key: zipName,
                Body: stream,
                ContentLength: size,
                ContentType: "application/gzip"
            }));
        }finally{
            stream.destroy();
        }
        console.log(`[${utils.formatearFecha(new Date(), "YYYY-MM-DD HH:mm")}] Backup subido correctamente a R2: ${zipName}`);
    }catch(err){
        console.log(`[${utils.formatearFecha(new Date(), "YYYY-MM-DD HH:mm")}] Falló la subida del backup ${zipName} a R2:`, err.message || err);
        throw err;
    }

    return zipName;
}

async function limpiarBackupsLocales(outputPath, maxBackups=5) {
    const files = fs.readdirSync(outputPath)
        .filter(f => f.startsWith("backup_") && f.endsWith(".gz"))
        .map(f => ({
            name: f,
            time: fs.statSync(path.join(outputPath, f)).mtime.getTime()
        }))
        .sort((a, b) => b.time - a.time);
    if (files.length <= maxBackups) return;

    const aBorrar = files.slice(maxBackups);
    for (const file of aBorrar) {
        //console.log("Eliminando backup local viejo:", file.name);
        fs.unlinkSync(path.join(outputPath, file.name));
    }
}


// Programo los horarios habilitados, sin repetir backups en el mismo horario.
let running = false;
async function ejecutarBackupProgramado() {
    if(running) return;
    running = true;
    let timeout;
    try {
        console.log("Comenzando backup...");
        await Promise.race([
            backup(),
            new Promise((_, reject) =>
                timeout = setTimeout(
                    () => {
                        if(currentDump) currentDump.kill(); //si esta corriendo mato el proceso
                        reject(new Error("Backup timeout (10min)"))
                    },
                    10 * 60 * 1000
                )
            )
        ]);
    } catch (error) {
        console.log(`[${utils.formatearFecha(new Date(), "YYYY-MM-DD HH:mm")}] Error al generar o completar el backup:`, error.message || error);
    } finally {
        clearTimeout(timeout);
        running = false;
    }
}

for (const horario of horariosBackup) {
    const [hora, minuto] = horario.split(":").map(Number);
    cron.schedule(`${minuto} ${hora} * * *`, ejecutarBackupProgramado, {
        scheduled: true,
        timezone: "America/Argentina/Buenos_Aires"
    });
}

if(args.includes("--now")){
    console.log("Iniciando backup inmediato...");
    backup().then(()=>{
        console.log("Backup inmediato finalizado.");
        process.exit(0);
    }).catch(err=>{
        console.log(`[${utils.formatearFecha(new Date(), "YYYY-MM-DD HH:mm")}] Error en backup inmediato:`, err.message || err);
        process.exit(1);
    });
}
