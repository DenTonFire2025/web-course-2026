// Модель операций: SQL-запросы к таблице transactions.
// Фильтрация (категория, тип, диапазон дат) выполняется в SQL через WHERE.

// Общая часть SELECT: к операции присоединяем категорию, чтобы знать её имя и тип
const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, c.name AS category_name, c.type,
         t.date, t.comment
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

/**
 * Превращает объект фильтров в часть SQL-запроса WHERE и именованные параметры.
 * Значения подставляются через параметры (@name), а не склейкой строк —
 * это защита от SQL-инъекций.
 * @param {{ categoryId?: number, type?: string, from?: string, to?: string }} filters
 */
function buildWhereClause(filters) {
  const conditions = [];
  const params = {};

  if (filters.categoryId !== undefined) {
    conditions.push('t.category_id = @categoryId');
    params.categoryId = filters.categoryId;
  }
  if (filters.type !== undefined) {
    conditions.push('c.type = @type');
    params.type = filters.type;
  }
  if (filters.from !== undefined) {
    conditions.push('t.date >= @from');
    params.from = filters.from;
  }
  if (filters.to !== undefined) {
    conditions.push('t.date <= @to');
    params.to = filters.to;
  }

  const sql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { sql, params };
}

/**
 * @param {import('better-sqlite3').Database} db
 */
function createTransactionModel(db) {
  const statements = {
    findById: db.prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`),
    insert: db.prepare(`
      INSERT INTO transactions (amount, category_id, date, comment)
      VALUES (@amount, @category_id, @date, @comment)
    `),
    update: db.prepare(`
      UPDATE transactions
      SET amount = @amount, category_id = @category_id, date = @date, comment = @comment
      WHERE id = @id
    `),
    remove: db.prepare('DELETE FROM transactions WHERE id = ?'),
  };

  return {
    findAll(filters = {}) {
      const where = buildWhereClause(filters);
      // Запрос собирается динамически, т.к. набор условий зависит от фильтров
      const sql = `${SELECT_WITH_CATEGORY} ${where.sql} ORDER BY t.date DESC, t.id DESC`;
      return db.prepare(sql).all(where.params);
    },

    findById(id) {
      return statements.findById.get(id);
    },

    create(transaction) {
      const result = statements.insert.run(transaction);
      return statements.findById.get(result.lastInsertRowid);
    },

    /** @returns {object | undefined} обновлённая операция или undefined, если id нет */
    update(id, transaction) {
      const result = statements.update.run({ ...transaction, id });
      return result.changes > 0 ? statements.findById.get(id) : undefined;
    },

    /** @returns {object | undefined} удалённая операция или undefined, если id нет */
    remove(id) {
      const existing = statements.findById.get(id);
      if (!existing) {
        return undefined;
      }
      statements.remove.run(id);
      return existing;
    },
  };
}

module.exports = { createTransactionModel };
