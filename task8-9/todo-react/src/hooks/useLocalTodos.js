import { useCallback, useEffect, useState } from 'react';
import { createTodo, onlyNew } from '../model/todoModel.js';
import { loadTodos, saveTodos } from '../model/storage.js';

/** Задачи в браузере: state + сохранение в localStorage. */
export function useLocalTodos() {
  // Функция в useState вызывается только при первом рендере: так восстанавливаем данные.
  const [todos, setTodos] = useState(loadTodos);

  // Синхронизация с внешним хранилищем при каждом изменении списка.
  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // Пустые зависимости: функции не пересоздаются, так как используют prev.
  const addTodo = useCallback((text, completed) => {
    const todo = createTodo(text, completed);
    setTodos((prev) => [...prev, todo]);
  }, []);

  const toggleTodo = useCallback((id, completed) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed } : todo)),
    );
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }, []);

  const importTodos = useCallback((incoming) => {
    setTodos((prev) => [...prev, ...onlyNew(prev, incoming)]);
  }, []);

  return { todos, addTodo, toggleTodo, deleteTodo, importTodos };
}
