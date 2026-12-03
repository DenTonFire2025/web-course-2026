// Контроллер операций: валидация → проверка связей → вызов модели → ответ.
// Каждый обработчик обёрнут в try/catch, ошибки передаются в errorHandler.
const { HttpError } = require('../utils/HttpError');
const {
  validateTransaction,
  validateTransactionFilters,
  validateId,
} = require('../validators/validators');

/**
 * @param {{
 *   transactionModel: ReturnType<typeof import('../models/transactionModel').createTransactionModel>,
 *   categoryModel: ReturnType<typeof import('../models/categoryModel').createCategoryModel>,
 * }} deps
 */
function createTransactionController({ transactionModel, categoryModel }) {
  // category_id должен ссылаться на существующую категорию — иначе 400
  function ensureCategoryExists(categoryId) {
    if (!categoryModel.findById(categoryId)) {
      throw new HttpError(400, `Категория с id=${categoryId} не существует`);
    }
  }

  function notFound(id) {
    return new HttpError(404, `Операция с id=${id} не найдена`);
  }

  return {
    // GET /transactions?category_id=&type=&from=&to=
    getAll(req, res, next) {
      try {
        const filters = validateTransactionFilters(req.query);
        res.status(200).json(transactionModel.findAll(filters));
      } catch (error) {
        next(error);
      }
    },

    // POST /transactions   body: { amount, category_id, date, comment? }
    create(req, res, next) {
      try {
        const transaction = validateTransaction(req.body);
        ensureCategoryExists(transaction.category_id);
        res.status(201).json(transactionModel.create(transaction));
      } catch (error) {
        next(error);
      }
    },

    // PUT /transactions/:id   body: { amount, category_id, date, comment? }
    update(req, res, next) {
      try {
        const id = validateId(req.params.id);
        if (!transactionModel.findById(id)) {
          throw notFound(id);
        }

        const transaction = validateTransaction(req.body);
        ensureCategoryExists(transaction.category_id);

        res.status(200).json(transactionModel.update(id, transaction));
      } catch (error) {
        next(error);
      }
    },

    // DELETE /transactions/:id
    remove(req, res, next) {
      try {
        const id = validateId(req.params.id);
        const deleted = transactionModel.remove(id);
        if (!deleted) {
          throw notFound(id);
        }
        res.status(200).json({ message: `Операция с id=${id} удалена`, deleted });
      } catch (error) {
        next(error);
      }
    },
  };
}

module.exports = { createTransactionController };
