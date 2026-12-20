// lib/validation.js — серверная валидация (перенесена из Express-версии без изменений логики).
// Каждая функция возвращает текст ошибки или null.

const TYPES = ['income', 'expense'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
}

export function validateCategory(body) {
  const { name, type } = body || {};
  if (typeof name !== 'string' || name.trim() === '') return 'Поле name обязательно';
  if (name.trim().length > 50) return 'Название категории не длиннее 50 символов';
  if (!TYPES.includes(type)) return "Поле type должно быть 'income' или 'expense'";
  return null;
}

export function validateTransaction(db, body) {
  const { amount, category_id, date, comment } = body || {};
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 'amount должен быть числом больше 0';
  }
  if (!isValidId(category_id)) return 'category_id должен быть целым положительным числом';
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(Number(category_id));
  if (!category) return `Категория с id=${category_id} не существует`;
  if (!isValidDate(date)) return 'date должна быть реальной датой в формате YYYY-MM-DD';
  if (comment !== undefined && comment !== null && typeof comment !== 'string') return 'comment должен быть строкой';
  if (typeof comment === 'string' && comment.length > 200) return 'comment не длиннее 200 символов';
  return null;
}

// filters — объект { category_id, type, from, to } из searchParams (значения null, если параметра нет)
export function validateFilters({ category_id, type, from, to }) {
  if (category_id && !isValidId(category_id)) return 'category_id должен быть целым числом > 0';
  if (type && !TYPES.includes(type)) return "type должен быть 'income' или 'expense'";
  if (from && !isValidDate(from)) return 'from должна быть датой YYYY-MM-DD';
  if (to && !isValidDate(to)) return 'to должна быть датой YYYY-MM-DD';
  if (from && to && from > to) return 'from не может быть позже to';
  return null;
}
