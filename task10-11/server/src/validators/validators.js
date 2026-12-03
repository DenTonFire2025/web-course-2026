// Валидация входных данных. Сервер не доверяет клиенту: всё проверяется здесь,
// при ошибке бросается HttpError(400), который errorHandler отдаёт как { error }.
const { HttpError } = require('../utils/HttpError');

const CATEGORY_TYPES = ['income', 'expense'];
const MAX_NAME_LENGTH = 50;
const MAX_COMMENT_LENGTH = 255;

function ensureObject(body) {
  if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Тело запроса должно быть JSON-объектом');
  }
  return body;
}

/** Строгая проверка даты формата ГГГГ-ММ-ДД (2026-02-30 не пройдёт) */
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parsePositiveInt(value, fieldName) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (!Number.isInteger(number) || number <= 0) {
    throw new HttpError(400, `Поле "${fieldName}" должно быть целым числом больше 0`);
  }
  return number;
}

function parseType(value) {
  if (!CATEGORY_TYPES.includes(value)) {
    throw new HttpError(400, 'Поле "type" должно быть "income" или "expense"');
  }
  return value;
}

function parseAmount(value) {
  if (value === undefined || value === null || value === '') {
    throw new HttpError(400, 'Поле "amount" обязательно');
  }
  const amount = typeof value === 'string' ? Number(value.trim()) : value;
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new HttpError(400, 'Поле "amount" должно быть числом');
  }
  if (amount <= 0) {
    throw new HttpError(400, 'Поле "amount" должно быть больше 0');
  }
  return Math.round(amount * 100) / 100; // храним с точностью до копеек
}

function parseDate(value, fieldName) {
  if (!isValidDate(value)) {
    throw new HttpError(400, `Поле "${fieldName}" должно быть датой в формате ГГГГ-ММ-ДД`);
  }
  return value;
}

function parseComment(value) {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Поле "comment" должно быть строкой');
  }
  const comment = value.trim();
  if (comment.length > MAX_COMMENT_LENGTH) {
    throw new HttpError(400, `Комментарий длиннее ${MAX_COMMENT_LENGTH} символов`);
  }
  return comment === '' ? null : comment;
}

/** POST /categories */
function validateCategory(body) {
  const data = ensureObject(body);
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (name === '') {
    throw new HttpError(400, 'Поле "name" обязательно и не может быть пустым');
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new HttpError(400, `Название категории длиннее ${MAX_NAME_LENGTH} символов`);
  }
  return { name, type: parseType(data.type) };
}

/** POST /transactions и PUT /transactions/:id (PUT заменяет операцию целиком) */
function validateTransaction(body) {
  const data = ensureObject(body);
  return {
    amount: parseAmount(data.amount),
    category_id: parsePositiveInt(data.category_id, 'category_id'),
    date: parseDate(data.date, 'date'),
    comment: parseComment(data.comment),
  };
}

/** Query-параметры GET /transactions: все необязательные */
function validateTransactionFilters(query) {
  const filters = {};
  if (query.category_id !== undefined) {
    filters.categoryId = parsePositiveInt(query.category_id, 'category_id');
  }
  if (query.type !== undefined) {
    filters.type = parseType(query.type);
  }
  if (query.from !== undefined) {
    filters.from = parseDate(query.from, 'from');
  }
  if (query.to !== undefined) {
    filters.to = parseDate(query.to, 'to');
  }
  if (filters.from && filters.to && filters.from > filters.to) {
    throw new HttpError(400, 'Дата "from" не может быть позже даты "to"');
  }
  return filters;
}

/** :id в URL */
function validateId(value) {
  return parsePositiveInt(value, 'id');
}

module.exports = {
  validateCategory,
  validateTransaction,
  validateTransactionFilters,
  validateId,
};
