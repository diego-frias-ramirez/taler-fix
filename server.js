const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

// ── Middlewares ──────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de sesiones
app.use(session({
    secret: 'taller_autofix_secreto_2025',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 2 } // 2 horas
}));

// ── Rutas ────────────────────────────────────
app.use('/', require('./routes/auth'));
app.use('/clientes', require('./routes/clientes'));
app.use('/vehiculos', require('./routes/vehiculos'));
app.use('/ordenes', require('./routes/ordenes'));

// Ruta raíz → página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Servidor ─────────────────────────────────
app.listen(PORT, () => {
    console.log(`🔧 Taller AutoFix corriendo en http://localhost:${PORT}`);
});