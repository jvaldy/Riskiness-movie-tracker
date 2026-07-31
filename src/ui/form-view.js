import {
  bookPartsFromPoint,
  bookPointFromParts,
  boundedNumber,
  durationCodeFromParts,
  durationPartsFromCode,
  dynamicFieldVisibility,
  normalizeEntryPayload
} from '../domain/movie-entry.js';

export class FormView {
  constructor(documentRef, customSelects) {
    this.document = documentRef;
    this.customSelects = customSelects;
    this.form = documentRef.querySelector('[data-entry-form]');
    this.idInput = documentRef.querySelector('[data-id]');
    this.titleInput = this.form.querySelector('[data-title]');
    this.typeInput = documentRef.querySelector('[data-type]');
    this.stateInput = documentRef.querySelector('[data-state]');
    this.animeFormatInput = documentRef.querySelector('[data-anime-format]');
    this.advancedToggle = documentRef.querySelector('[data-toggle-advanced]');
    this.advancedToggleLabel = documentRef.querySelector('[data-toggle-advanced-label]');
    this.advancedBlock = documentRef.querySelector('[data-advanced]');
    this.moreOptionsToggle = documentRef.querySelector('[data-toggle-more-options]');
    this.moreOptionsToggleLabel = documentRef.querySelector('[data-toggle-more-options-label]');
    this.moreOptionsBlock = documentRef.querySelector('[data-more-options]');
    this.durationHours = documentRef.querySelector('[data-duration-hours]');
    this.durationMinutes = documentRef.querySelector('[data-duration-minutes]');
    this.durationSeconds = documentRef.querySelector('[data-duration-seconds]');
    this.durationValue = documentRef.querySelector('[data-duration-value]');
    this.bookVolume = documentRef.querySelector('[data-book-volume]');
    this.bookChapter = documentRef.querySelector('[data-book-chapter]');
    this.bookPointValue = documentRef.querySelector('[data-book-point-value]');
    this.saveButton = documentRef.querySelector('[data-save]');
    this.clearButton = documentRef.querySelector('[data-clear-form]');
    this.advancedOpen = false;
    this.moreOptionsOpen = false;
    this.initialized = false;
  }

  initialize({ onSubmit, onCancel }) {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.advancedToggle.addEventListener('click', () => this.setAdvancedOpen(!this.advancedOpen));
    this.moreOptionsToggle.addEventListener('click', () => this.setMoreOptionsOpen(!this.moreOptionsOpen));
    this.typeInput.addEventListener('change', () => this.syncDynamicFields());
    this.stateInput.addEventListener('change', () => this.syncDynamicFields());
    this.animeFormatInput.addEventListener('change', () => this.syncDynamicFields());

    [this.durationHours, this.durationMinutes, this.durationSeconds].forEach((input) => {
      input.addEventListener('input', () => this.syncDurationValue());
      input.addEventListener('change', () => {
        if (String(input.value || '').trim()) {
          input.value = String(boundedNumber(input.value, Number(input.max)));
        }
        this.syncDurationValue();
      });
    });

    [this.bookVolume, this.bookChapter].forEach((input) => {
      input.addEventListener('input', () => this.syncBookPointValue());
    });

    this.clearButton.addEventListener('click', () => onCancel());
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!this.titleInput.value.trim()) {
        this.titleInput.focus();
        return;
      }

