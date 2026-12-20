// lib/transactions.js — SQL-запросы для операций, общие для обоих route handlers
// (app/api/transactions/route.js и app/api/transactions/[id]/route.js).

export const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

export function findTransactionById(db, id) {
  return db.prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`).get(id);
}

// Нормализация тела запроса перед записью в базу
export function toRow(body) {
  const comment = typeof body.comment === 'string' && body.comment.trim() !== '' ? body.comment.trim() : null;
  return { amount: body.amount, category_id: Number(body.category_id), date: body.date, comment };
}

// Собирает WHERE из фильтров; значения уходят параметрами (?), а не вклеиваются в SQL
export function buildFilter(filters) {
  const conditions = [];
  const params = [];
  if (filters.category_id) { conditions.push('t.category_id = ?'); params.push(Number(filters.category_id)); }
  if (filters.type) { conditions.push('c.type = ?'); params.push(filters.type); }
  if (filters.from) { conditions.push('t.date >= ?'); params.push(filters.from); }
  if (filters.to) { conditions.push('t.date <= ?'); params.push(filters.to); }
  return { where: conditions.length ? 'WHERE ' + conditions.join(' AND ') : '', params };
}
