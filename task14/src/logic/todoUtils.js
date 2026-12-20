// todoUtils.js — фильтры и сортировки списка задач (из лабораторной №8–9).
// Описаны объектами-«словарями»: чтобы добавить новый фильтр/сортировку, достаточно добавить одну строку.

export const FILTERS = {
  all: () => true,
  active: (todo) => !todo.completed,
  completed: (todo) => todo.completed,
}

export const SORTS = {
  newest: (a, b) => b.createdAt - a.createdAt,
  oldest: (a, b) => a.createdAt - b.createdAt,
  alphabet: (a, b) => a.text.localeCompare(b.text, 'ru'),
}

export function filterTodos(todos, filterName) {
  const predicate = FILTERS[filterName]
  if (!predicate) throw new Error(`Неизвестный фильтр: ${filterName}`)
  return todos.filter(predicate)
}

// Не мутирует исходный массив: сортируем копию [...todos]
export function sortTodos(todos, sortName) {
  const compare = SORTS[sortName]
  if (!compare) throw new Error(`Неизвестная сортировка: ${sortName}`)
  return [...todos].sort(compare)
}

export function countStats(todos) {
  const completed = todos.filter((todo) => todo.completed).length
  return { total: todos.length, active: todos.length - completed, completed }
}
