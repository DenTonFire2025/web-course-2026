import { memo, useState } from 'react';
import { fetchPlaceholderTodos } from '../api/todoApi.js';

/**
 * Загрузка примеров по клику. Это реакция на действие пользователя,
 * поэтому здесь обработчик, а не useEffect.
 *
 * @param {Object} props
 * @param {(todos: Object[]) => void} props.onImport
 */
function ImportButton({ onImport }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleClick() {
    setLoading(true);
    setError('');
    try {
      await onImport(await fetchPlaceholderTodos());
    } catch {
      setError('Не удалось загрузить задачи с jsonplaceholder');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={loading}>
        {loading ? 'Загрузка…' : 'Загрузить примеры'}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

export default memo(ImportButton);
