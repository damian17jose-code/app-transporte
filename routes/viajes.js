const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

// Middleware para verificar token
const verificarToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    const decoded = jwt.verify(token, 'secreto123');
    req.usuario = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
};

// Solicitar viaje
router.post('/solicitar', verificarToken, async (req, res) => {
  const { origen, destino, lat_origen, lng_origen, lat_destino, lng_destino } = req.body;
  try {
    const resultado = await pool.query(
      `INSERT INTO viajes (usuario_id, origen, destino, lat_origen, lng_origen, lat_destino, lng_destino)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.usuario.id, origen, destino, lat_origen, lng_origen, lat_destino, lng_destino]
    );
    res.json({ mensaje: '✅ Viaje solicitado', viaje: resultado.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Ver viajes pendientes (para conductores)
router.get('/pendientes', verificarToken, async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT v.*, u.nombre as pasajero, u.telefono as telefono_pasajero
       FROM viajes v JOIN usuarios u ON v.usuario_id = u.id
       WHERE v.estado = 'pendiente'`
    );
    res.json({ viajes: resultado.rows });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Aceptar viaje (conductor)
router.put('/aceptar/:id', verificarToken, async (req, res) => {
  try {
    const resultado = await pool.query(
      `UPDATE viajes SET conductor_id = $1, estado = 'activo' WHERE id = $2 RETURNING *`,
      [req.usuario.id, req.params.id]
    );
    res.json({ mensaje: '✅ Viaje aceptado', viaje: resultado.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Terminar viaje
router.put('/terminar/:id', verificarToken, async (req, res) => {
  try {
    const resultado = await pool.query(
      `UPDATE viajes SET estado = 'terminado' WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json({ mensaje: '✅ Viaje terminado', viaje: resultado.rows[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Historial de viajes del pasajero
router.get('/historial', verificarToken, async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT v.*, c.nombre as conductor, c.placa 
       FROM viajes v 
       LEFT JOIN conductores c ON v.conductor_id = c.id
       WHERE v.usuario_id = $1
       ORDER BY v.creado_en DESC`,
      [req.usuario.id]
    );
    res.json({ viajes: resultado.rows });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Calificar conductor
router.post('/calificar/:id', verificarToken, async (req, res) => {
  const { calificacion } = req.body;
  try {
    await pool.query(
      `UPDATE viajes SET calificacion = $1 WHERE id = $2`,
      [calificacion, req.params.id]
    );
    res.json({ mensaje: '✅ Calificacion guardada' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;