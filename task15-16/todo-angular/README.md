# todo-angular

Todo-list из лабораторной №3 / №8–9, переписанный на Angular (standalone-компонент, сервис с DI).

```bash
npm install
npm start          # = ng serve, http://localhost:4200
npm test           # = ng test, тесты компонента и сервиса (Vitest)
npm run build      # сборка в dist/
```

Нужен Node.js 22.22+ или 24.15+ (требование Angular 22). Устанавливать Angular CLI глобально не обязательно: `npm start` использует локальный CLI из `node_modules`.

## Файлы

| Файл | Что внутри |
|---|---|
| `src/app/todo.model.ts` | интерфейсы `Todo`, `TodoStats`, тип `TodoFilter` |
| `src/app/services/todo.service.ts` | `@Injectable` сервис: хранит задачи (signal), добавление с валидацией, отметка, удаление, фильтр, статистика |
| `src/app/app.ts` | `@Component`: свойства формы (`newText`, `newCompleted`, `error`), методы-обработчики, сервис внедряется через конструктор |
| `src/app/app.html` | шаблон: `[(ngModel)]`, `*ngFor` (фильтры и задачи), `*ngIf` (ошибка, пустой список) |
| `src/app/app.css` | стили компонента |
| `src/app/*.spec.ts` | 5 тестов: компонент и сервис |
