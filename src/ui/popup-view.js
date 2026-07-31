export class PopupView {
  constructor(documentRef, { customSelects, formView, listView, dialogView }) {
    this.document = documentRef;
    this.customSelects = customSelects;
    this.form = formView;
    this.list = listView;
    this.dialogs = dialogView;
    this.statusNode = documentRef.querySelector('[data-status]');
    this.openButton = documentRef.querySelector('[data-open]');
    this.refreshButton = documentRef.querySelector('[data-refresh]');
    this.accountButton = documentRef.querySelector('[data-account]');
    this.authView = documentRef.querySelector('[data-auth-view]');
    this.accountView = documentRef.querySelector('[data-account-view]');
    this.trackerView = documentRef.querySelector('[data-tracker-view]');
    this.loginForm = documentRef.querySelector('[data-login-form]');
    this.loginEmail = documentRef.querySelector('[data-login-email]');
    this.loginPassword = documentRef.querySelector('[data-login-password]');
    this.registerButton = documentRef.querySelector('[data-register]');
    this.modeButtons = documentRef.querySelectorAll('[data-mode]');
    this.listPanel = documentRef.querySelector('[data-list-panel]');
    this.formPanel = documentRef.querySelector('[data-form-panel]');
    this.profileButton = documentRef.querySelector('[data-profile]');
    this.logoutButton = documentRef.querySelector('[data-logout]');
    this.accountBackButton = documentRef.querySelector('[data-account-back]');
    this.currentView = 'loading';
    this.currentMode = 'list';
    this.initialized = false;
  }

  initialize(handlers) {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.customSelects.initialize();
    this.dialogs.initialize();
    this.form.initialize({
      onSubmit: handlers.onSave,
      onCancel: handlers.onCancelForm
    });
    this.list.initialize({
      onView: handlers.onViewEntry,
      onEdit: handlers.onEditEntry,
      onDelete: handlers.onDeleteEntry
    });

    this.openButton.addEventListener('click', () => handlers.onOpenTracker());
    this.refreshButton.addEventListener('click', () => handlers.onRefresh());
    this.accountButton.addEventListener('click', () => handlers.onAccount());
    this.profileButton.addEventListener('click', () => handlers.onOpenProfile());
    this.accountBackButton.addEventListener('click', () => handlers.onAccountBack());
    this.logoutButton.addEventListener('click', () => handlers.onLogout());
    this.registerButton.addEventListener('click', () => handlers.onRegister());
    this.modeButtons.forEach((button) => {
      button.addEventListener('click', () => handlers.onMode(button.dataset.mode));
    });

    this.loginForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!this.loginEmail.value.trim() || !this.loginPassword.value) {
        return;
      }

      handlers.onLogin({
        email: this.loginEmail.value.trim(),
        password: this.loginPassword.value
      });
    });
  }

  setStatus(message, tone = '') {
    this.statusNode.textContent = message;
    this.statusNode.className = tone ? `status-${tone}` : '';
  }

  setView(view) {
    this.currentView = view;
    this.authView.hidden = 'auth' !== view;
    this.accountView.hidden = 'account' !== view;
    this.trackerView.hidden = 'tracker' !== view;
  }

  setMode(mode) {
    this.currentMode = mode;
    if ('list' !== mode) {
      this.list.setFiltersOpen(false);
    }

    this.modeButtons.forEach((button) => {
      button.classList.toggle('is-active', button.dataset.mode === mode);
    });
    this.listPanel.hidden = 'list' !== mode;
    this.formPanel.hidden = 'form' !== mode;
  }

  setBusy(isBusy) {
    [
      this.openButton,
      this.refreshButton,
      this.accountButton,
      this.profileButton,
      this.logoutButton,
      this.accountBackButton
    ].forEach((button) => {
      if (button) {
        button.disabled = isBusy;
      }
    });

    this.loginForm.querySelectorAll('input, button').forEach((control) => {
      control.disabled = isBusy;
    });
    this.form.setBusy(isBusy);
    this.list.setBusy(isBusy);
    this.customSelects.syncAll();
  }

  setEntries(entries) {
    this.list.setEntries(entries);
  }

  resetPage() {
    this.list.resetPage();
  }

  resetForm() {
    this.form.reset();
  }

  editEntry(entry) {
    this.setMode('form');
    this.form.fill(entry);
  }

  showEntryDetails(entry) {
    this.dialogs.showDetails(entry);
  }

  confirmDeletion(title) {
    return this.dialogs.confirmDeletion(title);
  }

  focusLogin() {
    this.loginEmail.focus();
  }

  focusFormTitle() {
    this.form.focusTitle();
  }

  clearLoginPassword() {
    this.loginPassword.value = '';
  }
}
