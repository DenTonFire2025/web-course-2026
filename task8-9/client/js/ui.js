// ui.js — View: работа с DOM. Находит элементы, отрисовывает данные,
// считывает введённые значения и сообщает контроллеру о действиях пользователя.
// Запросов к серверу и хранения данных здесь нет.

function formatMoney(value) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'BYN' }).format(value);
}

/** 2026-10-20 → 20.10.2026 */
function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

/** Сегодняшняя дата в формате ГГГГ-ММ-ДД по местному времени */
function getTodayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Создаёт элемент; текст вставляется через textContent — это защита от XSS */
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createOption(value, text) {
  const option = createElement('option', '', text);
  option.value = String(value);
  return option;
}

/** Выставляет значение в <select>; если такого варианта нет — выбирает первый */
function selectValue(select, value) {
  select.value = String(value);
  // если варианта с таким value нет, браузер оставляет select вообще без выбора (-1)
  if (select.selectedIndex === -1) select.selectedIndex = 0;
}

export function createView(root) {
  const el = {
    html: root.documentElement,
    themeToggle: root.getElementById('theme-toggle'),
    notice: root.getElementById('notice'),
    form: root.getElementById('transaction-form'),
    formTitle: root.getElementById('form-title'),
    formError: root.getElementById('transaction-error'),
    submitButton: root.getElementById('transaction-submit'),
    cancelEdit: root.getElementById('cancel-edit'),
    categoryForm: root.getElementById('category-form'),
    categoryError: root.getElementById('category-error'),
    filtersForm: root.getElementById('filters-form'),
    filtersError: root.getElementById('filters-error'),
    filtersReset: root.getElementById('filters-reset'),
    list: root.getElementById('transactions-list'),
    empty: root.getElementById('transactions-empty'),
    income: root.getElementById('summary-income'),
    expense: root.getElementById('summary-expense'),
    balance: root.getElementById('summary-balance'),
  };
  const fields = el.form.elements;
  const filterFields = el.filtersForm.elements;
  const timers = { notice: null }; // таймер скрытия уведомления — внутри View, не глобально

  function showError(target, message) {
    target.textContent = message;
    target.hidden = !message;
  }

  function createTransactionItem(transaction) {
    const item = createElement('li', `transaction transaction--${transaction.type}`);

    const info = createElement('div', 'transaction__info');
    info.append(
      createElement('strong', '', transaction.category_name),
      createElement('p', 'transaction__meta', formatDate(transaction.date)),
    );
    if (transaction.comment) {
      info.append(createElement('p', 'transaction__comment', transaction.comment));
    }

    const sign = transaction.type === 'income' ? '+' : '−';
    const amount = createElement('span', 'transaction__amount', `${sign}${formatMoney(transaction.amount)}`);

    const actions = createElement('div', 'transaction__actions');
    const editButton = createElement('button', 'button button--ghost button--small', 'Изменить');
    const deleteButton = createElement('button', 'button button--ghost button--small button--danger', 'Удалить');
    [[editButton, 'edit'], [deleteButton, 'delete']].forEach(([button, action]) => {
      button.type = 'button';
      button.dataset.action = action;
      button.dataset.id = String(transaction.id);
    });
    actions.append(editButton, deleteButton);

    item.append(info, amount, actions);
    return item;
  }

  function renderFormCategories(categories) {
    const select = fields.category_id;
    const current = select.value;
    if (categories.length === 0) {
      select.replaceChildren(createOption('', 'Нет категорий этого типа'));
      return;
    }
    select.replaceChildren(...categories.map((category) => createOption(category.id, category.name)));
    selectValue(select, current);
  }

  function getFilters() {
    return {
      category_id: filterFields.category_id.value,
      type: filterFields.type.value,
      from: filterFields.from.value,
      to: filterFields.to.value,
    };
  }

  function getTransactionFormData() {
    return {
      amount: fields.amount.value.trim(),
      type: fields.type.value,
      category_id: fields.category_id.value,
      date: fields.date.value,
      comment: fields.comment.value.trim(),
    };
  }

  return {
    applyTheme(theme) {
      el.html.dataset.theme = theme;
      el.themeToggle.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    },

    showNotice(message, kind = 'error') {
      clearTimeout(timers.notice);
      el.notice.textContent = message;
      el.notice.className = `notice notice--${kind}`;
      el.notice.hidden = false;
      timers.notice = setTimeout(() => { el.notice.hidden = true; }, kind === 'error' ? 6000 : 3000);
    },

    renderFormCategories,

    /** Список категорий в фильтре: «Все» + группы доходов и расходов */
    renderFilterCategories(grouped) {
      const select = filterFields.category_id;
      const current = select.value;
      const options = [createOption('', 'Все категории')];
      [['Доходы', grouped.income], ['Расходы', grouped.expense]].forEach(([label, categories]) => {
        if (categories.length === 0) return;
        const group = createElement('optgroup');
        group.label = label;
        group.append(...categories.map((category) => createOption(category.id, category.name)));
        options.push(group);
      });
      select.replaceChildren(...options);
      selectValue(select, current);
    },

    renderTransactions(transactions) {
      el.list.replaceChildren(...transactions.map(createTransactionItem));
      el.empty.hidden = transactions.length > 0;
    },

    renderSummary(summary) {
      el.income.textContent = formatMoney(summary.income);
      el.expense.textContent = formatMoney(summary.expense);
      el.balance.textContent = formatMoney(summary.balance);
    },

    getFormType() {
      return fields.type.value;
    },

    fillTransactionForm(transaction, categoriesOfType) {
      fields.amount.value = String(transaction.amount);
      fields.type.value = transaction.type;
      renderFormCategories(categoriesOfType);
      selectValue(fields.category_id, transaction.category_id);
      fields.date.value = transaction.date;
      fields.comment.value = transaction.comment ?? '';
      el.formTitle.textContent = 'Редактирование операции';
      el.submitButton.textContent = 'Сохранить';
      el.cancelEdit.hidden = false;
      el.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      fields.amount.focus();
    },

    resetTransactionForm() {
      el.form.reset();
      fields.date.value = getTodayIso();
      el.formTitle.textContent = 'Новая операция';
      el.submitButton.textContent = 'Добавить';
      el.cancelEdit.hidden = true;
      showError(el.formError, '');
    },

    showFormError(message) {
      showError(el.formError, message);
    },

    resetCategoryForm() {
      el.categoryForm.reset();
      showError(el.categoryError, '');
    },

    showCategoryError(message) {
      showError(el.categoryError, message);
    },

    getFilters,

    setFilters(filters) {
      selectValue(filterFields.category_id, filters.category_id ?? '');
      selectValue(filterFields.type, filters.type ?? '');
      filterFields.from.value = filters.from ?? '';
      filterFields.to.value = filters.to ?? '';
    },

    showFiltersError(message) {
      showError(el.filtersError, message);
    },

    confirmDelete(transaction) {
      return window.confirm(`Удалить операцию «${transaction.category_name}» на ${formatMoney(transaction.amount)}?`);
    },

    // ===== Подписка на действия пользователя: View только сообщает, Controller решает =====
    bindThemeToggle(handler) {
      el.themeToggle.addEventListener('click', handler);
    },

    bindTransactionSubmit(handler) {
      el.form.addEventListener('submit', (event) => {
        event.preventDefault();
        handler(getTransactionFormData());
      });
    },

    bindTypeChange(handler) {
      fields.type.addEventListener('change', () => handler(fields.type.value));
    },

    bindCancelEdit(handler) {
      el.cancelEdit.addEventListener('click', handler);
    },

    // Делегирование событий: один обработчик на весь список вместо обработчика на каждую кнопку
    bindListActions(onEdit, onDelete) {
      el.list.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = Number(button.dataset.id);
        if (button.dataset.action === 'edit') onEdit(id);
        if (button.dataset.action === 'delete') onDelete(id);
      });
    },

    bindCategorySubmit(handler) {
      el.categoryForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = el.categoryForm.elements;
        handler({ name: data.name.value.trim(), type: data.type.value });
      });
    },

    bindFiltersChange(handler) {
      el.filtersForm.addEventListener('change', () => handler(getFilters()));
    },

    bindFiltersReset(handler) {
      el.filtersReset.addEventListener('click', handler);
    },
  };
}
