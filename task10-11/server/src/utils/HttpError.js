// Ошибка с HTTP-статусом: контроллеры бросают её, а errorHandler превращает в ответ
class HttpError extends Error {
  /**
   * @param {number} status HTTP-статус ответа (400, 404, 409 ...)
   * @param {string} message текст, который увидит клиент в поле "error"
   */
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

module.exports = { HttpError };
