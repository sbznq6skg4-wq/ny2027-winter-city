const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));

let players = {};
let wishes = [];

io.on('connection', (socket) => {
  players[socket.id] = {
    id: socket.id,
    x: 0, z: 0,
    name: 'Kevin' + Math.floor(Math.random() * 1000)
  };

  socket.emit('init', { players, wishes });
  socket.broadcast.emit('playerJoined', players[socket.id]);

  socket.on('move', (data) => {
    if (players[socket.id]) {
      players[socket.id].x = data.x;
      players[socket.id].z = data.z;
      socket.broadcast.emit('playerMoved', { id: socket.id, ...data });
    }
  });

  socket.on('firework', (data) => {
    io.emit('firework', { ...data, by: socket.id });
  });

  socket.on('wish', (text) => {
    const wish = { id: Date.now(), text, by: socket.id };
    wishes.push(wish);
    if (wishes.length > 50) wishes.shift();
    io.emit('newWish', wish);
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    io.emit('playerLeft', socket.id);
  });
});

server.listen(PORT, () => console.log('Server:', PORT));
