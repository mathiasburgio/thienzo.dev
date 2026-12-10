const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const { add } = require('node-7z');
const FormData = require("form-data");
const crypto = require("crypto");

//cacheo accesos a process.env
const ENCRYPT_FILE_PASSWORD = process.env.ENCRYPT_FILE_PASSWORD;
const CRYPTO_PARAMS= {
    ALGORITHM: process.env.CRYPTO_ALGORITHM || "aes-256-cbc",
    ENC_KEY: process.env.CRYPTO_ENC_KEY || "12345678901234567890123456789012",
    IV: process.env.CRYPTO_IV || "1234567890123456",
};

module.exports.encryptString = function(str, prefix=false){
    str = str.toString().trim();
    if(str == ""){return "";}
    let cipher = crypto.createCipheriv(CRYPTO_PARAMS.ALGORITHM, CRYPTO_PARAMS.ENC_KEY, CRYPTO_PARAMS.IV);
    let encrypted = cipher.update(str, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    return encrypted + (prefix ? "__ENC__" : "");
};

module.exports.decryptString = function(str, prefix=false){
    str = str.toString().trim();
    if(prefix && str.substring(str.length - 7) != "__ENC__") return null;
    str = str.substring(0,str.length - 7);
    if(str == ""){return "";}
    let decipher = crypto.createDecipheriv(CRYPTO_PARAMS.ALGORITHM, CRYPTO_PARAMS.ENC_KEY, CRYPTO_PARAMS.IV);
    let decrypted = decipher.update(str, 'base64', 'utf8');
    return (decrypted + decipher.final('utf8'));
};

module.exports.getPasswordHash = async function(field_password){
    let salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(field_password, salt);
};

module.exports.comparePasswordHash = async function(field_password, bd_password){
    return await bcrypt.compare(field_password, bd_password);
};

module.exports.getUUID = function(){
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {  
        var r = Math.random()*16|0, v = c === 'x' ? r : (r&0x3|0x8);  
        return v.toString(16);  
    });  
};

module.exports.getShortToken = function(ind){
    let f = Date.now();
    crypto.createHash('sha256').update(`${ind}-${Date.now()}`).digest('hex').slice(0, 8);
};

module.exports.getRandomString = function(length= 8, characters= true, numbers= true){
    let caracteres = ""; 
    if(characters) caracteres += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if(numbers) caracteres += '0123456789';
    
    let cadenaAleatoria = '';
    for (let i = 0; i < length; i++) {
        const indice = Math.floor(Math.random() * caracteres.length);
        cadenaAleatoria += caracteres.charAt(indice);
    }

    return cadenaAleatoria;
};

module.exports.simplifyString = function(str, noSpaces=false){
    str = (str || "").toString();
    str = str.replaceAll("á", "a");
    str = str.replaceAll("é", "e");
    str = str.replaceAll("í", "i");
    str = str.replaceAll("ó", "o");
    str = str.replaceAll("ú", "u");
    str = str.replaceAll("Á", "a");
    str = str.replaceAll("É", "e");
    str = str.replaceAll("Í", "i");
    str = str.replaceAll("Ó", "o");
    str = str.replaceAll("Ú", "u");
    str = str.replaceAll("ñ", "n");
    str = str.replaceAll("Ñ", "n");
    str = str.replace(/[^a-z0-9 -\_\.]/gi, '').toLowerCase().trim();
    if(noSpaces){
        return str.replaceAll(" ", "-")
    }else{
        return str
    }
};

// Valida email, contraseña, UUID, IPv4 u ObjectId.
// min y max indican la longitud permitida. Por defecto, la contraseña exige 8 caracteres y el máximo es 64.
module.exports.validateString = function(str, validator, min = null, max = 64){
    validator = (validator || "").toString().toLowerCase();
    if(validator == "password" || validator == "contrasena"){
        if(typeof str !== "string") return false;
        const longitud = Array.from(str).length;
        return longitud >= (min ?? 8) && longitud <= max && Buffer.byteLength(str, "utf8") <= 72;
    }

    str = (str || "").toString().trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const objectIdRegex = /^[0-9a-fA-F]{24}$/;

    if(str.length < (min ?? 0) || str.length > max) return false;

    if(validator == "email" || validator == "mail") return emailRegex.test(str);
    else if(validator == "uuid" || validator == "guid") return uuidRegex.test(str);
    else if(validator == "ip") return ipRegex.test(str) && str.split(".").every(octeto => Number(octeto) <= 255);
    else if (validator === "objectid" || validator === "oid") return objectIdRegex.test(str);
    else return null;
};

