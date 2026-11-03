// Контроллер категорий: принимает HTTP-запрос, валидирует, вызывает модель,
// формирует ответ. Каждый обработчик обёрнут в try/catch; ошибка уходит
// в next(error) → errorHandler отвечает нужным статусом (400/409/500) и { error }.
const { HttpError } = require('../utils/HttpError');
const { validateCategory } = require('../validators/validators');

/**
 * @param {{ categoryModel: ReturnType<typeof import('../models/categoryModel').createCategoryModel> }} deps
 */
function createCategoryController({ categoryModel }) {
  return {
    // GET /categories
    getAll(req, res, next) {
      try {
        res.status(200).json(categoryModel.findAll());
      } catch (error) {
        next(error);
      }
    },

    // POST /categories   body: { name, type }
    create(req, res, next) {
      try {
        const category = validateCategory(req.body);

        if (categoryModel.existsWithNameAndType(category.name, category.type)) {
          throw new HttpError(409, `Категория "${category.name}" с таким типом уже существует`);
        }

        res.status(201).json(categoryModel.create(category));
      } catch (error) {
        next(error);
      }
    },
  };
}

module.exports = { createCategoryController };
