import { memo } from 'react';

/**
 * Одна задача. Своего состояния не имеет: всё приходит через props,
 * а изменения делает App через переданные функции.
 *
 * @param {Object} props
 * @param {{id: string, text: string, completed: boolean}} props.todo
 * @param {(id: string, completed: boolean) => void} props.onToggle
 * @param {(id: string) => void} props.onDelete
 */
function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.completed ? 'todo-item done' : 'todo-item'}>
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={(event) => onToggle(todo.id, event.target.checked)}
        />
        <span>{todo.text}</span>
      </label>
      <button type="button" onClick={() => onDelete(todo.id)}>Удалить</button>
    </li>
  );
}

export default memo(TodoItem);
