const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Middleware de autenticación
function requireAuth(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).send('No autorizado. Inicia sesión primero.');
    }
    next();
}

// GET /clientes - Obtener todos los clientes
router.get('/', requireAuth, (req, res) => {
    db.query('SELECT * FROM clientes ORDER BY created_at DESC', (err, results) => {
        if (err) return res.status(500).send(err.message);
        res.json(results);
    });
});

// GET /clientes/:id - Obtener un cliente por ID
router.get('/:id', requireAuth, (req, res) => {
    const { id } = req.params;
    db.query('SELECT * FROM clientes WHERE id = ?', [id], (err, results) => {
        if (err) return res.status(500).send(err.message);
        if (results.length === 0) return res.status(404).send('Cliente no encontrado');
        res.json(results[0]);
    });
});

// POST /clientes - Crear cliente
router.post('/', requireAuth, (req, res) => {
    const { nombre, telefono, email, direccion } = req.body;
    if (!nombre) return res.status(400).send('El nombre es requerido');
    const sql = 'INSERT INTO clientes (nombre, telefono, email, direccion) VALUES (?, ?, ?, ?)';
    db.query(sql, [nombre, telefono, email, direccion], (err, result) => {
        if (err) return res.status(500).send(err.message);
        res.status(201).json({ mensaje: 'Cliente creado', id: result.insertId });
    });
});

// PUT /clientes/:id - Actualizar cliente
router.put('/:id', requireAuth, (req, res) => {
    const { id } = req.params;
    const { nombre, telefono, email, direccion } = req.body;
    const sql = 'UPDATE clientes SET nombre=?, telefono=?, email=?, direccion=? WHERE id=?';
    db.query(sql, [nombre, telefono, email, direccion, id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Cliente no encontrado');
        res.send('Cliente actualizado correctamente');
    });
});

// DELETE /clientes/:id - Eliminar cliente
router.delete('/:id', requireAuth, (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM clientes WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).send(err.message);
        if (result.affectedRows === 0) return res.status(404).send('Cliente no encontrado');
        res.send('Cliente eliminado correctamente');
    });
});

module.exports = router;