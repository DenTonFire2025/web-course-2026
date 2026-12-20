// app/api/categories/route.js — аналог routes/categories.js из Express-сервера.
// Файл route.js в папке app/api/categories обслуживает адрес /api/categories,
// а экспортируемые функции GET и POST — соответствующие HTTP-методы.
import { getDb } from '@/lib/db';
import { validateCategory } from '@/lib/validation';
import { errorResponse, readJson } from '@/lib/http';

// GET /api/categories
export async function GET() {
  try {
    const db = getDb();
    const categories = db.prepare('SELECT id, name, type FROM categories ORDER BY type, name').all();
    return Response.json(categories);
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось получить категории');
  }
}

// POST /api/categories  { name, type }
export async function POST(request) {
  try {
    const db = getDb();
    const body = await readJson(request);
    if (body === null) return errorResponse(400, 'Тело запроса — некорректный JSON');

    const error = validateCategory(body);
    if (error) return errorResponse(400, error);

    const name = body.name.trim();
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, body.type);
    return Response.json({ id: Number(info.lastInsertRowid), name, type: body.type }, { status: 201 });
  } catch (err) {
    console.error(err);
    return errorResponse(500, 'Не удалось создать категорию');
  }
}
