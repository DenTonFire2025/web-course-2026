// Маршруты операций: только связывают URL + HTTP-метод с методом контроллера
const express = require('express');

function createTransactionRouter(controller) {
  const router = express.Router();

  router.get('/', controller.getAll);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}

module.exports = { createTransactionRouter };
