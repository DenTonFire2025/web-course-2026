import { useCallback, useEffect, useState } from 'react';
import {
  createOnServer,
  deleteOnServer,
  fetchTodos,
  updateOnServer,
} from '../api/todoApi.js';
import { createTodo, onlyNew, reuseUnchanged } from '../model/todoModel.js';
import { getFilter } from '../model/filters.js';
import { getSort } from '../model/sorts.js';

const SERVER_ERROR = 'Нет связи с json-server. Запустите в терминале: npm run server';

/** Задачи в db.json: фильтрует и сортирует сервер. */
export function useServerTodos(enabled, filterId, sortId) {
  const [todos, setTodos] = useState([]); // то, что показываем в списке
  const [allTodos, setAllTodos] = useState([]); // нужно для счётчиков
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // увеличение = перечитать данные

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();

    async function load() {
      try {
        const params = { ...getFilter(filterId).serverParams, ...getSort(sortId).serverParams };
        const [visible, all] = await Promise.all([
          fetchTodos(params, controller.signal),
          fetchTodos({}, controller.signal),
        ]);
        setTodos((prev) => reuseUnchanged(prev, visible));
        setAllTodos(all);
        setError('');
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(SERVER_ERROR);
      }
    }

    load();
    // Отменяем устаревший запрос, если фильтр сменили до получения ответа.
    return () => controller.abort();
  }, [enabled, filterId, sortId, version]);

  const changeAndReload = useCallback(async (change) => {
    try {
      await change();
      setError('');
      setVersion((prev) => prev + 1);
    } catch {
      setError(SERVER_ERROR);
    }
  }, []);

  const addTodo = useCallback(
    (text, completed) => changeAndReload(() => createOnServer(createTodo(text, completed))),
    [changeAndReload],
  );

  const toggleTodo = useCallback(
    (id, completed) => changeAndReload(() => updateOnServer(id, { completed })),
    [changeAndReload],
  );

  const deleteTodo = useCallback(
    (id) => changeAndReload(() => deleteOnServer(id)),
    [changeAndReload],
  );

  const importTodos = useCallback(
    (incoming) =>
      changeAndReload(async () => {
        const existing = await fetchTodos({});
        await Promise.all(onlyNew(existing, incoming).map(createOnServer));
      }),
    [changeAndReload],
  );

  return { todos, allTodos, error, addTodo, toggleTodo, deleteTodo, importTodos };
}
