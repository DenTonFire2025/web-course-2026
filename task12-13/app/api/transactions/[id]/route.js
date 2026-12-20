// app/api/transactions/[id]/route.js — работа с одной операцией.
// Папка [id] — динамический сегмент: /api/transactions/5 → params.id === '5'
// (в Express то же самое записывалось как '/transactions/:id').
import { getDb } from '@/lib/db';
import { isValidId, validateTransaction } from '@/lib/validation';
import { findTransactionById, toRow } from '@/lib/transactions';
import { errorResponse, readJson } from '@/lib/http';

// params — это Promise, его нужно дождаться
async function getId(context) {
  const { id } = await context.params;
  return isValidId(id) ? Number(id) : null;
}

// GET /api/transactions/:id
export async function GET(request, context) {
  try {
    const db = getDb();
    const id = await getId(context);
    if (!id) return errorResponse(400, 'Некорректный id');

    const transaction = findTransactionById(db, id);
    if (!transaction) return errorResponse(404, `Операция с id=${id} не найдена`);
    return Response.json(transaction);
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось получить операцию');
  }
}

// PUT /api/transactions/:id
export async function PUT(request, context) {
  try {
    const db = getDb();
    const id = await getId(context);
    if (!id) return errorResponse(400, 'Некорректный id');
    if (!findTransactionById(db, id)) return errorResponse(404, `Операция с id=${id} не найдена`);

    const body = await readJson(request);
    if (body === null) return errorResponse(400, 'Тело запроса — некорректный JSON');
    const error = validateTransaction(db, body);
    if (error) return errorResponse(400, error);

    db.prepare(
      'UPDATE transactions SET amount = @amount, category_id = @category_id, date = @date, comment = @comment WHERE id = @id'
    ).run({ ...toRow(body), id });
    return Response.json(findTransactionById(db, id));
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось обновить операцию');
  }
}

// DELETE /api/transactions/:id
export async function DELETE(request, context) {
  try {
    const db = getDb();
    const id = await getId(context);
    if (!id) return errorResponse(400, 'Некорректный id');

    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) return errorResponse(404, `Операция с id=${id} не найдена`);
    return Response.json({ message: 'Операция удалена', id });
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось удалить операцию');
  }
}
