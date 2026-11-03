// Сборка приложения: создаём слои и передаём зависимости сверху вниз
//   db → модели (Model) → контроллеры (Controller) → маршруты → Express-приложение
// Ответ в формате JSON — это и есть «представление» (View) для REST API.
const express = require('express');
const cors = require('cors');

const { createCategoryModel } = require('./models/categoryModel');
const { createTransactionModel } = require('./models/transactionModel');
const { createCategoryController } = require('./controllers/categoryController');
const { createTransactionController } = require('./controllers/transactionController');
const { createCategoryRouter } = require('./routes/categoryRoutes');
const { createTransactionRouter } = require('./routes/transactionRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');

/**
 * @param {{ db: import('better-sqlite3').Database }} deps
 */
function createApp({ db }) {
  // Model
  const categoryModel = createCategoryModel(db);
  const transactionModel = createTransactionModel(db);

  // Controller
  const categoryController = createCategoryController({ categoryModel });
  const transactionController = createTransactionController({ transactionModel, categoryModel });

  const app = express();

  // Глобальные middleware: CORS для фронтенда на другом порту и разбор JSON-тела
  app.use(cors());
  app.use(express.json());

  // Маршруты
  app.use('/categories', createCategoryRouter(categoryController));
  app.use('/transactions', createTransactionRouter(transactionController));

  // 404 для неизвестных адресов и единый обработчик ошибок — строго в конце
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
