const SERVER_URL = 'http://localhost:3000/todos';
const PLACEHOLDER_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=10';

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

/** Фильтрацию и сортировку по params выполняет сам json-server. */
export function fetchTodos(params, signal) {
  return request(`${SERVER_URL}?${new URLSearchParams(params)}`, { signal });
}

export function createOnServer(todo) {
  // sortText нужен, чтобы сервер сортировал по алфавиту без учёта регистра.
  const body = { ...todo, sortText: todo.text.toLowerCase() };
  return request(SERVER_URL, jsonOptions('POST', body));
}

export function updateOnServer(id, changes) {
  return request(`${SERVER_URL}/${id}`, jsonOptions('PATCH', changes));
}

export function deleteOnServer(id) {
  return request(`${SERVER_URL}/${id}`, { method: 'DELETE' });
}

export async function fetchPlaceholderTodos() {
  const items = await request(PLACEHOLDER_URL);
  const now = Date.now();
  return items.map((item, index) => ({
    id: `jp-${item.id}`,
    text: item.title,
    completed: item.completed,
    createdAt: now + index,
  }));
}
