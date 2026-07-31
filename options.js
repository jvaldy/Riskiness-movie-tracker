import { DEFAULT_BASE_URL } from './src/domain/config.js';
import { ChromeSettingsStore } from './src/infrastructure/chrome-settings-store.js';

const settingsStore = new ChromeSettingsStore();
const form = document.querySelector('[data-form]');
const resetButton = document.querySelector('[data-reset]');
const input = form.querySelector('input[name="baseUrl"]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  input.value = await settingsStore.setOrigin(input.value);
  document.title = 'Movie Tracker - Sauvé';
});

resetButton.addEventListener('click', async () => {
  input.value = await settingsStore.setOrigin(DEFAULT_BASE_URL);
  document.title = 'Movie Tracker - Défaut';
});

input.value = await settingsStore.getOrigin();
