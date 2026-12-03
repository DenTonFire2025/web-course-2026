// Чтобы добавить новую сортировку, достаточно дописать один объект в этот массив.
export const SORTS = [
  {
    id: 'date-desc',
    label: 'Сначала новые',
    compare: (a, b) => b.createdAt - a.createdAt,
    serverParams: { _sort: 'createdAt', _order: 'desc' },
  },
  {
    id: 'date-asc',
    label: 'Сначала старые',
    compare: (a, b) => a.createdAt - b.createdAt,
    serverParams: { _sort: 'createdAt', _order: 'asc' },
  },
  {
    id: 'abc-asc',
    label: 'По алфавиту: А → Я',
    compare: (a, b) => a.text.localeCompare(b.text, 'ru'),
    serverParams: { _sort: 'sortText', _order: 'asc' },
  },
  {
    id: 'abc-desc',
    label: 'По алфавиту: Я → А',
    compare: (a, b) => b.text.localeCompare(a.text, 'ru'),
    serverParams: { _sort: 'sortText', _order: 'desc' },
  },
];

export function getSort(sortId) {
  return SORTS.find((sort) => sort.id === sortId) ?? SORTS[0];
}

/** Копия массива нужна, потому что sort меняет массив на месте. */
export function sortTodos(todos, sortId) {
  return [...todos].sort(getSort(sortId).compare);
}
