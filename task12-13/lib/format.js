// lib/format.js — чистые вспомогательные функции для интерфейса

export const TYPE_LABELS = { income: 'Доход', expense: 'Расход' };

export function formatMoney(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' BYN';
}

export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

export function todayISO() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

// Сводка считается на клиенте по загруженному списку
export function computeSummary(transactions) {
  const sumByType = (type) => transactions.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0);
  const income = sumByType('income');
  const expense = sumByType('expense');
  return { income, expense, balance: income - expense };
}
