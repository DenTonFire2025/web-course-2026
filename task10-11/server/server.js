// server.js — точка входа: создаёт Express-приложение, подключает middleware и роуты.
const express = require('express');
const cors = require('cors');
const categoriesRouter = require('./routes/categories');
const transactionsRouter = require('./routes/transactions');

const PORT = 3001;

function createApp() {
  const app = express();

  app.use(cors()); // разрешаем запросы с фронтенда на другом порту
  app.use(express.json()); // разбор JSON из тела запроса в req.body

  app.use('/categories', categoriesRouter);
  app.use('/transactions', transactionsRouter);

  // любой другой адрес — 404 в формате JSON
  app.use((req, res) => {
    res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
  });

  // ошибки, которые не поймали роуты (например, битый JSON в теле запроса)
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Тело запроса — некорректный JSON' });
    }
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  });

  return app;
}

createApp().listen(PORT, () => {
  console.log(`Zen-Money API запущен: http://localhost:${PORT}`);
});
