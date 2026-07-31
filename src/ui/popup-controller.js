export class PopupController {
  constructor({ view, api, settingsStore, browser, authService, entryService, registerUrl }) {
    this.view = view;
    this.api = api;
    this.settingsStore = settingsStore;
    this.browser = browser;
    this.authService = authService;
    this.entryService = entryService;
    this.registerUrl = registerUrl;
    this.state = {
      origin: '',
      entries: [],
      authenticated: false
    };
  }

  async start() {
    this.view.initialize({
      onOpenTracker: () => this.openTracker(),
      onRefresh: () => this.refresh(),
      onAccount: () => this.toggleAccount(),
      onOpenProfile: () => this.openProfile(),
      onAccountBack: () => this.view.setView('tracker'),
      onLogout: () => this.logout(),
      onRegister: () => this.browser.open(this.registerUrl),
      onMode: (mode) => this.changeMode(mode),
      onLogin: (credentials) => this.login(credentials),
      onSave: (payload) => this.saveEntry(payload),
      onCancelForm: () => this.view.resetForm(),
      onViewEntry: (entry) => this.view.showEntryDetails(entry),
      onEditEntry: (entry) => this.view.editEntry(entry),
      onDeleteEntry: (entry) => this.removeEntry(entry)
    });

    this.view.setView('loading');
    this.view.setMode('list');
    await this.refresh();
  }

  async resolveOrigin() {
    const origin = await this.settingsStore.resolveOrigin();
    this.state.origin = origin;
    this.api.setOrigin(origin);
    return origin;
  }

  clearSession() {
    this.state.authenticated = false;
    this.state.entries = [];
    this.authService.reset();
    this.entryService.clearSession();
  }

  handleError(error) {
    const message = error instanceof Error ? error.message : 'Erreur';

    if (message.includes('Connexion requise') || message.includes('Failed to fetch')) {
      this.clearSession();
      this.view.setStatus('Connectez-vous !', 'warn');
      this.view.setView('auth');
      this.view.setMode('list');
      return;
    }

    this.view.setStatus(message, 'warn');
  }

  async refresh() {
    try {
      this.view.setBusy(true);
      await this.resolveOrigin();
      this.clearSession();
      this.state.entries = await this.entryService.list();
      const csrfToken = await this.authService.loadTrackerToken();
      this.entryService.authorizeMutations(csrfToken);
      this.state.authenticated = true;
      this.view.setView('tracker');
      this.view.setEntries(this.state.entries);
      this.view.setStatus(this.state.origin.replace(/^https?:\/\//, ''), 'ok');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur';
      this.clearSession();
      this.view.setView('auth');

      if (message.includes('Connexion requise')) {
        try {
          await this.authService.prepareLogin();
        } catch {
          // The login form remains usable even if preloading fails.
        }
      }

      this.view.setStatus('Connectez-vous !', 'warn');
    } finally {
      this.view.setBusy(false);
    }
  }

  async currentOrigin() {
    return this.state.origin || this.resolveOrigin();
  }

  async openTracker() {
    const origin = await this.currentOrigin();
    await this.browser.open(`${origin}/movie-tracker`);
  }

  async openProfile() {
    const origin = await this.currentOrigin();
    await this.browser.open(`${origin}/profile`);
  }

  toggleAccount() {
    if (!this.state.authenticated) {
      this.view.setView('auth');
      this.view.focusLogin();
      return;
    }

    this.view.setView('account' === this.view.currentView ? 'tracker' : 'account');
  }

  changeMode(mode) {
    this.view.setMode(mode);

    if ('form' === mode) {
      this.view.focusFormTitle();
    }
  }

  async login({ email, password }) {
    try {
      this.view.setBusy(true);
      await this.authService.login(email, password);
      await this.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur';
      if ('Identifiants incorrects' === message) {
        this.view.setStatus(message, 'warn');
      } else {
        this.handleError(error);
      }
    } finally {
      this.view.setBusy(false);
    }
  }

  async logout() {
    try {
      this.view.setBusy(true);
      await this.authService.logout();
      this.clearSession();
      this.view.clearLoginPassword();
      this.view.setView('auth');
      await this.authService.prepareLogin();
      this.view.setStatus('Déconnecté', 'ok');
      this.view.focusLogin();
    } catch (error) {
      this.handleError(error);
    } finally {
      this.view.setBusy(false);
    }
  }

  async saveEntry(payload) {
    try {
      this.view.setBusy(true);
      await this.entryService.save(payload);
      this.view.resetPage();
      this.view.resetForm();
      this.view.setMode('list');
      await this.refresh();
    } catch (error) {
      this.handleError(error);
    } finally {
      this.view.setBusy(false);
    }
  }

  async removeEntry(entry) {
    if (!await this.view.confirmDeletion(entry.title)) {
      return;
    }

    try {
      this.view.setBusy(true);
      await this.entryService.remove(entry.id);
      await this.refresh();
    } catch (error) {
      this.handleError(error);
    } finally {
      this.view.setBusy(false);
    }
  }
}
