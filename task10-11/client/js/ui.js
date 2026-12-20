// ui.js — ПРЕДСТАВЛЕНИЕ: только работа с DOM (отрисовка и чтение форм).
// Здесь нет запросов к серверу и нет хранения состояния — данные приходят аргументами.

const TYPE_LABELS = { income: 'Доход', expense: 'Расход' };

// Все нужные элементы ищем один раз и возвращаем объектом (вместо глобальных переменных)
export function getElements() {
  const byId = (id) => document.getElementById(id);
  return {
    message: byId('message'),
    themeToggle: byId('theme-toggle'),
    summary: { income: byId('sum-income'), expense: byId('sum-expense'), balance: byId('sum-balance') },
    form: byId('transaction-form'),
    formTitle: byId('form-title'),
    formError: byId('form-error'),
    submitBtn: byId('submit-btn'),
    cancelBtn: byId('cancel-edit-btn'),
    typeSelect: byId('tx-type'),
    categorySelect: byId('tx-category'),
    categoryForm: byId('category-form'),
    categoryError: byId('category-error'),
    filtersForm: byId('filters-form'),
    filterCategory: byId('filter-category'),
    resetFiltersBtn: byId('reset-filters'),
    list: byId('transactions-body'),
    emptyMessage: byId('empty-message'),
  };
}

export function formatMoney(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' BYN';
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

export function todayISO() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); // локальная дата, а не UTC
  return now.toISOString().slice(0, 10);
}

// ---------- сообщения ----------

export function showMessage(elements, text, kind = 'error') {
  elements.message.textContent = text;
  elements.message.className = `message message--${kind}`;
  elements.message.hidden = false;
}

export function hideMessage(elements) {
  elements.message.hidden = true;
}

export function showFieldError(element, text) {
  element.textContent = text;
  element.hidden = !text;
}

// ---------- тема ----------

export function applyTheme(elements, theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  elements.themeToggle.textContent = theme === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема';
}

// ---------- категории ----------

function createOption(value, text) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = text;
  return option;
}

// Выпадающий список категорий в форме: только категории выбранного типа
export function renderCategoryOptions(elements, categories, type, selectedId = '') {
  const options = categories
    .filter((category) => category.type === type)
    .map((category) => createOption(category.id, category.name));
  elements.categorySelect.replaceChildren(createOption('', '— выберите категорию —'), ...options);
  elements.categorySelect.value = String(selectedId);
}

// Список категорий в фильтре: все категории, сгруппированные по типу
export function renderFilterCategories(elements, categories, selectedId = '') {
  const groups = ['income', 'expense'].map((type) => {
    const group = document.createElement('optgroup');
    group.label = TYPE_LABELS[type] + 'ы';
    group.append(...categories.filter((c) => c.type === type).map((c) => createOption(c.id, c.name)));
    return group;
  });
  elements.filterCategory.replaceChildren(createOption('', 'Все категории'), ...groups);
  elements.filterCategory.value = String(selectedId);
}

// ---------- список операций ----------

function createCell(text, className) {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function createActionButton(text, action, id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.className = `btn btn--small btn--${action}`;
  button.dataset.action = action; // по data-атрибутам контроллер понимает, что нажато
  button.dataset.id = id;
  return button;
}

function createTransactionRow(transaction) {
  const row = document.createElement('tr');
  row.className = `row row--${transaction.type}`; // доход — зелёный, расход — красный (см. style.css)
  const sign = transaction.type === 'income' ? '+' : '−';
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(
    createActionButton('Изменить', 'edit', transaction.id),
    createActionButton('Удалить', 'delete', transaction.id)
  );
  const actionsCell = document.createElement('td');
  actionsCell.append(actions);
  row.append(
    createCell(formatDate(transaction.date)),
    createCell(`${TYPE_LABELS[transaction.type]} · ${transaction.category_name}`),
    createCell(transaction.comment || '—', 'comment'),
    createCell(`${sign}${formatMoney(transaction.amount)}`, 'amount'),
    actionsCell
  );
  return row;
}

export function renderTransactions(elements, transactions) {
  elements.list.replaceChildren(...transactions.map(createTransactionRow));
  elements.emptyMessage.hidden = transactions.length > 0;
}

export function renderSummary(elements, summary) {
  elements.summary.income.textContent = formatMoney(summary.income);
  elements.summary.expense.textContent = formatMoney(summary.expense);
  elements.summary.balance.textContent = formatMoney(summary.balance);
  elements.summary.balance.classList.toggle('negative', summary.balance < 0);
}

// ---------- форма операции ----------

export function readTransactionForm(elements) {
  const data = new FormData(elements.form);
  return {
    amount: data.get('amount').trim(),
    type: data.get('type'),
    category_id: data.get('category_id'),
    date: data.get('date'),
    comment: data.get('comment').trim(),
  };
}

export function fillTransactionForm(elements, categories, transaction) {
  const form = elements.form;
  form.elements.amount.value = transaction.amount;
  form.elements.type.value = transaction.type;
  renderCategoryOptions(elements, categories, transaction.type, transaction.category_id);
  form.elements.date.value = transaction.date;
  form.elements.comment.value = transaction.comment || '';
}

export function resetTransactionForm(elements, categories) {
  elements.form.reset();
  elements.form.elements.date.value = todayISO();
  renderCategoryOptions(elements, categories, elements.typeSelect.value);
  showFieldError(elements.formError, '');
}

// Переключение заголовка/кнопок формы между режимами «добавление» и «редактирование»
export function setEditMode(elements, isEditing) {
  elements.formTitle.textContent = isEditing ? 'Редактирование операции' : 'Новая операция';
  elements.submitBtn.textContent = isEditing ? 'Сохранить' : 'Добавить';
  elements.cancelBtn.hidden = !isEditing;
  elements.form.classList.toggle('form--editing', isEditing);
}

export function setFormBusy(form, isBusy) {
  form.querySelectorAll('button, input, select, textarea').forEach((el) => {
    el.disabled = isBusy;
  });
}

// ---------- фильтры ----------

export function readFilters(elements) {
  const data = new FormData(elements.filtersForm);
  return {
    type: data.get('type'),
    category_id: data.get('category_id'),
    from: data.get('from'),
    to: data.get('to'),
  };
}

export function fillFilters(elements, filters) {
  const form = elements.filtersForm;
  form.elements.type.value = filters.type || '';
  form.elements.category_id.value = filters.category_id || '';
  form.elements.from.value = filters.from || '';
  form.elements.to.value = filters.to || '';
}

// ---------- форма категории ----------

export function readCategoryForm(elements) {
  const data = new FormData(elements.categoryForm);
  return { name: data.get('name').trim(), type: data.get('type') };
}
