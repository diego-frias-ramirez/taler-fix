const express = require('express');
const router = express.Router();
const db = require('../config/db');

function requireAuth(req, res, next) {
    if (!req.session.usuario) return res.status(401).send('No autorizado');
    next();
}

// GET /ordenes - Todas las órdenes con info del vehículo y cliente
router.get('/', requireAuth, (req, res) => {
    const sql = `
        SELECT o.*, v.marca, v.modelo, v.placa, c.nombre AS cliente
        FROM ordenes o
        JOIN vehiculos v ON o.vehiculo_id = v.id
        JOIN clientes c ON v.cliente_id = c.id
        ORDER BY o.fecha_entrada DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// GET /ordenes/:id
router.get('/:id', requireAuth, (req, res) => {
    const sql = `
        SELECT o.*, v.marca, v.modelo, v.placa, c.nombre AS cliente
        FROM ordenes o
        JOIN vehiculos v ON o.vehiculo_id = v.id
        JOIN clientes c ON v.cliente_id = c.id
        WHERE o.id = ?
    `;
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).send(err.message);
        if (results.length === 0) return res.status(404).send('Orden no encontrada');
        res.json(results[0]);
    });
});

// POST /ordenes - Crear nueva orden
router.post('/', requireAuth, (req, res) => {
    const { vehiculo_id, descripcion, costo, fecha_entrada } = req.body;
    if (!vehiculo_id || !descripcion || !fecha_entrada) {
        return res.status(400).send('Faltan campos: vehiculo_id, descripcion, fecha_entrada');
    }
    const sql = 'INSERT INTO ordenes (vehiculo_id, descripcion, costo, fecha_entrada) VALUES (?,?,?,?)';
    db.query(sql, [vehiculo_id, descripcion, costo || 0, fecha_entrada], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.status(201).json({ mensaje: 'Orden creada', id: result.insertId });
    });
});

// PUT /ordenes/:id - Actualizar orden (cambiar estado, costo, etc.)
router.put('/:id', requireAuth, (req, res) => {
    const { descripcion, estado, costo, fecha_salida } = req.body;
    const sql = 'UPDATE ordenes SET descripcion=?, estado=?, costo=?, fecha_salida=? WHERE id=?';
    db.query(sql, [descripcion, estado, costo, fecha_salida, req.params.id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Orden no encontrada');
        res.send('Orden actualizada correctamente');
    });
});

// DELETE /ordenes/:id
router.delete('/:id', requireAuth, (req, res) => {
    db.query('DELETE FROM ordenes WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Orden no encontrada');
        res.send('Orden eliminada correctamente');
    });
});

module.exports = router;