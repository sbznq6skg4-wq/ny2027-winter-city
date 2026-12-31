const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Simple in-memory state
let players = {};
let wishes = [];
let fireworks = [];

io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);

  // New player
  players[socket.id] = {
    id: socket.id,
    x: 0,
    z: 0,
    name: 'Kevin' + Math.floor(Math.random() * 1000),
    color: Math.random() * 0xffffff
  };

  // Send current state
  socket.emit('init', { players, wishes });

  // Broadcast new player
  socket.broadcast.emit('playerJoined', players[socket.id]);

  // Movement
  socket.on('move', (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].z = data.z;
      players[socket.id].rot = data.rot;
      socket.broadcast.emit('playerMoved', { id: socket.id, ...data });
    }
  });

  // Firework
  socket.on('firework', (data) => {
    const fw = { id: Date.now(), ...data, by: socket.id };
    fireworks.push(fw);
    io.emit('firework', fw);
    // Clean old
    setTimeout(() => {
      fireworks = fireworks.filter(f => f.id !== fw.id);
    }, 5000);
  });

  // Wish on tree
  socket.on('wish', (text) => {
    const wish = { id: Date.now(), text, by: socket.id, time: Date.now() };
    wishes.push(wish);
    if (wishes.length > 50) wishes.shift();
    io.emit('newWish', wish);
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('playerLeft', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
