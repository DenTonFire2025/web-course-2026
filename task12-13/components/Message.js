/**
 * Сообщение об ошибке или успехе.
 * @param {{ message: { text: string, kind: 'error' | 'success' } | null }} props
 */
export default function Message({ message }) {
  if (!message) return null;
  return (
    <p className={`message message--${message.kind}`} role="status">
      {message.text}
    </p>
  );
}
