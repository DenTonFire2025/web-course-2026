// Чтобы добавить новый фильтр, достаточно дописать один объект в этот массив.
export const FILTERS = [
  { id: 'all', label: 'Все', predicate: () => true },
  { id: 'active', label: 'Активные', predicate: (todo) => !todo.completed },
  { id: 'completed', label: 'Завершённые', predicate: (todo) => todo.completed },
];

export function getFilter(filterId) {
  return FILTERS.find((filter) => filter.id === filterId) ?? FILTERS[0];
}

export function applyFilter(todos, filterId) {
  return todos.filter(getFilter(filterId).predicate);
}
