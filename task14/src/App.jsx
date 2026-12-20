// Небольшое демо, чтобы проект можно было открыть через npm run dev.
// Главное в этой лабораторной — тесты в src/__tests__.
import { useCallback, useMemo, useState } from 'react'
import TodoForm from './components/TodoForm'
import TodoItem from './components/TodoItem'
import { countStats, filterTodos, FILTERS } from './logic/todoUtils'

const FILTER_LABELS = { all: 'Все', active: 'Активные', completed: 'Завершённые' }

export default function App() {
  const [todos, setTodos] = useState([])
  const [filter, setFilter] = useState('all')

  const handleAdd = useCallback((text, completed) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed, createdAt: Date.now() }])
  }, [])

  const handleToggle = useCallback((id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }, [])

  const handleDelete = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const visible = useMemo(() => filterTodos(todos, filter), [todos, filter])
  const stats = countStats(todos)

  return (
    <main className="app">
      <h1>Todo (демо для тестов)</h1>
      <TodoForm onAdd={handleAdd} />
      <p>
        Всего: {stats.total}, Осталось: {stats.active}, Выполнено: {stats.completed}
      </p>
      <div className="filters">
        {Object.keys(FILTERS).map((name) => (
          <button key={name} type="button" disabled={filter === name} onClick={() => setFilter(name)}>
            {FILTER_LABELS[name]}
          </button>
        ))}
      </div>
      <ul className="todo-list">
        {visible.map((todo) => (
          <TodoItem key={todo.id} todo={todo} onToggle={handleToggle} onDelete={handleDelete} />
        ))}
      </ul>
    </main>
  )
}