module.exports.encryptFile = function(finalPath, filePath) {
    return new Promise((resolve, reject) => {
        const encryptStream = add(finalPath, filePath, { password: ENCRYPT_FILE_PASSWORD });
        encryptStream.on('progress', (progress) => {
            //console.log(`Progreso: ${progress.percent}%`);
        });

        encryptStream.on('data', (data) => {
            //console.log(`Archivo procesado: ${data.file}`);
        });

        encryptStream.on('end', () => {
            //console.log(`Archivo cifrado creado exitosamente en: ${encryptedZipPath}`);
            resolve();
        });

        encryptStream.on('error', (err) => {
            reject(err);
        });
    });
};

module.exports.downloadFile = async function(remoteUrl, localPathAndName){
    try{
        const response = await fetch(remoteUrl);
        const writer = fs.createWriteStream(localPathAndName);
        response.body.pipe(writer);

        writer.on('finish', () => {
            // Grabo OK
            //console.log("Descarga completada");
        });
    
        writer.on('error', (err) => {
            errores.push(err)
            //console.error("Error al descargar:", err);
        });
    }catch(err){
        console.log("downloadFile ERROR:", err);
        throw err;
    }
};

module.exports.api = async function(url, method='GET', body=null){
    let response = await fetch(url, {
        method: (method === 'POST' ? 'POST' : 'GET'),
        headers:{ 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    let data = await response.json();
    return data;
};

module.exports.safeString = function(str, remove = ["`", "´", "'", '"', "$"], maxLength=255){
    str = (str || "").toString();
    str = str
        .replace(/\s+/g, " ") //quita doble espacio
        .replace(/[`´'"$]/g, "") // quita simbolos raros
        .replace(/[\u0000-\u001F\u007F]/g, "") // quita caracteres de control
        .trim();
    if(str.length > maxLength) str = str.substring(0, maxLength);
    return str;
};

module.exports.getFilesInfo = async function(folderPath){
    const archivos = await fs.readdir(folderPath);

    const filesInfo = await Promise.all(
        archivos.map(async (file) => {
            const filePath = path.join(folderPath, file);
            const stats = await fs.stat(filePath);
            return {
                name: file,
                path: filePath,
                mtime: stats.mtime, // Modification time
                birthtime: stats.birthtime, // Creation time
                isFile: stats.isFile(),
                size: stats.size,
            };
        })
    );

    return filesInfo;
};

module.exports.decimals = function(val, dec=2){
    return Number( val.toFixed(dec) );
};

module.exports.splitAmountByPercentage = function(mount, percent, returnBase=false){
    let aux = mount / (1 + (percent / 100));
    return module.exports.decimals(returnBase ? aux : mount - aux);
};

module.exports.reverserPercent = function(mount, percent){
    let base = module.exports.splitAmountByPercentage(mount, percent, true);
    return {base: base, percent: mount - base};
};

module.exports.arrayToObject = function(array, keyField) {
    return array.reduce((acc, item) => {
        acc[item[keyField]] = item;
        return acc;
    }, {});
};

module.exports.getNumber = function(v, def=null, min=-99_999_999, max=99_999_999){
    if(typeof v == "undefined" || v === "" || v === null) return def;
    if(isNaN(v)) return def;
    let num = Number(v);
    if(num < min) return min;
    if(num > max) return max;
    return num;
};

// Devuelve true para true, 1, "true" o "1" y false para cualquier otro valor.
module.exports.getBoolean = function(v){
    return (v === "true" || v === true || v === "1" || v === 1);
};

module.exports.formatearFecha = function(valor=new Date(), formato="YYYY-MM-DD"){
    if(valor === null || valor === "") return "";
    if(typeof valor === "string"){
        valor = valor.trim().replace(/^(\d{2})\/(\d{2})\/(\d{4})/, "$3-$2-$1");
        valor = valor.replace(/([T ]\d{2})\.(\d{2})/, "$1:$2");
        // Una fecha sin hora representa el día local, no la medianoche UTC.
        valor = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor + "T00:00:00" : valor.replace(" ", "T");
    }
    let fecha = new Date(valor);
    if(Number.isNaN(fecha.getTime())) return "";
    let partes = {
        YYYY: fecha.getFullYear().toString().padStart(4, "0"),
        MM: (fecha.getMonth() + 1).toString().padStart(2, "0"),
        DD: fecha.getDate().toString().padStart(2, "0"),
        HH: fecha.getHours().toString().padStart(2, "0"),
        mm: fecha.getMinutes().toString().padStart(2, "0")
    };
    return formato.replace(/YYYY|MM|DD|HH|mm/g, parte=>partes[parte]);
};

module.exports.diferenciaDias = function(desde, hasta){
    // Comparar días calendario evita que el horario o un cambio de huso alteren el resultado.
    let inicio = Date.parse(module.exports.formatearFecha(desde) + "T00:00:00Z");
    let fin = Date.parse(module.exports.formatearFecha(hasta) + "T00:00:00Z");
    return Math.round((fin - inicio) / 86400000);
};
