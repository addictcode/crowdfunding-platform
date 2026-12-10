const jwt = require('jsonwebtoken');

function socketAuth(socket, next) {
  const { token } = socket.handshake.auth;
  if (!token) return next(new Error('Требуется авторизация'));

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    socket.data.user = { id: user.id, email: user.email, name: user.name || user.email.split('@')[0], role: user.role };
    next();
  } catch {
    next(new Error('Недействительный токен'));
  }
}

module.exports = socketAuth;
