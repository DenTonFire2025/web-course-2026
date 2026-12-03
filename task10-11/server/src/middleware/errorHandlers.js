// Общие обработчики: несуществующий маршрут (404) и единый ответ при ошибках
const { HttpError } = require('../utils/HttpError');

// Срабатывает, если ни один роут не подошёл
function notFoundHandler(req, res, next) {
  next(new HttpError(404, `Маршрут ${req.method} ${req.originalUrl} не найден`));
}

// У Express обработчик ошибок отличается тем, что принимает 4 аргумента
// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  // express.json() не смог разобрать тело — клиент прислал битый JSON
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }

  // Ожидаемые ошибки (валидация, 404 и т.п.) — отдаём их текст клиенту
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }

  // Всё остальное — непредвиденная ошибка: подробности только в лог сервера
  console.error('Необработанная ошибка:', error);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

module.exports = { notFoundHandler, errorHandler };
