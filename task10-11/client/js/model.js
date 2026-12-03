// model.js — Model: состояние приложения на клиенте.
// Хранит загруженные с сервера данные и настройки интерфейса, считает сводку.
// Ни DOM, ни запросов здесь нет.

/** Пустой набор фильтров: '' означает «не фильтровать по этому полю» */
export function createEmptyFilters() {
  return { category_id: '', type: '', from: '', to: '' };
}

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

export function createModel() {
  // Состояние спрятано в замыкании — снаружи его можно менять только методами ниже
  const state = {
    categories: [],
    transactions: [],
    filters: createEmptyFilters(),
    editingId: null, // id операции, которую сейчас редактируем (null — режим добавления)
    theme: 'light',
  };

  return {
    setCategories(categories) {
      state.categories = categories;
    },

    /** Раскладывает категории по типам: { income: [...], expense: [...] } */
    getGroupedCategories() {
      return state.categories.reduce(
        (groups, category) => {
          groups[category.type].push(category);
          return groups;
        },
        { income: [], expense: [] },
      );
    },

    getCategoriesByType(type) {
      return this.getGroupedCategories()[type] ?? [];
    },

    setTransactions(transactions) {
      state.transactions = transactions;
    },

    getTransactions() {
      return state.transactions;
    },

    findTransaction(id) {
      return state.transactions.find((transaction) => transaction.id === id);
    },

    /** Сводка считается на фронтенде по загруженному (уже отфильтрованному сервером) списку */
    getSummary() {
      const totals = state.transactions.reduce(
        (sum, transaction) => {
          sum[transaction.type] += transaction.amount;
          return sum;
        },
        { income: 0, expense: 0 },
      );
      return {
        income: roundMoney(totals.income),
        expense: roundMoney(totals.expense),
        balance: roundMoney(totals.income - totals.expense),
      };
    },

    setFilters(filters) {
      state.filters = { ...createEmptyFilters(), ...filters };
    },

    getFilters() {
      return { ...state.filters };
    },

    resetFilters() {
      state.filters = createEmptyFilters();
    },

    startEditing(id) {
      state.editingId = id;
    },

    stopEditing() {
      state.editingId = null;
    },

    getEditingId() {
      return state.editingId;
    },

    setTheme(theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
    },

    getTheme() {
      return state.theme;
    },
  };
}
