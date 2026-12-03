import { memo } from 'react';

/**
 * @param {Object} props
 * @param {number} props.total
 * @param {number} props.active
 * @param {number} props.completed
 */
function Stats({ total, active, completed }) {
  return (
    <p className="stats">
      Всего: {total}, Осталось: {active}, Выполнено: {completed}
    </p>
  );
}

export default memo(Stats);
