// api.js — все запросы к серверу (fetch + async/await + try/catch).
// Модуль ничего не знает о DOM: только отправляет запросы и возвращает данные
// или бросает Error с понятным текстом, который контроллер покажет пользователю.

/**
 * @param {string} baseUrl адрес сервера, например http://localhost:3001
 */
export function createApi(baseUrl) {
  /** Общая функция запроса: сеть → JSON → проверка статуса */
  async function request(path, method = 'GET', body = undefined) {
    const options = { method };
    if (body !== undefined) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, options);
    } catch {
      // fetch падает, только если сервер вообще не ответил (не запущен, нет сети)
      throw new Error('Сервер недоступен. Запустите его: npm start в папке task8-9/server');
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null; // ответ без JSON — разберёмся по статусу ниже
    }

    // 400 / 404 / 409 / 500 — сервер присылает { error: "..." }
    if (!response.ok) {
      const message = data && data.error ? data.error : 'Неизвестная ошибка';
      throw new Error(`${message} (код ${response.status})`);
    }
    return data;
  }

  /** { type: 'expense', from: '' } → "?type=expense" (пустые значения не отправляем) */
  function toQueryString(filters) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params.append(key, value);
      }
    });
    const query = params.toString();
    return query ? `?${query}` : '';
  }

  return {
    async getCategories() {
      return request('/categories');
    },

    async createCategory(category) {
      return request('/categories', 'POST', category);
    },

    // Фильтрация выполняется на сервере (SQL WHERE) — мы только передаём параметры
    async getTransactions(filters = {}) {
      return request(`/transactions${toQueryString(filters)}`);
    },

    async createTransaction(transaction) {
      return request('/transactions', 'POST', transaction);
    },

    async updateTransaction(id, transaction) {
      return request(`/transactions/${id}`, 'PUT', transaction);
    },

    async deleteTransaction(id) {
      return request(`/transactions/${id}`, 'DELETE');
    },
  };
}
