const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const utils = require("./utils");
const UploadR2 = require("../models/uploads-r2.js");

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_PUBLIC_BUCKET = process.env.R2_PUBLIC_BUCKET;

const r2 = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
});

//key puede ser array [e/id/archivo.jpg] o string "e/id/archivo.jpg"
module.exports.generarPresignedUrl = async function({eid, key=[], mime = "", size = 0}){
    if(Array.isArray(key)){
        key.at(-1) = module.exports.sanitizeFilename(key.at(-1));
        key = key.join("/")
    };
    const command = new PutObjectCommand({
        Bucket: R2_PUBLIC_BUCKET,
        Key: key,
        ContentType: mime
    });

    const url = await getSignedUrl(r2, command, {
        expiresIn: 60 //segundos
    });

    await UploadR2.insertOne({
        eid,
        realName: key.split("/").at(-1),
        key,
        size,
        type: mime,
        uploaded: false
    });

    return url;
};

module.exports.confirmarPrefirmado = async function({eid, key = []}){
    if(Array.isArray(key)){
        key.at(-1) = module.exports.sanitizeFilename(key.at(-1));
        key = key.join("/")
    };
    const reg = await UploadR2.findOneAndUpdate(
        { eid, key },
        { $set: { uploaded: true } }
    );
    return reg; //devuelve el registro actualizado, o null si no se encontro
};

module.exports.sanitizeFilename = function(filename) {
    filename = utils.simplifyString(filename, true);
    const ext = filename.split('.').pop().toLowerCase();
    const name = filename.substring(0, filename.lastIndexOf('.'));
    return `${name}.${ext}`;
};
