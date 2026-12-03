// Модель категорий: только SQL-запросы к таблице categories, без HTTP-логики

/**
 * @param {import('better-sqlite3').Database} db
 */
function createCategoryModel(db) {
  const statements = {
    findAll: db.prepare('SELECT id, name, type FROM categories ORDER BY type, name'),
    findById: db.prepare('SELECT id, name, type FROM categories WHERE id = ?'),
    findNamesByType: db.prepare('SELECT name FROM categories WHERE type = ?'),
    insert: db.prepare('INSERT INTO categories (name, type) VALUES (@name, @type)'),
  };

  return {
    findAll() {
      return statements.findAll.all();
    },

    findById(id) {
      return statements.findById.get(id);
    },

    // Сравнение без учёта регистра делаем в JS: встроенная lower() в SQLite
    // работает только с латиницей и не приводит к нижнему регистру кириллицу
    existsWithNameAndType(name, type) {
      const target = name.toLowerCase();
      return statements.findNamesByType
        .all(type)
        .some((row) => row.name.toLowerCase() === target);
    },

    /** @param {{ name: string, type: 'income' | 'expense' }} category */
    create(category) {
      const result = statements.insert.run(category);
      return statements.findById.get(result.lastInsertRowid);
    },
  };
}

module.exports = { createCategoryModel };
