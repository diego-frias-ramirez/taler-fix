const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');

// POST /usuarios - Registrar usuario nuevo
router.post('/usuarios', async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;
        if (!nombre || !email || !password) {
            return res.status(400).send('Faltan campos requeridos');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)';
        db.query(sql, [nombre, email, hashedPassword, rol || 'mecanico'], (err) => {
            if (err) return res.status(500).send(err.message);
            res.status(201).send('Usuario registrado correctamente');
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// POST /login - Iniciar sesión
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).send('Email y contraseña son requeridos');
    }
    const sql = 'SELECT * FROM usuarios WHERE email = ?';
    db.query(sql, [email], async (err, results) => {
        if (err) return res.status(500).send(err.message);
        if (results.length === 0) {
            return res.status(401).send('Usuario no encontrado');
        }
        const usuario = results[0];
        const match = await bcrypt.compare(password, usuario.password);
        if (match) {
            req.session.usuario = {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            };
            res.json({ mensaje: 'Login correcto', usuario: req.session.usuario });
        } else {
            res.status(401).send('Contraseña incorrecta');
        }
    });
});

// GET /perfil - Ver sesión activa (ruta protegida)
router.get('/perfil', (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).send('No autorizado. Inicia sesión primero.');
    }
    res.json(req.session.usuario);
});

// GET /logout - Cerrar sesión
router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).send('Error al cerrar sesión');
        res.send('Sesión cerrada correctamente');
    });
});

module.exports = router;