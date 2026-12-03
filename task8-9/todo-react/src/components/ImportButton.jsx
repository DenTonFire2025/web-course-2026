import { memo } from 'react';

/**
 * Только вид: загрузкой управляет контроллер (hooks/useImport.js).
 *
 * @param {Object} props
 * @param {boolean} props.loading
 * @param {string} props.error
 * @param {() => void} props.onImport
 */
function ImportButton({ loading, error, onImport }) {
  return (
    <>
      <button type="button" onClick={onImport} disabled={loading}>
        {loading ? 'Загрузка…' : 'Загрузить примеры'}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

export default memo(ImportButton);
