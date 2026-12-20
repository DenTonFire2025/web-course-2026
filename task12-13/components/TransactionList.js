import Link from 'next/link';
import { formatDate, formatMoney, TYPE_LABELS } from '@/lib/format';

/**
 * Таблица операций: доходы — зелёным, расходы — красным.
 * @param {{
 *   transactions: Array<{ id: number, amount: number, type: string, date: string, comment: string|null, category_name: string }>,
 *   onDelete: (id: number) => void
 * }} props
 */
export default function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return <p className="empty">Операций нет — добавьте первую или измените фильтр.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Категория</th>
            <th>Комментарий</th>
            <th>Сумма</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className={`row row--${t.type}`}>
              <td>{formatDate(t.date)}</td>
              <td>
                {TYPE_LABELS[t.type]} · {t.category_name}
              </td>
              <td className="comment">{t.comment || '—'}</td>
              <td className="amount">
                {t.type === 'income' ? '+' : '−'}
                {formatMoney(t.amount)}
              </td>
              <td>
                <div className="actions">
                  {/* динамический роут /transaction/[id] */}
                  <Link href={`/transaction/${t.id}`} className="btn btn--small">
                    Подробнее
                  </Link>
                  <button type="button" className="btn btn--small btn--delete" onClick={() => onDelete(t.id)}>
                    Удалить
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
