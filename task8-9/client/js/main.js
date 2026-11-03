// main.js — точка входа: создаёт слои и связывает их между собой.
// Всё создаётся внутри функции bootstrap — глобальных переменных нет.
import { createApi } from './api.js';
import { createModel } from './model.js';
import { createView } from './ui.js';
import { createSettingsStorage } from './storage.js';
import { createController } from './controller.js';

function bootstrap() {
  const api = createApi('http://localhost:3001');
  const model = createModel();
  const view = createView(document);
  const storage = createSettingsStorage(window.localStorage);
  const controller = createController({ api, model, view, storage });

  controller.init();
}

bootstrap();
