import { useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { createTodo, getStats } from './model/todoModel.js';
import { applyFilter } from './model/filters.js';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [filterId, setFilterId] = useState('all');

  function addTodo(text, completed) {
    const todo = createTodo(text, completed);
    setTodos((prev) => [...prev, todo]);
  }

  function toggleTodo(id, completed) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed } : todo)),
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  // Производные данные не храним в state, а вычисляем из todos.
  const visibleTodos = applyFilter(todos, filterId);
  const { total, active, completed } = getStats(todos);

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} />
      <Filters value={filterId} onChange={setFilterId} />
      <Stats total={total} active={active} completed={completed} />
      <TodoList todos={visibleTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </main>
  );
}
