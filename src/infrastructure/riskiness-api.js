export class RiskinessApi {
  constructor({ fetchFn, domParserFactory } = {}) {
    this.fetchFn = fetchFn || globalThis.fetch.bind(globalThis);
    this.domParserFactory = domParserFactory || (() => new DOMParser());
    this.origin = '';
  }

  setOrigin(origin) {
    this.origin = String(origin || '').replace(/\/$/, '');
  }

  async request(path, { method = 'GET', body, contentType = 'application/json', csrfToken, accept = 'application/json' } = {}) {
    const headers = { Accept: accept };

    if (body) {
      headers['Content-Type'] = contentType;
    }

    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }

    return this.fetchFn(`${this.origin}${path}`, {
      method,
      credentials: 'include',
      headers,
      body
    });
  }

  async loadDocument(path) {
    const response = await this.request(path, { accept: 'text/html' });

    if (!response.ok) {
      throw new Error('Site inaccessible');
    }

    const html = await response.text();
    return this.domParserFactory().parseFromString(html, 'text/html');
  }

  isLoginResponse(response) {
    try {
      return '/login' === new URL(response.url).pathname;
    } catch {
      return false;
    }
  }
}
