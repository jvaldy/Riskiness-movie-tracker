import { ENTRY_LABELS } from '../domain/config.js';
import { entryDetailRows } from '../domain/entry-format.js';

export class DialogView {
  constructor(documentRef) {
    this.document = documentRef;
    this.deleteDialog = documentRef.querySelector('[data-delete-dialog]');
    this.deleteMessage = documentRef.querySelector('[data-delete-message]');
    this.deleteConfirmButton = documentRef.querySelector('[data-delete-confirm]');
    this.deleteCancelButton = documentRef.querySelector('[data-delete-cancel]');
    this.detailDialog = documentRef.querySelector('[data-detail-dialog]');
    this.detailTitle = documentRef.querySelector('[data-detail-title]');
    this.detailType = documentRef.querySelector('[data-detail-type]');
    this.detailState = documentRef.querySelector('[data-detail-state]');
    this.detailContent = documentRef.querySelector('[data-detail-content]');
    this.detailCloseButton = documentRef.querySelector('[data-detail-close]');
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.detailCloseButton.addEventListener('click', () => this.detailDialog.close());
    this.detailDialog.addEventListener('click', (event) => {
      if (event.target === this.detailDialog) {
        this.detailDialog.close();
      }
    });
  }

  confirmDeletion(title) {
    this.deleteMessage.textContent = `« ${title} »`;
    this.deleteDialog.showModal();

    return new Promise((resolve) => {
      const finish = (confirmed) => {
        this.deleteConfirmButton.removeEventListener('click', onConfirm);
        this.deleteCancelButton.removeEventListener('click', onCancel);
        this.deleteDialog.removeEventListener('cancel', onDialogCancel);
        this.deleteDialog.close();
        resolve(confirmed);
      };
      const onConfirm = () => finish(true);
      const onCancel = () => finish(false);
      const onDialogCancel = (event) => {
        event.preventDefault();
        finish(false);
      };

      this.deleteConfirmButton.addEventListener('click', onConfirm);
      this.deleteCancelButton.addEventListener('click', onCancel);
      this.deleteDialog.addEventListener('cancel', onDialogCancel);
      this.deleteConfirmButton.focus();
    });
  }

  showDetails(entry) {
    const typeKey = ENTRY_LABELS.type[entry.type] ? entry.type : 'film';
    const stateKey = ENTRY_LABELS.state[entry.state] ? entry.state : 'planned';
    const rows = entryDetailRows(entry);

    this.detailTitle.textContent = entry.title;
    this.detailType.textContent = ENTRY_LABELS.type[entry.type] || entry.type;
    this.detailType.className = `summary-chip summary-chip--${typeKey}`;
    this.detailState.textContent = ENTRY_LABELS.state[entry.state] || entry.state;
    this.detailState.className = `detail-status summary-status--${stateKey}`;
    this.detailContent.replaceChildren();
    this.detailContent.hidden = 0 === rows.length;

    for (const row of rows) {
      const item = this.document.createElement('div');
      const label = this.document.createElement('strong');
      const value = this.document.createElement('span');

      item.className = `detail-item${row.wide ? ' detail-item--wide' : ''}`;
      label.textContent = row.label;
      value.textContent = row.value;
      item.append(label, value);
      this.detailContent.appendChild(item);
    }

    this.detailDialog.showModal();
    this.detailCloseButton.focus();
  }
}
