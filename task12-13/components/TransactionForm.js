'use client';
import { useState } from 'react';
import { todayISO } from '@/lib/format';

const EMPTY_FORM = { amount: '', type: 'expense', category_id: '', date: '', comment: '' };

// Клиентская валидация — только для удобства; сервер (route handler) проверяет всё сам
function validate(values) {
  const amount = Number(String(values.amount).replace(',', '.'));
  if (values.amount === '' || !Number.isFinite(amount) || amount <= 0) return { error: 'Введите сумму больше 0' };
  if (!values.category_id) return { error: 'Выберите категорию' };
  if (!values.date) return { error: 'Укажите дату' };
  if (values.comment.length > 200) return { error: 'Комментарий — не длиннее 200 символов' };
  return {
    data: {
      amount: Math.round(amount * 100) / 100,
      category_id: Number(values.category_id),
      date: values.date,
      comment: values.comment.trim(),
    },
  };
}

function toFormValues(transaction) {
  if (!transaction) return { ...EMPTY_FORM, date: todayISO() };
  return {
    amount: String(transaction.amount),
    type: transaction.type,
    category_id: String(transaction.category_id),
    date: transaction.date,
    comment: transaction.comment || '',
  };
}

/**
 * Форма операции — используется и для создания, и для редактирования.
 * @param {{
 *   categories: Array<{ id: number, name: string, type: string }>,
 *   initialTransaction?: object,          // если передан — форма редактирования
 *   submitLabel: string,
 *   onSubmit: (data: object) => Promise<void>,
 *   onCancel?: () => void
 * }} props
 */
export default function TransactionForm({ categories, initialTransaction, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toFormValues(initialTransaction));
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const categoriesOfType = categories.filter((c) => c.type === values.type);

  const handleChange = (event) => {
    const { name, value } = event.target;
    // при смене типа сбрасываем категорию: у дохода и расхода разные категории
    setValues((prev) => ({ ...prev, [name]: value, ...(name === 'type' ? { category_id: '' } : {}) }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = validate(values);
    if (result.error) {
      setError(result.error);
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await onSubmit(result.data);
      if (!initialTransaction) setValues({ ...EMPTY_FORM, date: todayISO() }); // после создания очищаем форму
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label>
        Сумма
        <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" value={values.amount} onChange={handleChange} />
      </label>
      <label>
        Тип
        <select name="type" value={values.type} onChange={handleChange}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>
      <label>
        Категория
        <select name="category_id" value={values.category_id} onChange={handleChange}>
          <option value="">— выберите категорию —</option>
          {categoriesOfType.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Дата
        <input type="date" name="date" value={values.date} onChange={handleChange} />
      </label>
      <label>
        Комментарий
        <input type="text" name="comment" maxLength={200} placeholder="необязательно" value={values.comment} onChange={handleChange} />
      </label>
      {error && <p className="field-error">{error}</p>}
      <div className="form__buttons">
        <button type="submit" className="btn" disabled={isSaving}>
          {isSaving ? 'Сохранение…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
