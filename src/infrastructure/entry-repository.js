export class MovieEntryRepository {
  constructor(api) {
    this.api = api;
  }

  async list() {
    const response = await this.api.request('/movie-tracker/entries');

    if (401 === response.status || this.api.isLoginResponse(response)) {
      throw new Error('Connexion requise');
    }

    if (!response.ok) {
      throw new Error('Lecture impossible');
    }

    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Connexion requise');
    }

    const payload = await response.json();
    return Array.isArray(payload.entries) ? payload.entries : [];
  }

  async save(payload, csrfToken) {
    const response = await this.api.request('/movie-tracker/entries', {
      method: 'POST',
      body: JSON.stringify(payload),
      csrfToken
    });

    if (401 === response.status || this.api.isLoginResponse(response)) {
      throw new Error('Connexion requise');
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Enregistrement impossible');
    }
  }

  async remove(id, csrfToken) {
    if (!id) {
      throw new Error('Identifiant introuvable');
    }

    const response = await this.api.request('/movie-tracker/entries', {
      method: 'POST',
      body: JSON.stringify({ operation: 'remove', id }),
      csrfToken
    });

    if (401 === response.status || this.api.isLoginResponse(response)) {
      throw new Error('Connexion requise');
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Suppression impossible (${response.status})`);
    }
  }
}
