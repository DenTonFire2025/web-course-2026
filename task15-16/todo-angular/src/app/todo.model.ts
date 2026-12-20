// Модель данных: как выглядит одна задача и какие бывают фильтры.
export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type TodoFilter = 'all' | 'active' | 'completed';

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
}
