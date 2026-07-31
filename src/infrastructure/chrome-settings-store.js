import { DEFAULT_BASE_URL, STORAGE_KEY, normalizeOrigin } from '../domain/config.js';

export class ChromeSettingsStore {
  constructor(chromeApi = globalThis.chrome) {
    this.chromeApi = chromeApi;
  }

  async getOrigin() {
    const stored = await this.chromeApi.storage.local.get(STORAGE_KEY);
    return normalizeOrigin(stored[STORAGE_KEY]?.baseUrl || DEFAULT_BASE_URL);
  }

  async setOrigin(value) {
    const origin = normalizeOrigin(value);
    await this.chromeApi.storage.local.set({
      [STORAGE_KEY]: { baseUrl: origin }
    });
    return origin;
  }

  async getActiveOrigin() {
    const tabs = await this.chromeApi.tabs.query({ active: true, currentWindow: true });
    const url = tabs[0]?.url || '';

    try {
      const parsed = new URL(url);
      if ('http:' === parsed.protocol || 'https:' === parsed.protocol) {
        return parsed.origin;
      }
    } catch {
      // The active tab is not a web page.
    }

    return null;
  }

  async resolveOrigin() {
    const storedOrigin = await this.getOrigin();
    const activeOrigin = await this.getActiveOrigin();

    return activeOrigin === storedOrigin ? activeOrigin : storedOrigin;
  }
}
