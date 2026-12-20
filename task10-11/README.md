# Лабораторная 10–11. Zen-Money (Express + SQLite + фронтенд)

Full-stack приложение для учёта доходов и расходов: собственный REST API на Express с базой SQLite (`server/`) и клиент на ES-модулях (`client/`). Фильтрация операций выполняется на сервере в SQL.

## Запуск (сначала сервер, потом клиент)

```bash
# терминал 1 — сервер
cd task10-11/server
npm install
npm start            # http://localhost:3001

# терминал 2 — клиент
cd task10-11/client
npm install
npm start            # http://localhost:5500
```

База `server/database.sqlite` создаётся автоматически при первом запуске сервера (таблицы + стартовые категории), поэтому в репозиторий не коммитится.

Подробнее: [server/README.md](server/README.md) (API, лог проверки через curl) и [client/README.md](client/README.md).
