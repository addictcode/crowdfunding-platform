const jwt = require('jsonwebtoken');

// Проверка JWT: пропускает запрос дальше только с валидным токеном
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next({ status: 401, message: 'Требуется авторизация: передайте токен в заголовке Authorization' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Срок действия токена истёк, войдите заново'
      : 'Недействительный токен';
    next({ status: 401, message });
  }
}

function isAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return next({ status: 403, message: 'Недостаточно прав: требуется роль администратора' });
  }
  next();
}

module.exports = { authenticate, isAdmin };
