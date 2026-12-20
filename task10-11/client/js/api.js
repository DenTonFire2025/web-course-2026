// api.js — МОДЕЛЬ (слой данных): все запросы к серверу собраны здесь.
// Остальные модули не знают ни адреса сервера, ни формата ответов — только вызывают эти функции.

const API_URL = 'http://localhost:3001';

// Общая обёртка над fetch: проверяет response.ok и превращает ответ сервера { error } в Error.
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(API_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkError) {
    // fetch падает сюда, если сервер не запущен или нет сети
    throw new Error('Сервер недоступен. Проверьте, что он запущен командой npm start (порт 3001).');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data && data.error ? data.error : `Ошибка сервера (${response.status})`;
    throw new Error(`${message} [HTTP ${response.status}]`);
  }
  return data;
}

// Превращает объект фильтров в строку ?type=expense&from=... (пустые значения пропускаются)
function toQueryString(filters) {
  const params = new URLSearchParams();
  Object.entries(filters)
    .filter(([, value]) => value !== '' && value !== null && value !== undefined)
    .forEach(([key, value]) => params.append(key, value));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function getCategories() {
  try {
    return await request('/categories');
  } catch (err) {
    throw new Error(`Не удалось загрузить категории: ${err.message}`);
  }
}

export async function createCategory(category) {
  try {
    return await request('/categories', { method: 'POST', body: JSON.stringify(category) });
  } catch (err) {
    throw new Error(`Не удалось создать категорию: ${err.message}`);
  }
}

// Фильтры уходят на сервер параметрами GET-запроса — фильтрует SQL, а не клиент
export async function getTransactions(filters = {}) {
  try {
    return await request('/transactions' + toQueryString(filters));
  } catch (err) {
    throw new Error(`Не удалось загрузить операции: ${err.message}`);
  }
}

export async function createTransaction(transaction) {
  try {
    return await request('/transactions', { method: 'POST', body: JSON.stringify(transaction) });
  } catch (err) {
    throw new Error(`Не удалось добавить операцию: ${err.message}`);
  }
}

export async function updateTransaction(id, transaction) {
  try {
    return await request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(transaction) });
  } catch (err) {
    throw new Error(`Не удалось сохранить изменения: ${err.message}`);
  }
}

export async function deleteTransaction(id) {
  try {
    return await request(`/transactions/${id}`, { method: 'DELETE' });
  } catch (err) {
    throw new Error(`Не удалось удалить операцию: ${err.message}`);
  }
}
