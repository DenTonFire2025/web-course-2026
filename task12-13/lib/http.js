// lib/http.js — вспомогательные функции для route handlers

// Ответ с ошибкой в том же формате, что и в Express: { error: '...' }
export function errorResponse(status, message) {
  return Response.json({ error: message }, { status });
}

// Безопасное чтение JSON из тела запроса (битый JSON → null)
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
