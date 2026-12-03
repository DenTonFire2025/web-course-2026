import { memo } from 'react';

/**
 * @param {Object} props
 * @param {'local' | 'server'} props.value где хранятся задачи
 * @param {(source: string) => void} props.onChange
 */
function SourceSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label="Хранилище">
      <option value="local">Хранить в браузере</option>
      <option value="server">Хранить в json-server</option>
    </select>
  );
}

export default memo(SourceSelect);