      onSubmit(this.getPayload());
    });

    this.setAdvancedOpen(false);
    this.setMoreOptionsOpen(false);
    this.syncDynamicFields();
  }

  syncOptionsLayout() {
    const hasExpandedOptions = this.advancedOpen || this.moreOptionsOpen;
    this.form.classList.toggle('has-expanded-options', hasExpandedOptions);
    this.form.classList.toggle('has-all-options', this.advancedOpen && this.moreOptionsOpen);
  }

  setAdvancedOpen(open) {
    this.advancedOpen = Boolean(open);
    this.advancedToggle.setAttribute('aria-expanded', String(this.advancedOpen));
    this.advancedToggle.classList.toggle('is-open', this.advancedOpen);
    this.advancedBlock.hidden = !this.advancedOpen;

    if (this.advancedToggleLabel) {
      this.advancedToggleLabel.textContent = this.advancedOpen ? "Moins d'options" : "Plus d'options";
    }

    this.syncOptionsLayout();
  }

  setMoreOptionsOpen(open) {
    this.moreOptionsOpen = Boolean(open);
    this.moreOptionsToggle.setAttribute('aria-expanded', String(this.moreOptionsOpen));
    this.moreOptionsToggle.classList.toggle('is-open', this.moreOptionsOpen);
    this.moreOptionsBlock.hidden = !this.moreOptionsOpen;

    if (this.moreOptionsToggleLabel) {
      this.moreOptionsToggleLabel.textContent = this.moreOptionsOpen ? "Moins d'options" : "Encore plus d'option";
    }

    this.syncOptionsLayout();
  }

  syncDurationValue() {
    this.durationValue.value = durationCodeFromParts(
      this.durationHours.value,
      this.durationMinutes.value,
      this.durationSeconds.value
    );
  }

  setDurationValue(value) {
    const parts = durationPartsFromCode(value);
    this.durationHours.value = parts.hours;
    this.durationMinutes.value = parts.minutes;
    this.durationSeconds.value = parts.seconds;
    this.syncDurationValue();
  }

  syncBookPointValue() {
    this.bookPointValue.value = bookPointFromParts(this.bookVolume.value, this.bookChapter.value);
  }

  setBookPointValue(value) {
    const parts = bookPartsFromPoint(value);
    this.bookVolume.value = parts.volume;
    this.bookChapter.value = parts.chapter;
    this.syncBookPointValue();
  }

  toggleField(name, visible) {
    const field = this.document.querySelector(`[data-field="${name}"]`);
    if (!field) {
      return;
    }

    field.hidden = !visible;
    field.querySelectorAll('input, select, textarea, button').forEach((control) => {
      control.disabled = !visible;
    });
  }

  syncDynamicFields() {
    const visibility = dynamicFieldVisibility(
      this.typeInput.value,
      this.stateInput.value,
      this.animeFormatInput.value
    );

    Object.entries(visibility).forEach(([name, visible]) => this.toggleField(name, visible));
    [this.typeInput, this.stateInput, this.animeFormatInput].forEach((select) => this.customSelects.sync(select));
  }

  getPayload() {
    const FormDataClass = this.document.defaultView?.FormData || FormData;
    const formData = new FormDataClass(this.form);
    return normalizeEntryPayload({
      id: this.idInput.value,
      type: formData.get('type'),
      title: formData.get('title'),
      state: formData.get('state'),
      waitingDate: formData.get('waitingDate'),
      animeFormat: formData.get('animeFormat'),
      season: formData.get('season'),
      episode: formData.get('episode'),
      timeCode: formData.get('timeCode'),
      source: formData.get('source'),
      bookPoint: formData.get('bookPoint'),
      tags: formData.get('tags'),
      notes: formData.get('notes')
    });
  }

  reset() {
    this.form.reset();
    this.idInput.value = '';
    this.typeInput.value = 'film';
    this.stateInput.value = 'planned';
    this.animeFormatInput.value = 'series';
    this.syncDurationValue();
    this.syncBookPointValue();
    this.setAdvancedOpen(false);
    this.setMoreOptionsOpen(false);
    this.syncDynamicFields();
    this.titleInput.focus();
  }

  fill(entry) {
    this.idInput.value = entry.id;
    this.titleInput.value = entry.title || '';
    this.typeInput.value = entry.type || 'film';
    this.stateInput.value = entry.state || 'planned';
    this.form.elements.waitingDate.value = entry.waitingDate || '';
    this.animeFormatInput.value = entry.animeFormat || 'series';
    this.form.elements.season.value = entry.season || '';
    this.form.elements.episode.value = entry.episode || '';
    this.setDurationValue(entry.timeCode || '');
    this.form.elements.source.value = entry.source || '';
    this.setBookPointValue(entry.bookPoint || '');
    this.form.elements.tags.value = entry.tags || '';
    this.form.elements.notes.value = entry.notes || '';
    this.setAdvancedOpen(false);
    this.setMoreOptionsOpen(false);
    this.syncDynamicFields();
    this.titleInput.focus();
  }

  setBusy(isBusy) {
    this.form.querySelectorAll('input, select, textarea, button').forEach((control) => {
      control.disabled = isBusy;
    });

    if (!isBusy) {
      this.syncDynamicFields();
    }
  }

  focusTitle() {
    this.titleInput.focus();
  }
}
