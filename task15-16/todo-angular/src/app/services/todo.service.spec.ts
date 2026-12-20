import { TestBed } from '@angular/core/testing';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    service = TestBed.inject(TodoService);
  });

  it('добавляет задачу и считает статистику', () => {
    expect(service.add('Сделать лабу')).toBeNull();
    expect(service.add('Сдать зачёт', true)).toBeNull();
    expect(service.stats()).toEqual({ total: 2, active: 1, completed: 1 });
  });

  it('не добавляет пустую задачу и дубликат', () => {
    expect(service.add('   ')).toBe('Введите текст задачи');
    service.add('Лаба');
    expect(service.add('лаба')).toBe('Такая задача уже есть');
    expect(service.stats().total).toBe(1);
  });

  it('переключает, фильтрует и удаляет задачи', () => {
    service.add('A');
    service.add('B');
    const [a] = service.visibleTodos();
    service.toggle(a.id);
    service.setFilter('completed');
    expect(service.visibleTodos().map((t) => t.text)).toEqual(['A']);
    service.setFilter('active');
    expect(service.visibleTodos().map((t) => t.text)).toEqual(['B']);
    service.remove(a.id);
    service.setFilter('all');
    expect(service.visibleTodos().map((t) => t.text)).toEqual(['B']);
  });
});
