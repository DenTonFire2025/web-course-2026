'use client';
import { useState } from 'react';

/**
 * Форма создания категории.
 * @param {{ onSubmit: (category: { name: string, type: string }) => Promise<void> }} props
 */
export default function CategoryForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed === '') {
      setError('Введите название категории');
      return;
    }
    try {
      await onSubmit({ name: trimmed, type });
      setName('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label>
        Название
        <input type="text" maxLength={50} placeholder="например, Кафе" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Тип
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="btn">
        Создать категорию
      </button>
    </form>
  );
}
