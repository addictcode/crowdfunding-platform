function notFoundHandler(req, res, next) {
  next({ status: 404, message: `Маршрут ${req.method} ${req.originalUrl} не найден` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // id не похож на ObjectId (24 шестнадцатеричных символа)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Некорректное значение поля "${err.path}": ${err.value}` });
  }
  // нарушены правила схемы Mongoose (required, min, enum)
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Некорректные данные',
      details: Object.values(err.errors).map((e) => e.message)
    });
  }
  // нарушение уникального индекса
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Запись с такими данными уже существует' });
  }

  const response = { error: err.message || 'Внутренняя ошибка сервера' };
  if (err.details) response.details = err.details;
  res.status(err.status || 500).json(response);
}

module.exports = { notFoundHandler, errorHandler };
