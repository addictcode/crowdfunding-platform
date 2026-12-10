// Обработчик несуществующих маршрутов (404)
function notFoundHandler(req, res, next) {
  next({ status: 404, message: `Маршрут ${req.method} ${req.originalUrl} не найден` });
}

// Глобальный обработчик ошибок
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Нарушение уникальности (например, повторный email): конфликт с уже существующей записью
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Запись с такими данными уже существует',
      details: err.errors.map((e) => e.message)
    });
  }

  // Ошибки валидации Sequelize (нарушение allowNull/validate на уровне модели)
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Некорректные данные',
      details: err.errors.map((e) => e.message)
    });
  }

  const status = err.status || 500;
  const message = err.message || 'Внутренняя ошибка сервера';

  const response = { error: message };
  if (err.details) {
    response.details = err.details;
  }

  res.status(status).json(response);
}

module.exports = { notFoundHandler, errorHandler };
