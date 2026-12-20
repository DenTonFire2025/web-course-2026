// routes/transactions.js — CRUD операций + фильтрация в SQL
const express = require('express');
const db = require('../db');
const { validateTransaction, validateFilters, isValidId } = require('../validation');

const router = express.Router();

// JOIN с категориями, чтобы сразу отдать клиенту название и тип категории
const SELECT_WITH_CATEGORY = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

// Собирает WHERE из query-параметров. Значения передаются как параметры (?),
// а не вклеиваются в строку — это защита от SQL-инъекций.
function buildFilter(query) {
  const conditions = [];
  const params = [];
  if (query.category_id) { conditions.push('t.category_id = ?'); params.push(Number(query.category_id)); }
  if (query.type) { conditions.push('c.type = ?'); params.push(query.type); }
  if (query.from) { conditions.push('t.date >= ?'); params.push(query.from); }
  if (query.to) { conditions.push('t.date <= ?'); params.push(query.to); }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  return { where, params };
}

function findById(id) {
  return db.prepare(`${SELECT_WITH_CATEGORY} WHERE t.id = ?`).get(id);
}

// Нормализуем тело запроса: пустой комментарий храним как NULL
function toRow(body) {
  const comment = typeof body.comment === 'string' && body.comment.trim() !== '' ? body.comment.trim() : null;
  return { amount: body.amount, category_id: Number(body.category_id), date: body.date, comment };
}

// GET /transactions?category_id=&type=&from=&to=
router.get('/', (req, res) => {
  try {
    const error = validateFilters(req.query);
    if (error) return res.status(400).json({ error });

    const { where, params } = buildFilter(req.query);
    const sql = `${SELECT_WITH_CATEGORY} ${where} ORDER BY t.date DESC, t.id DESC`;
    res.json(db.prepare(sql).all(...params));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить операции' });
  }
});

// GET /transactions/:id — одна операция (пригодится в лабораторной 12-13)
router.get('/:id', (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Некорректный id' });
    const transaction = findById(Number(req.params.id));
    if (!transaction) return res.status(404).json({ error: `Операция с id=${req.params.id} не найдена` });
    res.json(transaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось получить операцию' });
  }
});

// POST /transactions — создать операцию
router.post('/', (req, res) => {
  try {
    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (@amount, @category_id, @date, @comment)')
      .run(toRow(req.body));
    res.status(201).json(findById(info.lastInsertRowid));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось создать операцию' });
  }
});

// PUT /transactions/:id — обновить операцию целиком
router.put('/:id', (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Некорректный id' });
    const id = Number(req.params.id);
    if (!findById(id)) return res.status(404).json({ error: `Операция с id=${id} не найдена` });

    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    db.prepare(
      'UPDATE transactions SET amount = @amount, category_id = @category_id, date = @date, comment = @comment WHERE id = @id'
    ).run({ ...toRow(req.body), id });
    res.json(findById(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось обновить операцию' });
  }
});

// DELETE /transactions/:id
router.delete('/:id', (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ error: 'Некорректный id' });
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(Number(req.params.id));
    // changes === 0 значит, что строки с таким id не было
    if (info.changes === 0) return res.status(404).json({ error: `Операция с id=${req.params.id} не найдена` });
    res.json({ message: 'Операция удалена', id: Number(req.params.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не удалось удалить операцию' });
  }
});

module.exports = router;
