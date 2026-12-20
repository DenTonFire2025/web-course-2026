import { describe, it, expect } from 'vitest'
import { filterTodos, sortTodos, countStats } from '../logic/todoUtils'

const todos = [
  { id: 1, text: 'Сделать лабу', completed: false, createdAt: 100 },
  { id: 2, text: 'Аптека', completed: true, createdAt: 300 },
  { id: 3, text: 'Позвонить', completed: false, createdAt: 200 },
]

describe('filterTodos', () => {
  it('фильтры «Все» / «Активные» / «Завершённые»', () => {
    expect(filterTodos(todos, 'all')).toHaveLength(3)
    expect(filterTodos(todos, 'active').map((t) => t.id)).toEqual([1, 3])
    expect(filterTodos(todos, 'completed').map((t) => t.id)).toEqual([2])
  })

  it('пустой список остаётся пустым', () => {
    expect(filterTodos([], 'active')).toEqual([])
  })

  it('неизвестный фильтр — ошибка', () => {
    expect(() => filterTodos(todos, 'urgent')).toThrow('Неизвестный фильтр')
  })
})

describe('sortTodos', () => {
  it('сортирует по алфавиту и по дате добавления', () => {
    expect(sortTodos(todos, 'alphabet').map((t) => t.text)).toEqual(['Аптека', 'Позвонить', 'Сделать лабу'])
    expect(sortTodos(todos, 'newest').map((t) => t.id)).toEqual([2, 3, 1])
    expect(sortTodos(todos, 'oldest').map((t) => t.id)).toEqual([1, 3, 2])
  })

  it('не мутирует исходный массив', () => {
    const before = todos.map((t) => t.id)
    const sorted = sortTodos(todos, 'alphabet')
    expect(sorted).not.toBe(todos) // новый массив
    expect(todos.map((t) => t.id)).toEqual(before) // порядок исходного не изменился
  })
})

describe('countStats', () => {
  it('считает всего / осталось / выполнено', () => {
    expect(countStats(todos)).toEqual({ total: 3, active: 2, completed: 1 })
  })
})
