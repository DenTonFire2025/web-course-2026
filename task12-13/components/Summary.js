import { computeSummary, formatMoney } from '@/lib/format';

/**
 * Сводка «Доходы / Расходы / Баланс» по переданному списку операций.
 * @param {{ transactions: Array<{ amount: number, type: string }> }} props
 */
export default function Summary({ transactions }) {
  const { income, expense, balance } = computeSummary(transactions);
  return (
    <section className="summary" aria-label="Итоговая сводка">
      <article className="summary__card summary__card--income">
        <h2>Доходы</h2>
        <p>{formatMoney(income)}</p>
      </article>
      <article className="summary__card summary__card--expense">
        <h2>Расходы</h2>
        <p>{formatMoney(expense)}</p>
      </article>
      <article className="summary__card summary__card--balance">
        <h2>Баланс</h2>
        <p className={balance < 0 ? 'negative' : ''}>{formatMoney(balance)}</p>
      </article>
    </section>
  );
}
