const Message = require('../models/Message');

const HISTORY_LIMIT = 50;
const MAX_LENGTH = 500;
const RATE_LIMIT = 5;
const RATE_WINDOW = 5000;

const roomName = (campaignId) => `campaign:${campaignId}`;

async function roomUsers(io, room) {
  const sockets = await io.in(room).fetchSockets();
  return sockets.map((s) => ({ socketId: s.id, name: s.data.user.name }));
}

function registerChat(io) {
  io.on('connection', (socket) => {
    const { user } = socket.data;
    let sentAt = [];
    console.log(`connected: ${user.name} (${socket.id})`);

    socket.broadcast.emit('user connected', { name: user.name });
    io.emit('online', io.sockets.sockets.size);

    function isFlooding() {
      const now = Date.now();
      sentAt = sentAt.filter((t) => now - t < RATE_WINDOW);
      if (sentAt.length >= RATE_LIMIT) return true;
      sentAt.push(now);
      return false;
    }

    async function leaveRoom() {
      const room = socket.data.room;
      if (!room) return;
      socket.leave(room);
      socket.data.room = null;
      socket.to(room).emit('user left', { name: user.name });
      io.to(room).emit('room users', await roomUsers(io, room));
    }

    socket.on('join', async (campaignId, ack) => {
      try {
        const id = Number(campaignId);
        if (!Number.isInteger(id) || id < 1) return ack({ error: 'Некорректный проект' });

        await leaveRoom();
        const room = roomName(id);
        socket.join(room);
        socket.data.room = room;
        socket.data.campaignId = id;

        const history = await Message.find({ campaignId: id })
          .sort({ createdAt: -1 })
          .limit(HISTORY_LIMIT)
          .lean();

        socket.to(room).emit('user joined', { name: user.name });
        io.to(room).emit('room users', await roomUsers(io, room));
        ack({ history: history.reverse() });
      } catch (err) {
        ack({ error: err.message });
      }
    });

    socket.on('leave', leaveRoom);

    socket.on('chat message', async (text, ack) => {
      if (!socket.data.room) return ack({ error: 'Сначала откройте обсуждение проекта' });
      if (typeof text !== 'string' || !text.trim()) return ack({ error: 'Пустое сообщение' });
      if (text.length > MAX_LENGTH) return ack({ error: `Не длиннее ${MAX_LENGTH} символов` });
      if (isFlooding()) return ack({ error: 'Слишком часто, подождите несколько секунд' });

      try {
        const message = await Message.create({
          campaignId: socket.data.campaignId,
          author: { id: user.id, name: user.name },
          text
        });
        io.to(socket.data.room).emit('chat message', message.toObject());
        ack({ ok: true, id: message._id });
      } catch (err) {
        ack({ error: err.message });
      }
    });

    socket.on('typing', (isTyping) => {
      if (socket.data.room) {
        socket.to(socket.data.room).emit('typing', { name: user.name, isTyping: Boolean(isTyping) });
      }
    });

    socket.on('private message', ({ to, text }, ack) => {
      if (typeof text !== 'string' || !text.trim() || text.length > MAX_LENGTH) {
        return ack({ error: 'Некорректное сообщение' });
      }
      if (!io.sockets.sockets.has(to)) return ack({ error: 'Пользователь уже отключился' });
      if (isFlooding()) return ack({ error: 'Слишком часто, подождите несколько секунд' });

      const message = { from: user.name, fromId: socket.id, text, createdAt: new Date() };
      io.to(to).emit('private message', message);
      ack({ ok: true });
    });

    socket.on('disconnect', async (reason) => {
      console.log(`disconnected: ${user.name} (${reason})`);
      const room = socket.data.room;
      if (room) {
        socket.to(room).emit('user left', { name: user.name });
        io.to(room).emit('room users', await roomUsers(io, room));
      }
      socket.broadcast.emit('user disconnected', { name: user.name });
      io.emit('online', io.sockets.sockets.size);
    });
  });
}

module.exports = registerChat;
