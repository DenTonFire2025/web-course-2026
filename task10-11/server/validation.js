// validation.js — серверная валидация входных данных.
// Каждая функция возвращает текст ошибки или null, если всё корректно.
const db = require('./db');

const TYPES = ['income', 'expense'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/; // формат YYYY-MM-DD

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  // отсекаем несуществующие даты вроде 2026-02-31
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
}

function categoryExists(id) {
  return Boolean(db.prepare('SELECT id FROM categories WHERE id = ?').get(id));
}

function validateCategory(body) {
  const { name, type } = body || {};
  if (typeof name !== 'string' || name.trim() === '') return 'Поле name обязательно';
  if (name.trim().length > 50) return 'Название категории не длиннее 50 символов';
  if (!TYPES.includes(type)) return "Поле type должно быть 'income' или 'expense'";
  return null;
}

function validateTransaction(body) {
  const { amount, category_id, date, comment } = body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 'amount должен быть числом больше 0';
  }
  if (!isValidId(category_id)) return 'category_id должен быть целым положительным числом';
  if (!categoryExists(Number(category_id))) return `Категория с id=${category_id} не существует`;
  if (!isValidDate(date)) return 'date должна быть реальной датой в формате YYYY-MM-DD';
  if (comment !== undefined && comment !== null && typeof comment !== 'string') {
    return 'comment должен быть строкой';
  }
  if (typeof comment === 'string' && comment.length > 200) return 'comment не длиннее 200 символов';
  return null;
}

// Проверка query-параметров фильтра GET /transactions
function validateFilters(query) {
  const { category_id, type, from, to } = query;
  if (category_id !== undefined && !isValidId(category_id)) return 'category_id должен быть целым числом > 0';
  if (type !== undefined && !TYPES.includes(type)) return "type должен быть 'income' или 'expense'";
  if (from !== undefined && !isValidDate(from)) return 'from должна быть датой YYYY-MM-DD';
  if (to !== undefined && !isValidDate(to)) return 'to должна быть датой YYYY-MM-DD';
  if (from && to && from > to) return 'from не может быть позже to';
  return null;
}

module.exports = { validateCategory, validateTransaction, validateFilters, isValidId };
