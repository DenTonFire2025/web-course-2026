// Слой доступа к базе: открытие файла SQLite, создание таблиц, стартовые данные
const Database = require('better-sqlite3');
const { SCHEMA_SQL, DEFAULT_CATEGORIES } = require('./schema');

function seedCategories(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) {
    return;
  }

  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (@name, @type)');
  // db.transaction — все вставки выполняются атомарно (либо все, либо ни одной)
  const insertAll = db.transaction((categories) => {
    categories.forEach((category) => insert.run(category));
  });
  insertAll(DEFAULT_CATEGORIES);

  console.log(`База пустая — добавлено стартовых категорий: ${DEFAULT_CATEGORIES.length}`);
}

/**
 * Открывает (или создаёт, если файла ещё нет) базу данных и готовит её к работе.
 * @param {string} filePath путь к файлу database.sqlite
 * @returns {import('better-sqlite3').Database}
 */
function createDatabase(filePath) {
  const db = new Database(filePath);

  // В SQLite проверка внешних ключей по умолчанию выключена — включаем
  db.pragma('foreign_keys = ON');

  db.exec(SCHEMA_SQL);
  seedCategories(db);

  return db;
}

module.exports = { createDatabase };
