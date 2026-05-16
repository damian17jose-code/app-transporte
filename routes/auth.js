const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// Registro de usuario
router.post('/registro', async (req, res) => {
  const { nombre, telefono, contrasena } = req.body;
  try {
    const hash = await bcrypt.hash(contrasena, 10);
    const resultado = await pool.query(
      'INSERT INTO usuarios (nombre, telefono, contrasena) VALUES ($1, $2, $3) RETURNING id, nombre, telefono',
      [nombre, telefono, hash]
    );
    res.json({ mensaje: '✅ Usuario creado', usuario: resultado.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login de usuario
router.post('/login', async (req, res) => {
  const { telefono, contrasena } = req.body;
  try {
    const resultado = await pool.query(
      'SELECT * FROM usuarios WHERE telefono = $1',
      [telefono]
    );
    const usuario = resultado.rows[0];
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    const valido = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!valido) return res.status(401).json({ error: 'Contraseña incorrecta' });

    const token = jwt.sign({ id: usuario.id }, 'secreto123', { expiresIn: '7d' });
    res.json({ mensaje: '✅ Login exitoso', token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Registro de conductor
router.post('/conductor/registro', async (req, res) => {
  const { nombre, telefono, contrasena, placa } = req.body;
  try {
    const hash = await bcrypt.hash(contrasena, 10);
    const resultado = await pool.query(
      'INSERT INTO conductores (nombre, telefono, contrasena, placa) VALUES ($1, $2, $3, $4) RETURNING id, nombre, telefono, placa',
      [nombre, telefono, hash, placa]
    );
    res.json({ mensaje: '✅ Conductor creado', conductor: resultado.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login de conductor
router.post('/conductor/login', async (req, res) => {
  const { telefono, contrasena } = req.body;
  try {
    const resultado = await pool.query(
      'SELECT * FROM conductores WHERE telefono = $1',
      [telefono]
    );
    const conductor = resultado.rows[0];
    if (!conductor) return res.status(404).json({ error: 'Conductor no encontrado' });

    const valido = await bcrypt.compare(contrasena, conductor.contrasena);
    if (!valido) return res.status(401).json({ error: 'Contraseña incorrecta' });

    const token = jwt.sign({ id: conductor.id, tipo: 'conductor' }, 'secreto123', { expiresIn: '7d' });
    res.json({ mensaje: '✅ Login conductor exitoso', token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
module.exports = router;