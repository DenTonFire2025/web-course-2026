// lib/api.js — функции запросов к API для клиентских компонентов.
// Пути относительные (/api/...): фронтенд и API — одно Next.js-приложение, отдельного порта 3001 больше нет.

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Нет связи с сервером. Проверьте, что приложение запущено (npm run dev).');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data && data.error ? data.error : `Ошибка сервера (${response.status})`;
    const error = new Error(`${message} [HTTP ${response.status}]`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function toQueryString(filters) {
  const params = new URLSearchParams();
  Object.entries(filters)
    .filter(([, value]) => value !== '' && value !== null && value !== undefined)
    .forEach(([key, value]) => params.append(key, value));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function getCategories() {
  return request('/api/categories');
}

export function createCategory(category) {
  return request('/api/categories', { method: 'POST', body: JSON.stringify(category) });
}

// фильтры уходят на сервер параметрами запроса — фильтрует SQL в route handler
export function getTransactions(filters = {}) {
  return request('/api/transactions' + toQueryString(filters));
}

export function getTransaction(id) {
  return request(`/api/transactions/${id}`);
}

export function createTransaction(transaction) {
  return request('/api/transactions', { method: 'POST', body: JSON.stringify(transaction) });
}

export function updateTransaction(id, transaction) {
  return request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(transaction) });
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${id}`, { method: 'DELETE' });
}
