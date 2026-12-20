import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './services/todo.service';
import { Todo, TodoFilter } from './todo.model';

// Компонент = класс (данные и методы) + шаблон app.html + стили app.css.
@Component({
  selector: 'app-root',
  // NgFor и NgIf — директивы *ngFor и *ngIf; FormsModule — нужен для [(ngModel)]
  imports: [NgFor, NgIf, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // Свойства компонента — к ним привязаны поля формы через [(ngModel)]
  newText = '';
  newCompleted = false;
  error = '';

  readonly filters: { value: TodoFilter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Завершённые' },
  ];

  // Dependency Injection: Angular сам создаёт TodoService и передаёт его в конструктор.
  // Компонент не хранит задачи сам — он только показывает данные сервиса и вызывает его методы.
  constructor(protected readonly todoService: TodoService) {}

  addTodo(): void {
    const error = this.todoService.add(this.newText, this.newCompleted);
    this.error = error ?? '';
    if (!error) {
      this.newText = ''; // двустороннее связывание: поле ввода очистится само
      this.newCompleted = false;
    }
  }

  toggle(todo: Todo): void {
    this.todoService.toggle(todo.id);
  }

  remove(todo: Todo): void {
    this.todoService.remove(todo.id);
  }

  setFilter(filter: TodoFilter): void {
    this.todoService.setFilter(filter);
  }

  // trackBy для *ngFor: по id Angular понимает, какой элемент списка изменился (аналог key в React)
  trackById(index: number, todo: Todo): number {
    return todo.id;
  }
}
