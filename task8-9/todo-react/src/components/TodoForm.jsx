import { memo, useState } from 'react';

/**
 * Форма добавления задачи. Текст, тип и ошибка нужны только здесь,
 * поэтому это локальное состояние.
 *
 * @param {Object} props
 * @param {(text: string, completed: boolean) => void} props.onAdd
 * @param {(text: string) => string} props.validate возвращает текст ошибки или ''
 */
function TodoForm({ onAdd, validate }) {
  const [text, setText] = useState('');
  const [type, setType] = useState('active');
  const [error, setError] = useState('');

  // Отправка формы срабатывает и по кнопке, и по Enter в поле ввода.
  function handleSubmit(event) {
    event.preventDefault();
    const message = validate(text);
    setError(message);
    if (message) return;

    onAdd(text, type === 'completed');
    setText('');
  }

  function handleTextChange(event) {
    setText(event.target.value);
    setError('');
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={handleTextChange}
        placeholder="Что нужно сделать?"
        aria-label="Текст задачи"
      />
      <select value={type} onChange={(event) => setType(event.target.value)} aria-label="Тип задачи">
        <option value="active">Невыполненная</option>
        <option value="completed">Выполненная</option>
      </select>
      <button type="submit">Добавить</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}

export default memo(TodoForm);
