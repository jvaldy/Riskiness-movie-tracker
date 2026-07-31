export class RiskinessAuthGateway {
  constructor(api) {
    this.api = api;
  }

  async loadTrackerToken() {
    const page = await this.api.loadDocument('/movie-tracker');
    const token = page.querySelector('[data-movie-tracker]')?.dataset.csrfToken;

    if (!token) {
      throw new Error('Connexion requise');
    }

    return token;
  }

  async loadLoginToken() {
    const page = await this.api.loadDocument('/login');
    const token = page.querySelector('input[name="_csrf_token"]')?.value || '';

    if (!token) {
      throw new Error('Connexion requise');
    }

    return token;
  }

  async login({ csrfToken, email, password }) {
    const payload = new URLSearchParams({
      _csrf_token: csrfToken,
      _username: String(email || '').trim(),
      _password: String(password || ''),
      _remember_me: '1'
    });

    const response = await this.api.request('/login', {
      method: 'POST',
      body: payload.toString(),
      contentType: 'application/x-www-form-urlencoded'
    });

    let destination;
    try {
      destination = new URL(response.url);
    } catch {
      destination = null;
    }

    if (!response.ok || '/login' === destination?.pathname) {
      throw new Error('Identifiants incorrects');
    }
  }

  async logout() {
    const response = await this.api.request('/logout');

    if (!response.ok) {
      throw new Error('Déconnexion impossible');
    }
  }
}
