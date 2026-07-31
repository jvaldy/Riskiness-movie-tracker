export class AuthService {
  constructor(gateway) {
    this.gateway = gateway;
    this.loginToken = '';
  }

  reset() {
    this.loginToken = '';
  }

  async prepareLogin() {
    if (!this.loginToken) {
      this.loginToken = await this.gateway.loadLoginToken();
    }

    return this.loginToken;
  }

  async login(email, password) {
    const csrfToken = await this.prepareLogin();

    try {
      await this.gateway.login({ csrfToken, email, password });
    } catch (error) {
      this.loginToken = '';
      throw error;
    }
  }

  async logout() {
    await this.gateway.logout();
    this.reset();
  }

  async loadTrackerToken() {
    return this.gateway.loadTrackerToken();
  }
}
