// Маршруты категорий: только связывают URL + HTTP-метод с методом контроллера
const express = require('express');

function createCategoryRouter(controller) {
  const router = express.Router();

  router.get('/', controller.getAll);
  router.post('/', controller.create);

  return router;
}

module.exports = { createCategoryRouter };
