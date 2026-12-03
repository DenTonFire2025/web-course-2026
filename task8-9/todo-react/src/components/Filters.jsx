import { memo } from 'react';

/**
 * @param {Object} props
 * @param {{id: string, label: string}[]} props.options список фильтров
 * @param {string} props.value id выбранного фильтра
 * @param {(filterId: string) => void} props.onChange
 */
function Filters({ options, value, onChange }) {
  return (
    <div className="filters">
      {options.map((filter) => (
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
