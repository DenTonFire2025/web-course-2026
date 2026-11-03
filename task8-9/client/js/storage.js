// storage.js — localStorage только для настроек интерфейса: тема и последний фильтр.
// Сами операции и категории здесь НЕ хранятся — они только на сервере в SQLite.

/**
 * @param {Storage} storage обычно window.localStorage
 */
export function createSettingsStorage(storage) {
  const KEYS = {
    theme: 'zen-money:theme',
    filters: 'zen-money:filters',
  };

  // localStorage может быть недоступен (приватный режим, запрет в браузере) —
  // тогда настройки просто не сохраняются, а приложение продолжает работать
  function read(key) {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      storage.setItem(key, value);
    } catch {
      // игнорируем: это лишь удобство, а не данные
    }
  }

  return {
    loadTheme() {
      return read(KEYS.theme) === 'dark' ? 'dark' : 'light';
    },

    saveTheme(theme) {
      write(KEYS.theme, theme);
    },

    loadFilters() {
      try {
        const parsed = JSON.parse(read(KEYS.filters));
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {}; // в хранилище мусор — начинаем без фильтров
      }
    },

    saveFilters(filters) {
      write(KEYS.filters, JSON.stringify(filters));
    },
  };
}
