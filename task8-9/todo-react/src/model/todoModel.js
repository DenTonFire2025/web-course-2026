const MIN_LENGTH = 3;
const MAX_LENGTH = 100;

/** Возвращает текст ошибки или пустую строку, если всё в порядке. */
export function validateText(text) {
  const value = text.trim();
  if (value === '') return 'Введите текст задачи';
  if (value.length < MIN_LENGTH) return `Минимум ${MIN_LENGTH} символа`;
  if (value.length > MAX_LENGTH) return `Не больше ${MAX_LENGTH} символов`;
  if (!/[\p{L}\p{N}]/u.test(value)) return 'Нужна хотя бы одна буква или цифра';
  return '';
}

export function createTodo(text, completed = false) {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    completed,
    createdAt: Date.now(),
  };
}

export function getStats(todos) {
  const completed = todos.filter((todo) => todo.completed).length;
  return { total: todos.length, active: todos.length - completed, completed };
}
