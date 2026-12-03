import { useMemo, useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import SortSelect from './components/SortSelect.jsx';
import SourceSelect from './components/SourceSelect.jsx';
import ImportButton from './components/ImportButton.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { useLocalTodos } from './hooks/useLocalTodos.js';
import { useServerTodos } from './hooks/useServerTodos.js';
import { useImport } from './hooks/useImport.js';
import { getStats, validateText } from './model/todoModel.js';
import { FILTERS, applyFilter } from './model/filters.js';
import { SORTS, sortTodos } from './model/sorts.js';
import './App.css';

export default function App() {
  const [source, setSource] = useState('local');
  const [filterId, setFilterId] = useState('all');
  const [sortId, setSortId] = useState('date-desc');
  const isServer = source === 'server';

  const local = useLocalTodos();
  const server = useServerTodos(isServer, filterId, sortId);
  const { addTodo, toggleTodo, deleteTodo, importTodos } = isServer ? server : local;
  const { loading, error: importError, loadExamples } = useImport(importTodos);

  // Пересчитывается только при изменении задач, фильтра или сортировки.
  const localVisible = useMemo(
    () => sortTodos(applyFilter(local.todos, filterId), sortId),
    [local.todos, filterId, sortId],
  );
  const visibleTodos = isServer ? server.todos : localVisible;

  const allTodos = isServer ? server.allTodos : local.todos;
  const { total, active, completed } = useMemo(() => getStats(allTodos), [allTodos]);

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} validate={validateText} />
      <Filters options={FILTERS} value={filterId} onChange={setFilterId} />
      <div className="toolbar">
        <SortSelect options={SORTS} value={sortId} onChange={setSortId} />
        <SourceSelect value={source} onChange={setSource} />
        <ImportButton loading={loading} error={importError} onImport={loadExamples} />
      </div>
      {isServer && server.error && <p className="error" role="alert">{server.error}</p>}
      <Stats total={total} active={active} completed={completed} />
      <TodoList todos={visibleTodos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </main>
  );
}
