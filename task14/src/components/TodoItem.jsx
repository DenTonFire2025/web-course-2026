import { memo } from 'react'

/**
 * Одна задача (компонент из лабораторной №8–9).
 * @param {{
 *   todo: { id: number, text: string, completed: boolean },
 *   onToggle: (id: number) => void,
 *   onDelete: (id: number) => void
 * }} props
 */
function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.completed ? 'todo-item done' : 'todo-item'}>
      <label>
        <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} />
        <span>{todo.text}</span>
      </label>
      <button type="button" onClick={() => onDelete(todo.id)} aria-label={`Удалить задачу «${todo.text}»`}>
        Удалить
      </button>
    </li>
  )
}

export default memo(TodoItem)
