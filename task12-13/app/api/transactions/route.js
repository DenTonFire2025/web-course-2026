// app/api/transactions/route.js — GET (список с фильтрами) и POST (создание).
import { getDb } from '@/lib/db';
import { validateTransaction, validateFilters } from '@/lib/validation';
import {
  SELECT_WITH_CATEGORY,
  buildFilter,
  findTransactionById,
  toRow,
} from '@/lib/transactions';
import { errorResponse, readJson } from '@/lib/http';

// GET /api/transactions?category_id=&type=&from=&to=
// В Express фильтры лежали в req.query, здесь — в request.nextUrl.searchParams.
export async function GET(request) {
  try {
    const db = getDb();
    const searchParams = request.nextUrl.searchParams;
    const filters = {
      category_id: searchParams.get('category_id'),
      type: searchParams.get('type'),
      from: searchParams.get('from'),
      to: searchParams.get('to'),
    };

    const error = validateFilters(filters);
    if (error) return errorResponse(400, error);

    const { where, params } = buildFilter(filters);
    const rows = db.prepare(`${SELECT_WITH_CATEGORY} ${where} ORDER BY t.date DESC, t.id DESC`).all(...params);
    return Response.json(rows);
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось получить операции');
  }
}

// POST /api/transactions  { amount, category_id, date, comment? }
export async function POST(request) {
  try {
    const db = getDb();
    const body = await readJson(request);
    if (body === null) return errorResponse(400, 'Тело запроса — некорректный JSON');

    const error = validateTransaction(db, body);
    if (error) return errorResponse(400, error);

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (@amount, @category_id, @date, @comment)')
      .run(toRow(body));
    return Response.json(findTransactionById(db, info.lastInsertRowid), { status: 201 });
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось создать операцию');
  }
}
