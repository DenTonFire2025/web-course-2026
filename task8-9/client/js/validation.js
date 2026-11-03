// validation.js — клиентская валидация форм (для удобства пользователя:
// не ждать ответа сервера на явно пустое поле). Серверную проверку она НЕ заменяет.
// Каждая функция возвращает { error, value }: error — текст ошибки или null,
// value — данные, готовые к отправке на сервер.

export function validateTransactionForm(data) {
  if (data.amount === '') {
    return { error: 'Введите сумму', value: null };
  }
  const amount = Number(data.amount.replace(',', '.'));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Сумма должна быть числом больше 0', value: null };
  }
  if (data.category_id === '') {
    return { error: 'Выберите категорию (если список пуст — создайте категорию)', value: null };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    return { error: 'Укажите дату', value: null };
  }
  if (data.comment.length > 255) {
    return { error: 'Комментарий длиннее 255 символов', value: null };
  }

  return {
    error: null,
    value: {
      amount: Math.round(amount * 100) / 100,
      category_id: Number(data.category_id),
      date: data.date,
      comment: data.comment === '' ? null : data.comment,
    },
  };
}

export function validateCategoryForm(data) {
  if (data.name === '') {
    return { error: 'Введите название категории', value: null };
  }
  if (data.name.length > 50) {
    return { error: 'Название длиннее 50 символов', value: null };
  }
  if (!['income', 'expense'].includes(data.type)) {
    return { error: 'Выберите тип категории', value: null };
  }
  return { error: null, value: { name: data.name, type: data.type } };
}

/** Возвращает текст ошибки или null */
export function validateFilters(filters) {
  if (filters.from && filters.to && filters.from > filters.to) {
    return 'Дата «с» не может быть позже даты «по»';
  }
  return null;
}
