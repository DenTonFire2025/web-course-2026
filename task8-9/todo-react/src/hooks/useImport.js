import { useCallback, useState } from 'react';
import { fetchPlaceholderTodos } from '../api/todoApi.js';

/** Загрузка примеров по клику (не useEffect: это реакция на действие пользователя). */
export function useImport(importTodos) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadExamples = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await importTodos(await fetchPlaceholderTodos());
    } catch {
      setError('Не удалось загрузить задачи с jsonplaceholder');
    } finally {
      setLoading(false);
    }
  }, [importTodos]);

  return { loading, error, loadExamples };
}
