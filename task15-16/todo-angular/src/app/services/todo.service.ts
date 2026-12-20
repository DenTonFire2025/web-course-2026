import { Injectable, computed, signal } from '@angular/core';
import { Todo, TodoFilter, TodoStats } from '../todo.model';

// Сервис хранит задачи и всю логику работы с ними.
// @Injectable({ providedIn: 'root' }) — Angular сам создаст ОДИН экземпляр сервиса на всё приложение
// и передаст его (внедрит) в каждый компонент, который попросит его в конструкторе (Dependency Injection).
@Injectable({ providedIn: 'root' })
export class TodoService {
  // Аналог useState в React: signal хранит значение и сообщает Angular, когда его нужно перерисовать.
  private readonly todos = signal<Todo[]>([]);
  private readonly filter = signal<TodoFilter>('all');
  private nextId = 1;

  // Словарь фильтров: новый фильтр добавляется одной строкой
  private readonly filterRules: Record<TodoFilter, (todo: Todo) => boolean> = {
    all: () => true,
    active: (todo) => !todo.completed,
    completed: (todo) => todo.completed,
  };

  readonly currentFilter = this.filter.asReadonly();

  // computed — пересчитывается автоматически, когда меняются todos или filter (аналог useMemo)
  readonly visibleTodos = computed(() => this.todos().filter(this.filterRules[this.filter()]));

  readonly stats = computed<TodoStats>(() => {
    const all = this.todos();
    const completed = all.filter((todo) => todo.completed).length;
    return { total: all.length, active: all.length - completed, completed };
  });

  // Возвращает текст ошибки или null, если задача добавлена
  add(text: string, completed = false): string | null {
    const trimmed = text.trim();
    if (trimmed === '') return 'Введите текст задачи';
    if (trimmed.length > 100) return 'Задача не длиннее 100 символов';
    const isDuplicate = this.todos().some((todo) => todo.text.toLowerCase() === trimmed.toLowerCase());
    if (isDuplicate) return 'Такая задача уже есть';

    const todo: Todo = { id: this.nextId++, text: trimmed, completed, createdAt: Date.now() };
    // данные не мутируем — создаём новый массив (как setTodos(prev => [...prev, todo]) в React)
    this.todos.update((list) => [...list, todo]);
    return null;
  }

  toggle(id: number): void {
    this.todos.update((list) => list.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  }

  remove(id: number): void {
    this.todos.update((list) => list.filter((todo) => todo.id !== id));
  }

  setFilter(filter: TodoFilter): void {
    this.filter.set(filter);
  }
}
