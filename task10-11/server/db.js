// db.js — подключение к SQLite и создание таблиц.
// better-sqlite3 работает синхронно: db.prepare(sql).all()/get()/run() сразу возвращают результат.
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'database.sqlite');

function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);
}

// Если таблица categories пустая — добавляем стартовые категории,
// чтобы фронтенду сразу было с чем работать.
function seedCategories(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) return;

  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  const starter = [
    ['Еда', 'expense'],
    ['Транспорт', 'expense'],
    ['Зарплата', 'income'],
  ];
  // транзакция БД: либо вставятся все строки, либо ни одной
  db.transaction(() => starter.forEach(([name, type]) => insert.run(name, type)))();
  console.log('Добавлены стартовые категории');
}

function openDatabase() {
  const db = new Database(DB_PATH); // файл создастся сам, если его нет
  db.pragma('foreign_keys = ON'); // в SQLite проверка внешних ключей по умолчанию выключена
  createTables(db);
  seedCategories(db);
  return db;
}

// Модуль выполняется один раз (Node кэширует require),
// поэтому все роуты используют одно и то же соединение.
const db = openDatabase();

module.exports = db;
