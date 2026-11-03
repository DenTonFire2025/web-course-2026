// controller.js — Controller: реагирует на действия пользователя (из View),
// проверяет ввод, вызывает API, обновляет Model и просит View перерисоваться.
import { validateTransactionForm, validateCategoryForm, validateFilters } from './validation.js';

/**
 * @param {{ api: object, model: object, view: object, storage: object }} deps
 */
export function createController({ api, model, view, storage }) {
  function renderFormCategories() {
    view.renderFormCategories(model.getCategoriesByType(view.getFormType()));
  }

  async function loadCategories() {
    try {
      model.setCategories(await api.getCategories());
      renderFormCategories();
      view.renderFilterCategories(model.getGroupedCategories());
    } catch (error) {
      view.showNotice(`Не удалось загрузить категории: ${error.message}`);
    }
  }

  // Фильтры уходят на сервер параметрами запроса — список фильтрует SQL, а не JS
  async function loadTransactions() {
    try {
      model.setTransactions(await api.getTransactions(model.getFilters()));
      view.renderTransactions(model.getTransactions());
      view.renderSummary(model.getSummary());
    } catch (error) {
      view.showNotice(`Не удалось загрузить операции: ${error.message}`);
    }
  }

  function resetTransactionForm() {
    model.stopEditing();
    view.resetTransactionForm();
    renderFormCategories();
  }

  async function handleTransactionSubmit(formData) {
    const { error, value } = validateTransactionForm(formData);
    view.showFormError(error ?? '');
    if (error) return;

    const editingId = model.getEditingId();
    try {
      if (editingId === null) {
        await api.createTransaction(value);
        view.showNotice('Операция добавлена', 'success');
      } else {
        await api.updateTransaction(editingId, value);
        view.showNotice('Операция обновлена', 'success');
      }
      resetTransactionForm();
      await loadTransactions();
    } catch (requestError) {
      view.showFormError(requestError.message);
    }
  }

  function handleEdit(id) {
    const transaction = model.findTransaction(id);
    if (!transaction) return;
    model.startEditing(id);
    view.showFormError('');
    view.fillTransactionForm(transaction, model.getCategoriesByType(transaction.type));
  }

  async function handleDelete(id) {
    const transaction = model.findTransaction(id);
    if (!transaction || !view.confirmDelete(transaction)) return;
    try {
      await api.deleteTransaction(id);
      if (model.getEditingId() === id) resetTransactionForm();
      view.showNotice('Операция удалена', 'success');
      await loadTransactions();
    } catch (error) {
      view.showNotice(error.message);
    }
  }

  async function handleCategorySubmit(formData) {
    const { error, value } = validateCategoryForm(formData);
    view.showCategoryError(error ?? '');
    if (error) return;
    try {
      const created = await api.createCategory(value);
      view.resetCategoryForm();
      await loadCategories();
      view.showNotice(`Категория «${created.name}» создана`, 'success');
    } catch (requestError) {
      view.showCategoryError(requestError.message);
    }
  }

  async function applyFilters(filters) {
    const error = validateFilters(filters);
    view.showFiltersError(error ?? '');
    if (error) return;
    model.setFilters(filters);
    storage.saveFilters(model.getFilters()); // запоминаем последний фильтр
    await loadTransactions();
  }

  async function handleFiltersReset() {
    model.resetFilters();
    view.setFilters(model.getFilters());
    await applyFilters(model.getFilters());
  }

  function handleThemeToggle() {
    model.setTheme(model.getTheme() === 'dark' ? 'light' : 'dark');
    view.applyTheme(model.getTheme());
    storage.saveTheme(model.getTheme());
  }

  function bindEvents() {
    view.bindThemeToggle(handleThemeToggle);
    view.bindTransactionSubmit(handleTransactionSubmit);
    view.bindTypeChange(renderFormCategories);
    view.bindCancelEdit(resetTransactionForm);
    view.bindListActions(handleEdit, handleDelete);
    view.bindCategorySubmit(handleCategorySubmit);
    view.bindFiltersChange(applyFilters);
    view.bindFiltersReset(handleFiltersReset);
  }

  return {
    async init() {
      model.setTheme(storage.loadTheme());
      view.applyTheme(model.getTheme());
      view.resetTransactionForm();
      bindEvents();

      await loadCategories();
      // Последний фильтр из localStorage выставляем после загрузки категорий,
      // чтобы нужная категория уже была в списке. Затем читаем значения обратно
      // из View: несуществующие (например, удалённая категория) отбросятся.
      view.setFilters(storage.loadFilters());
      model.setFilters(view.getFilters());
      await loadTransactions();
    },
  };
}
