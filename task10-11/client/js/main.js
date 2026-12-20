// main.js — КОНТРОЛЛЕР и точка входа.
// Связывает модель (api.js) и представление (ui.js): обрабатывает события,
// хранит состояние приложения и решает, когда что перерисовать.
import * as api from './api.js';
import * as ui from './ui.js';

const SETTINGS_KEY = 'zen-money-settings';
const EMPTY_FILTERS = { type: '', category_id: '', from: '', to: '' };

// ---------- localStorage: только настройки интерфейса (фильтр и тема), не данные ----------

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
    return { theme: saved.theme === 'dark' ? 'dark' : 'light', filters: { ...EMPTY_FILTERS, ...saved.filters } };
  } catch {
    return { theme: 'light', filters: { ...EMPTY_FILTERS } };
  }
}

function saveSettings(state) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ theme: state.theme, filters: state.filters }));
  } catch {
    // localStorage может быть недоступен (приватный режим) — настройки просто не сохранятся
  }
}

// ---------- чистые функции (без DOM и сети) ----------

// Клиентская валидация — только для удобства пользователя, сервер всё равно проверяет сам
function validateTransactionInput(raw) {
  const amount = Number(raw.amount.replace(',', '.'));
  if (raw.amount === '' || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'Введите сумму больше 0' };
  }
  if (!raw.category_id) return { error: 'Выберите категорию' };
  if (!raw.date) return { error: 'Укажите дату' };
  if (raw.comment.length > 200) return { error: 'Комментарий — не длиннее 200 символов' };
  return {
    data: {
      amount: Math.round(amount * 100) / 100,
      category_id: Number(raw.category_id),
      date: raw.date,
      comment: raw.comment,
    },
  };
}

function validateCategoryInput(category) {
  if (category.name === '') return 'Введите название категории';
  if (category.name.length > 50) return 'Название — не длиннее 50 символов';
  return null;
}

function validateFiltersInput(filters) {
  if (filters.from && filters.to && filters.from > filters.to) return 'Дата «с» не может быть позже даты «по»';
  return null;
}

// Сводка считается на фронтенде по загруженному списку
function computeSummary(transactions) {
  const sumByType = (type) =>
    transactions.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0);
  const income = sumByType('income');
  const expense = sumByType('expense');
  return { income, expense, balance: income - expense };
}

// ---------- загрузка данных ----------

async function refreshTransactions(state, elements) {
  try {
    state.transactions = await api.getTransactions(state.filters);
    ui.renderTransactions(elements, state.transactions);
    ui.renderSummary(elements, computeSummary(state.transactions));
  } catch (err) {
    ui.showMessage(elements, err.message);
  }
}

async function refreshCategories(state, elements) {
  state.categories = await api.getCategories();
  ui.renderCategoryOptions(elements, state.categories, elements.typeSelect.value, elements.categorySelect.value);
  ui.renderFilterCategories(elements, state.categories, state.filters.category_id);
}

// ---------- обработчики событий ----------

function stopEditing(state, elements) {
  state.editingId = null;
  ui.setEditMode(elements, false);
  ui.resetTransactionForm(elements, state.categories);
}

async function handleTransactionSubmit(state, elements, event) {
  event.preventDefault();
  ui.hideMessage(elements);
  const { data, error } = validateTransactionInput(ui.readTransactionForm(elements));
  if (error) {
    ui.showFieldError(elements.formError, error);
    return;
  }
  ui.showFieldError(elements.formError, '');
  ui.setFormBusy(elements.form, true);
  try {
    if (state.editingId) {
      await api.updateTransaction(state.editingId, data);
      ui.showMessage(elements, 'Изменения сохранены', 'success');
    } else {
      await api.createTransaction(data);
      ui.showMessage(elements, 'Операция добавлена', 'success');
    }
    ui.setFormBusy(elements.form, false);
    stopEditing(state, elements);
    await refreshTransactions(state, elements);
  } catch (err) {
    ui.setFormBusy(elements.form, false);
    ui.showFieldError(elements.formError, err.message);
  }
}

