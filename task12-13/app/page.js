'use client';
// Главная страница: сводка, фильтры и список операций.
// Клиентский компонент — использует useState/useEffect и обработчики событий.
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import Summary from '@/components/Summary';
import Filters from '@/components/Filters';
import TransactionList from '@/components/TransactionList';
import Message from '@/components/Message';

const EMPTY_FILTERS = { type: '', category_id: '', from: '', to: '' };

export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // увеличиваем, чтобы перезагрузить список

  // категории для фильтра — один раз при открытии страницы
  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((err) => setMessage({ kind: 'error', text: err.message }));
  }, []);

  // список операций — при открытии и при каждом изменении фильтров (новый GET-запрос с параметрами)
  useEffect(() => {
    let ignore = false; // защита от «устаревшего» ответа, если фильтр успели поменять ещё раз
    async function load() {
      if (filters.from && filters.to && filters.from > filters.to) {
        setMessage({ kind: 'error', text: 'Дата «с» не может быть позже даты «по»' });
        return;
      }
      setIsLoading(true);
      try {
        const data = await api.getTransactions(filters);
        if (!ignore) setTransactions(data);
      } catch (err) {
        if (!ignore) setMessage({ kind: 'error', text: err.message });
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [filters, reloadKey]);

  const handleFiltersChange = (nextFilters) => {
    setMessage(null);
    setFilters(nextFilters);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить операцию?')) return;
    try {
      await api.deleteTransaction(id);
      setMessage({ kind: 'success', text: 'Операция удалена' });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setMessage({ kind: 'error', text: err.message });
    }
  };

  return (
    <>
      <Message message={message} />
      <Summary transactions={transactions} />
      <section className="card">
        <h2>Операции</h2>
        <Filters
          filters={filters}
          categories={categories}
          onChange={handleFiltersChange}
          onReset={() => handleFiltersChange(EMPTY_FILTERS)}
        />
        {isLoading ? <p className="empty">Загрузка…</p> : <TransactionList transactions={transactions} onDelete={handleDelete} />}
      </section>
    </>
  );
}
