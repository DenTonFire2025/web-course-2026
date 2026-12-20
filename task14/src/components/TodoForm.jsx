import { memo, useState } from 'react'

/**
 * Форма добавления задачи (компонент из лабораторной №8–9).
 * @param {{ onAdd: (text: string, completed: boolean) => void }} props
 */
function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = text.trim()
    if (trimmed === '') {
      setError('Введите текст задачи')
      return
    }
    if (trimmed.length > 100) {
      setError('Не длиннее 100 символов')
      return
    }
    onAdd(trimmed, completed)
    setText('')
    setCompleted(false)
    setError('')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Новая задача"
        aria-label="Текст задачи"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <select aria-label="Статус задачи" value={completed ? 'done' : 'todo'} onChange={(e) => setCompleted(e.target.value === 'done')}>
        <option value="todo">Невыполненная</option>
        <option value="done">Выполненная</option>
      </select>
      <button type="submit">Добавить</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}

export default memo(TodoForm)