function startEditing(state, elements, id) {
  const transaction = state.transactions.find((t) => t.id === id);
  if (!transaction) return;
  state.editingId = id;
  ui.fillTransactionForm(elements, state.categories, transaction);
  ui.setEditMode(elements, true);
  ui.showFieldError(elements.formError, '');
  elements.form.scrollIntoView({ behavior: 'smooth' });
}

async function removeTransaction(state, elements, id) {
  if (!window.confirm('Удалить операцию?')) return;
  try {
    await api.deleteTransaction(id);
    if (state.editingId === id) stopEditing(state, elements);
    ui.showMessage(elements, 'Операция удалена', 'success');
    await refreshTransactions(state, elements);
  } catch (err) {
    ui.showMessage(elements, err.message);
  }
}

// Один обработчик на всю таблицу (делегирование событий)
function handleListClick(state, elements, event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === 'edit') startEditing(state, elements, id);
  if (button.dataset.action === 'delete') removeTransaction(state, elements, id);
}

async function handleCategorySubmit(state, elements, event) {
  event.preventDefault();
  const category = ui.readCategoryForm(elements);
  const error = validateCategoryInput(category);
  ui.showFieldError(elements.categoryError, error || '');
  if (error) return;
  try {
    await api.createCategory(category);
    elements.categoryForm.reset();
    await refreshCategories(state, elements);
    ui.showMessage(elements, `Категория «${category.name}» создана`, 'success');
  } catch (err) {
    ui.showFieldError(elements.categoryError, err.message);
  }
}

function handleFiltersChange(state, elements) {
  const filters = ui.readFilters(elements);
  const error = validateFiltersInput(filters);
  if (error) {
    ui.showMessage(elements, error);
    return;
  }
  ui.hideMessage(elements);
  state.filters = filters;
  saveSettings(state);
  refreshTransactions(state, elements); // новый GET-запрос с параметрами фильтра
}

function handleResetFilters(state, elements) {
  ui.fillFilters(elements, EMPTY_FILTERS);
  handleFiltersChange(state, elements);
}

function handleThemeToggle(state, elements) {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  ui.applyTheme(elements, state.theme);
  saveSettings(state);
}

function bindEvents(state, elements) {
  elements.form.addEventListener('submit', (e) => handleTransactionSubmit(state, elements, e));
  elements.typeSelect.addEventListener('change', () =>
    ui.renderCategoryOptions(elements, state.categories, elements.typeSelect.value)
  );
  elements.cancelBtn.addEventListener('click', () => stopEditing(state, elements));
  elements.list.addEventListener('click', (e) => handleListClick(state, elements, e));
  elements.categoryForm.addEventListener('submit', (e) => handleCategorySubmit(state, elements, e));
  elements.filtersForm.addEventListener('change', () => handleFiltersChange(state, elements));
  elements.filtersForm.addEventListener('submit', (e) => e.preventDefault());
  elements.resetFiltersBtn.addEventListener('click', () => handleResetFilters(state, elements));
  elements.themeToggle.addEventListener('click', () => handleThemeToggle(state, elements));
}

// ---------- запуск ----------

async function init() {
  const elements = ui.getElements();
  const settings = loadSettings();
  // Всё состояние приложения — в одном объекте, созданном внутри init (не глобально)
  const state = {
    categories: [],
    transactions: [],
    filters: settings.filters,
    theme: settings.theme,
    editingId: null,
  };

  ui.applyTheme(elements, state.theme);
  bindEvents(state, elements);
  ui.resetTransactionForm(elements, state.categories);

  try {
    await refreshCategories(state, elements);
    ui.fillFilters(elements, state.filters);
    await refreshTransactions(state, elements);
  } catch (err) {
    ui.showMessage(elements, err.message);
  }
}

document.addEventListener('DOMContentLoaded', init);
