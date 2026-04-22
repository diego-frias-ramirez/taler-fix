const express = require('express');
const router = express.Router();
const db = require('../config/db');

function requireAuth(req, res, next) {
    if (!req.session.usuario) return res.status(401).send('No autorizado');
    next();
}

// GET /vehiculos - Todos los vehículos con datos del cliente
router.get('/', requireAuth, (req, res) => {
    const sql = `
        SELECT v.*, c.nombre AS cliente_nombre, c.telefono AS cliente_telefono
        FROM vehiculos v
        JOIN clientes c ON v.cliente_id = c.id
        ORDER BY v.id DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// GET /vehiculos/:id
router.get('/:id', requireAuth, (req, res) => {
    const sql = `
        SELECT v.*, c.nombre AS cliente_nombre
        FROM vehiculos v JOIN clientes c ON v.cliente_id = c.id
        WHERE v.id = ?
    `;
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err.message);
        if (results.length === 0) return res.status(404).send('Vehículo no encontrado');
        res.json(results[0]);
    });
});

// POST /vehiculos
router.post('/', requireAuth, (req, res) => {
    const { cliente_id, marca, modelo, anio, placa, color } = req.body;
    if (!cliente_id || !marca || !modelo || !placa) {
        return res.status(400).send('Faltan campos requeridos: cliente_id, marca, modelo, placa');
    }
    const sql = 'INSERT INTO vehiculos (cliente_id, marca, modelo, anio, placa, color) VALUES (?,?,?,?,?,?)';
    db.query(sql, [cliente_id, marca, modelo, anio, placa, color], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.status(201).json({ mensaje: 'Vehículo registrado', id: result.insertId });
    });
});

// PUT /vehiculos/:id
router.put('/:id', requireAuth, (req, res) => {
    const { marca, modelo, anio, placa, color } = req.body;
    const sql = 'UPDATE vehiculos SET marca=?, modelo=?, anio=?, placa=?, color=? WHERE id=?';
    db.query(sql, [marca, modelo, anio, placa, color, req.params.id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Vehículo no encontrado');
        res.send('Vehículo actualizado correctamente');
    });
});

// DELETE /vehiculos/:id
router.delete('/:id', requireAuth, (req, res) => {
    db.query('DELETE FROM vehiculos WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Vehículo no encontrado');
        res.send('Vehículo eliminado correctamente');
    });
});

module.exports = router;