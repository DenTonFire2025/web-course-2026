/**
 * Фильтры списка операций. Сам компонент ничего не фильтрует — он только сообщает
 * родителю новые значения, а родитель делает GET-запрос с параметрами.
 * @param {{
 *   filters: { type: string, category_id: string, from: string, to: string },
 *   categories: Array<{ id: number, name: string, type: string }>,
 *   onChange: (filters: object) => void,
 *   onReset: () => void
 * }} props
 */
export default function Filters({ filters, categories, onChange, onReset }) {
  const handleChange = (event) => {
    onChange({ ...filters, [event.target.name]: event.target.value });
  };

  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <label>
        Тип
        <select name="type" value={filters.type} onChange={handleChange}>
          <option value="">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </label>
      <label>
        Категория
        <select name="category_id" value={filters.category_id} onChange={handleChange}>
          <option value="">Все категории</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        С
        <input type="date" name="from" value={filters.from} onChange={handleChange} />
      </label>
      <label>
        По
        <input type="date" name="to" value={filters.to} onChange={handleChange} />
      </label>
      <button type="button" className="btn btn--ghost" onClick={onReset}>
        Сбросить
      </button>
    </form>
  );
}
