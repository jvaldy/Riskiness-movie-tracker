import { REGISTER_URL } from './src/domain/config.js';
import { AuthService } from './src/application/auth-service.js';
import { EntryService } from './src/application/entry-service.js';
import { RiskinessApi } from './src/infrastructure/riskiness-api.js';
import { RiskinessAuthGateway } from './src/infrastructure/auth-gateway.js';
import { MovieEntryRepository } from './src/infrastructure/entry-repository.js';
import { ChromeSettingsStore } from './src/infrastructure/chrome-settings-store.js';
import { ChromeBrowser } from './src/infrastructure/chrome-browser.js';
import { CustomSelectManager } from './src/ui/custom-select.js';
import { FormView } from './src/ui/form-view.js';
import { DialogView } from './src/ui/dialog-view.js';
import { ListView } from './src/ui/list-view.js';
import { PopupView } from './src/ui/popup-view.js';
import { PopupController } from './src/ui/popup-controller.js';

const api = new RiskinessApi();
const authService = new AuthService(new RiskinessAuthGateway(api));
const entryService = new EntryService(new MovieEntryRepository(api));
const settingsStore = new ChromeSettingsStore();
const browser = new ChromeBrowser();
const customSelects = new CustomSelectManager(document, window);
const formView = new FormView(document, customSelects);
const listView = new ListView(document, window, customSelects);
const dialogView = new DialogView(document);
const view = new PopupView(document, {
  customSelects,
  formView,
  listView,
  dialogView
});
const controller = new PopupController({
  view,
  api,
  settingsStore,
  browser,
  authService,
  entryService,
  registerUrl: REGISTER_URL
});

window.addEventListener('DOMContentLoaded', () => controller.start());
