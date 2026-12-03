import { memo } from 'react';
import { SORTS } from '../model/sorts.js';

/**
 * @param {Object} props
 * @param {string} props.value id выбранной сортировки
 * @param {(sortId: string) => void} props.onChange
 */
function SortSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Сортировка">
      {SORTS.map((sort) => (
        <option key={sort.id} value={sort.id}>{sort.label}</option>
      ))}
    </select>
  );
}

export default memo(SortSelect);
