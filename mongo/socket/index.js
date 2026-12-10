const { Server } = require('socket.io');
const socketAuth = require('./auth');
const registerChat = require('./chat');

function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' },
    maxHttpBufferSize: 10_000
  });

  io.use(socketAuth);
  registerChat(io);
  return io;
}

module.exports = createSocketServer;
