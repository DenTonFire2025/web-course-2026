'use client';
// Динамический роут /transaction/[id]: папка [id] — параметр в URL.
// id берётся из URL через useParams, затем данные запрашиваются через GET /api/transactions/:id.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import * as api from '@/lib/api';
import { formatDate, formatMoney, TYPE_LABELS } from '@/lib/format';
import TransactionForm from '@/components/TransactionForm';
import Message from '@/components/Message';

export default function TransactionPage() {
  const { id } = useParams();
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | not-found | error
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [loadedTransaction, loadedCategories] = await Promise.all([api.getTransaction(id), api.getCategories()]);
        if (ignore) return;
        setTransaction(loadedTransaction);
        setCategories(loadedCategories);
        setStatus('ready');
      } catch (err) {
        if (ignore) return;
        setStatus(err.status === 404 || err.status === 400 ? 'not-found' : 'error');
        setMessage({ kind: 'error', text: err.message });
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleUpdate = async (data) => {
    const updated = await api.updateTransaction(id, data);
    setTransaction(updated);
    setIsEditing(false);
    setMessage({ kind: 'success', text: 'Изменения сохранены' });
  };

  const handleDelete = async () => {
    if (!window.confirm('Удалить операцию?')) return;
    try {
      await api.deleteTransaction(id);
      router.push('/');
    } catch (err) {
      setMessage({ kind: 'error', text: err.message });
    }
  };

  if (status === 'loading') return <p className="empty">Загрузка…</p>;

  if (status !== 'ready') {
    return (
      <section className="card">
        <h2>{status === 'not-found' ? 'Операция не найдена' : 'Ошибка загрузки'}</h2>
        <Message message={message} />
        <Link href="/" className="btn btn--ghost">
          ← К списку операций
        </Link>
      </section>
    );
  }

  return (
    <>
      <Message message={message} />
      <section className={`card details details--${transaction.type}`}>
        <Link href="/" className="back-link">
          ← К списку операций
        </Link>
        <h2>Операция №{transaction.id}</h2>

        {isEditing ? (
          <TransactionForm
            categories={categories}
            initialTransaction={transaction}
            submitLabel="Сохранить"
            onSubmit={handleUpdate}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <>
            <dl className="details__list">
              <dt>Сумма</dt>
              <dd className="amount">
                {transaction.type === 'income' ? '+' : '−'}
                {formatMoney(transaction.amount)}
              </dd>
              <dt>Тип</dt>
              <dd>{TYPE_LABELS[transaction.type]}</dd>
              <dt>Категория</dt>
              <dd>{transaction.category_name}</dd>
              <dt>Дата</dt>
              <dd>{formatDate(transaction.date)}</dd>
              <dt>Комментарий</dt>
              <dd>{transaction.comment || '—'}</dd>
            </dl>
            <div className="form__buttons">
              <button type="button" className="btn" onClick={() => setIsEditing(true)}>
                Редактировать
              </button>
              <button type="button" className="btn btn--delete" onClick={handleDelete}>
                Удалить
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}
