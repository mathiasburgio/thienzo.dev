const { z } = require("zod");
const utils = require("../services/utils.js");
const Cliente = require("../models/clientes.js");

const datosClienteSchema = z.object({
    nombre: z.string().trim().min(2).max(50),
    email: z.string().trim().email(),
});

async function listado(req, res) {
    try {
        const clientes = await Cliente.find({ eliminado: false })
            .sort({ nombre: 1, _id: 1 })
            .lean();

        return res.status(200).json({ clientes });
    } catch {
        return res.status(500).json({ error: true, message: "No se pudo listar los clientes" });
    }
}

async function nuevo(req, res) {
    try {
        const datos = datosClienteSchema.parse(req.body);

        const cliente = await Cliente.create({ ...datos, eliminado: false });

        return res.status(201).json({ cliente });
    } catch (error) {
        return res.status(500).json({ error: true, message: error || "No se pudo crear el cliente" });
    }
}

async function modificar(req, res) {
    try {
        const clienteId = req.params.clienteId?.trim();

        if (!utils.validateString(clienteId, "objectid")) throw "El identificador del cliente no es válido";
        const datos = datosClienteSchema.parse(req.body);

        const cliente = await Cliente.findOneAndUpdate(
            { _id: clienteId, eliminado: false },
            { $set: datos },
            { returnDocument: "after", runValidators: true },
        ).lean();
        if (!cliente) throw "Cliente no encontrado";

        return res.status(200).json({ cliente });
    } catch (error) {
        return res.status(500).json({ error: true, message: error || "No se pudo modificar el cliente" });
    }
}

async function eliminar(req, res) {
    try {
        const clienteId = req.params.clienteId?.trim();

        if (!utils.validateString(clienteId, "objectid")) throw "El identificador del cliente no es válido";

        await Cliente.updateOne(
            { _id: clienteId },
            { $set: { eliminado: true } },
        );

        return res.status(204).end();
    } catch (error) {
        return res.status(500).json({ error: true, message: error || "No se pudo eliminar el cliente" });
    }
}

module.exports = { listado, nuevo, modificar, eliminar };
