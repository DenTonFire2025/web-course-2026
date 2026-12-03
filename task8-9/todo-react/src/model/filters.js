// Чтобы добавить новый фильтр, достаточно дописать один объект в этот массив.
// predicate работает в браузере, serverParams уходит в запрос к json-server.
export const FILTERS = [
  { id: 'all', label: 'Все', predicate: () => true, serverParams: {} },
  {
    id: 'active',
    label: 'Активные',
    predicate: (todo) => !todo.completed,
    serverParams: { completed: false },
  },
  {
    id: 'completed',
    label: 'Завершённые',
    predicate: (todo) => todo.completed,
    serverParams: { completed: true },
  },
];

export function getFilter(filterId) {
  return FILTERS.find((filter) => filter.id === filterId) ?? FILTERS[0];
}

export function applyFilter(todos, filterId) {
  return todos.filter(getFilter(filterId).predicate);
}
