// Точка входа: собирает конфигурацию, открывает базу и запускает HTTP-сервер.
// Глобальных переменных нет — всё живёт внутри функции main().
const path = require('node:path');
const { createDatabase } = require('./src/db/database');
const { createApp } = require('./src/app');

function main() {
  const config = {
    port: 3001,
    dbFile: path.join(__dirname, 'database.sqlite'),
  };

  const db = createDatabase(config.dbFile);
  const app = createApp({ db });

  const server = app.listen(config.port, () => {
    console.log(`Zen-Money API запущен: http://localhost:${config.port}`);
  });

  // Корректное завершение по Ctrl+C: закрываем сервер и соединение с базой
  const shutdown = () => {
    server.close(() => {
      db.close();
      console.log('Сервер остановлен');
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
