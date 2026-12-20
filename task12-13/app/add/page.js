'use client';
// Страница /add — форма добавления операции и создание новой категории.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as api from '@/lib/api';
import TransactionForm from '@/components/TransactionForm';
import CategoryForm from '@/components/CategoryForm';
import Message from '@/components/Message';

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((err) => setMessage({ kind: 'error', text: err.message }));
  }, []);

  // ошибку из api пробрасываем дальше — её покажет сама форма
  const handleCreateTransaction = async (data) => {
    await api.createTransaction(data);
    router.push('/'); // после добавления — на список операций
  };

  const handleCreateCategory = async (category) => {
    const created = await api.createCategory(category);
    setCategories((prev) => [...prev, created]);
    setMessage({ kind: 'success', text: `Категория «${created.name}» создана` });
  };

  return (
    <>
      <Message message={message} />
      <div className="columns">
        <section className="card">
          <h2>Новая операция</h2>
          {/* форму показываем после загрузки категорий: так она создаётся уже в браузере
              и поле «Дата» получает сегодняшнюю дату пользователя, а не дату сборки проекта */}
          {categories.length > 0 ? (
            <TransactionForm categories={categories} submitLabel="Добавить" onSubmit={handleCreateTransaction} />
          ) : (
            <p className="empty">Загрузка категорий…</p>
          )}
        </section>
        <section className="card">
          <h2>Новая категория</h2>
          <CategoryForm onSubmit={handleCreateCategory} />
        </section>
      </div>
    </>
  );
}
