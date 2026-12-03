import { memo } from 'react';
import { FILTERS } from '../model/filters.js';

/**
 * @param {Object} props
 * @param {string} props.value id выбранного фильтра
 * @param {(filterId: string) => void} props.onChange
 */
function Filters({ value, onChange }) {
  return (
    <div className="filters">
      {FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          className={filter.id === value ? 'selected' : ''}
          onClick={() => onChange(filter.id)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export default memo(Filters);
