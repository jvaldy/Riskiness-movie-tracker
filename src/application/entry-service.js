export class EntryService {
  constructor(repository) {
    this.repository = repository;
    this.csrfToken = '';
  }

  authorizeMutations(csrfToken) {
    this.csrfToken = String(csrfToken || '');
  }

  clearSession() {
    this.csrfToken = '';
  }

  async list() {
    return this.repository.list();
  }

  async save(payload) {
    return this.repository.save(payload, this.csrfToken);
  }

  async remove(id) {
    return this.repository.remove(id, this.csrfToken);
  }
}
