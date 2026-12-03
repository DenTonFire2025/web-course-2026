import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

/**
 * @param {Object} props
 * @param {{id: string, text: string, completed: boolean}[]} props.todos
 * @param {(id: string, completed: boolean) => void} props.onToggle
 * @param {(id: string) => void} props.onDelete
 */
function TodoList({ todos, onToggle, onDelete }) {
  if (todos.length === 0) {
    return <p className="empty">Список пуст</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}

export default memo(TodoList);
