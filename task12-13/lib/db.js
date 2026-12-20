// lib/db.js — единое подключение к SQLite для всех route handlers.
// Структура таблиц — та же, что в Express-сервере из лабораторной 10–11.
import path from 'node:path';
import Database from 'better-sqlite3';

// На Vercel писать можно только в /tmp (остальная файловая система — только для чтения).
// Локально база лежит в корне проекта.
const DB_PATH = process.env.VERCEL ? '/tmp/database.sqlite' : path.join(process.cwd(), 'database.sqlite');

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

function seedCategories(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) return;
  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  const starter = [
    ['Еда', 'expense'],
    ['Транспорт', 'expense'],
    ['Зарплата', 'income'],
  ];
  db.transaction(() => starter.forEach(([name, type]) => insert.run(name, type)))();
}

function openDatabase() {
  const db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');
  createTables(db);
  seedCategories(db);
  return db;
}

// Все route handlers получают базу через эту функцию.
// Соединение открывается один раз (при первом запросе) и дальше переиспользуется.
// Хранится в globalThis, потому что в режиме разработки Next.js перезагружает модули
// при каждом изменении файлов — без этого открывалось бы новое соединение каждый раз.
export function getDb() {
  if (!globalThis.zenMoneyDb) {
    globalThis.zenMoneyDb = openDatabase();
  }
  return globalThis.zenMoneyDb;
}
