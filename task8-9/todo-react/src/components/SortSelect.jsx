import { memo } from 'react';

/**
 * @param {Object} props
 * @param {{id: string, label: string}[]} props.options список сортировок
 * @param {string} props.value id выбранной сортировки
 * @param {(sortId: string) => void} props.onChange
 */
function SortSelect({ options, value, onChange }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Сортировка">
      {options.map((sort) => (
        <option key={sort.id} value={sort.id}>{sort.label}</option>
      ))}
    </select>
  );
}

export default memo(SortSelect);
