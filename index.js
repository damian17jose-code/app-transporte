const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(express.json());

const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const viajesRoutes = require('./routes/viajes');
app.use('/api/viajes', viajesRoutes);

app.get('/api/ping', (req, res) => {
  res.json({ mensaje: '🚀 Servidor de app-transporte funcionando!' });
});

// Tiempo real — ubicación del conductor
io.on('connection', (socket) => {
  console.log('📱 Dispositivo conectado:', socket.id);

  // Conductor actualiza su ubicación
  socket.on('ubicacion_conductor', (data) => {
    console.log('📍 Ubicación recibida:', data);
    // Enviar a todos los pasajeros conectados
    io.emit('ubicacion_actualizada', data);
  });

  socket.on('disconnect', () => {
    console.log('📵 Dispositivo desconectado:', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});