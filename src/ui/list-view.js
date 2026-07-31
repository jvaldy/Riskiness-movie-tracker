import { ENTRY_LABELS, PAGE_SIZE } from '../domain/config.js';
import { entryMeta } from '../domain/entry-format.js';
import { paginateEntries, queryEntries } from '../domain/entry-query.js';

export class ListView {
  constructor(documentRef, windowRef, customSelects) {
    this.document = documentRef;
    this.window = windowRef;
    this.customSelects = customSelects;
    this.panel = documentRef.querySelector('[data-list-panel]');
    this.searchInput = documentRef.querySelector('[data-search]');
    this.listTools = documentRef.querySelector('[data-list-tools]');
    this.filterToggleButton = documentRef.querySelector('[data-filter-toggle]');
    this.filterCount = documentRef.querySelector('[data-filter-count]');
    this.listFilters = documentRef.querySelector('[data-list-filters]');
    this.typeFilter = documentRef.querySelector('[data-type-filter]');
    this.stateFilter = documentRef.querySelector('[data-state-filter]');
    this.clearFiltersButton = documentRef.querySelector('[data-clear-filters]');
    this.sortButton = documentRef.querySelector('[data-sort]');
    this.sortLabel = documentRef.querySelector('[data-sort-label]');
    this.dateSortButton = documentRef.querySelector('[data-date-sort]');
    this.listNode = documentRef.querySelector('[data-list]');
    this.pagination = documentRef.querySelector('[data-pagination]');
    this.previousButton = documentRef.querySelector('[data-page-previous]');
    this.nextButton = documentRef.querySelector('[data-page-next]');
    this.pageLabel = documentRef.querySelector('[data-page-label]');
    this.entryTemplate = documentRef.querySelector('#entry-template');
    this.entries = [];
    this.handlers = {};
    this.state = {
      search: '',
      typeFilter: '',
      stateFilter: '',
      page: 1,
      pageCount: 1,
      sortMode: 'alpha',
      sortDirection: 'asc',
      filtersOpen: false,
      loading: false
    };
    this.initialized = false;
  }

  initialize(handlers) {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.handlers = handlers;

    this.searchInput.addEventListener('input', () => {
      this.state.search = this.searchInput.value;
      this.state.page = 1;
      this.render();
    });

    this.filterToggleButton.addEventListener('click', () => {
      this.setFiltersOpen(!this.state.filtersOpen);
    });

    this.typeFilter.addEventListener('change', () => {
      this.state.typeFilter = this.typeFilter.value;
      this.state.page = 1;
      this.render();
    });

    this.stateFilter.addEventListener('change', () => {
      this.state.stateFilter = this.stateFilter.value;
      this.state.page = 1;
      this.render();
    });

    this.clearFiltersButton.addEventListener('click', () => this.clearFilters());
    this.sortButton?.addEventListener('click', () => this.toggleAlphabeticalSort());
    this.dateSortButton?.addEventListener('click', () => this.toggleDateSort());
    this.previousButton.addEventListener('click', () => this.changePage(-1));
    this.nextButton.addEventListener('click', () => this.changePage(1));

    this.document.addEventListener('click', (event) => {
      if (this.state.filtersOpen && !this.listTools.contains(event.target)) {
        this.setFiltersOpen(false);
      }

      if (!event.target.closest('[data-entry-menu], [data-entry-actions]')) {
        this.closeEntryMenus();
      }
    });

    this.setFiltersOpen(false);
    this.updateFilterControls();
  }

  setEntries(entries) {
    this.entries = Array.isArray(entries) ? entries : [];
    this.render();
  }

  resetPage() {
    this.state.page = 1;
  }

  clearFilters() {
    this.state.typeFilter = '';
    this.state.stateFilter = '';
    this.typeFilter.value = '';
    this.stateFilter.value = '';
    this.state.page = 1;
    this.customSelects.sync(this.typeFilter);
    this.customSelects.sync(this.stateFilter);
    this.render();
  }

  updateFilterControls() {
    const activeFilters = Number(Boolean(this.state.typeFilter)) + Number(Boolean(this.state.stateFilter));
    this.filterCount.textContent = String(activeFilters);
    this.filterCount.hidden = 0 === activeFilters;
    this.filterToggleButton.classList.toggle('is-active', activeFilters > 0);
  }

  setFiltersOpen(open) {
    this.state.filtersOpen = Boolean(open);
    this.listFilters.hidden = !this.state.filtersOpen;
    this.filterToggleButton.setAttribute('aria-expanded', String(this.state.filtersOpen));
    this.filterToggleButton.classList.toggle('is-open', this.state.filtersOpen);

    if (!this.state.filtersOpen) {
      this.customSelects.close(this.typeFilter);
      this.customSelects.close(this.stateFilter);
    }
  }

  toggleAlphabeticalSort() {
    this.state.sortDirection = 'alpha' === this.state.sortMode && 'asc' === this.state.sortDirection ? 'desc' : 'asc';
    this.state.sortMode = 'alpha';
    this.state.page = 1;
    const ascending = 'asc' === this.state.sortDirection;

    this.sortLabel.textContent = ascending ? 'A-Z' : 'Z-A';
    this.sortButton.dataset.direction = this.state.sortDirection;
    this.sortButton.classList.add('is-active');
    this.dateSortButton?.classList.remove('is-active');
    this.sortButton.setAttribute('aria-label', ascending ? 'Ordre alphabétique croissant' : 'Ordre alphabétique décroissant');
    this.sortButton.title = this.sortButton.getAttribute('aria-label');
    this.render();
  }

  toggleDateSort() {
    this.state.sortDirection = 'date' === this.state.sortMode && 'desc' === this.state.sortDirection ? 'asc' : 'desc';
    this.state.sortMode = 'date';
    this.state.page = 1;
    const newestFirst = 'desc' === this.state.sortDirection;

    this.dateSortButton.dataset.direction = this.state.sortDirection;
    this.dateSortButton.classList.add('is-active');
    this.sortButton?.classList.remove('is-active');
    this.dateSortButton.setAttribute('aria-label', newestFirst ? 'Ajouts les plus récents' : 'Ajouts les plus anciens');
    this.dateSortButton.title = this.dateSortButton.getAttribute('aria-label');
    this.render();
  }

  changePage(offset) {
    const nextPage = this.state.page + offset;
    if (this.state.loading || nextPage < 1 || nextPage > this.state.pageCount) {
      return;
    }

    this.state.page = nextPage;
    this.render();
    this.panel.scrollTop = 0;
  }

  setEntryMenuOpen(entryNode, open) {
    const menuButton = entryNode.querySelector('[data-entry-menu]');
    const actions = entryNode.querySelector('[data-entry-actions]');

    entryNode.classList.toggle('is-menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', `${open ? 'Fermer' : 'Ouvrir'} le menu de ${menuButton.dataset.entryTitle}`);
    actions.hidden = !open;
  }

  closeEntryMenus(exceptEntry = null) {
    this.listNode.querySelectorAll('.entry.is-menu-open').forEach((entryNode) => {
      if (entryNode !== exceptEntry) {
        this.setEntryMenuOpen(entryNode, false);
      }
    });
  }

  syncTitleOverflow(entryNode) {
    const titleFrame = entryNode.querySelector('.summary-title');
    const titleText = entryNode.querySelector('[data-title]');

    if (!titleFrame || !titleText) {
      return;
    }

    titleFrame.classList.remove('is-overflowing');
    titleFrame.style.removeProperty('--title-shift');
    titleFrame.style.removeProperty('--title-duration');

    const overflow = Math.ceil(titleText.scrollWidth - titleFrame.clientWidth);
    if (overflow <= 1) {
      return;
    }

    titleFrame.style.setProperty('--title-shift', `${-overflow}px`);
    titleFrame.style.setProperty('--title-duration', `${Math.min(10, Math.max(5, 4 + overflow / 24))}s`);
    titleFrame.classList.add('is-overflowing');
  }

  scheduleTitleOverflowSync() {
    this.window.requestAnimationFrame(() => {
      this.listNode.querySelectorAll('.entry').forEach((entryNode) => this.syncTitleOverflow(entryNode));
    });
  }

  createEntryNode(entry) {
    const node = this.entryTemplate.content.firstElementChild.cloneNode(true);
    const typeKey = ENTRY_LABELS.type[entry.type] ? entry.type : 'film';
    const stateKey = ENTRY_LABELS.state[entry.state] ? entry.state : 'planned';
    const meta = entryMeta(entry);
    const metaNode = node.querySelector('[data-meta]');
    const status = node.querySelector('[data-entry-status]');
    const chip = node.querySelector('[data-chip]');
    const menuButton = node.querySelector('[data-entry-menu]');
    const viewButton = node.querySelector('[data-view]');
    const editButton = node.querySelector('[data-edit]');
    const deleteButton = node.querySelector('[data-delete]');

    node.querySelector('[data-title]').textContent = entry.title;
    metaNode.textContent = meta;
    metaNode.hidden = !meta;
    status.textContent = ENTRY_LABELS.state[entry.state] || entry.state;
    status.className = `summary-status summary-status--${stateKey}`;
    chip.textContent = ENTRY_LABELS.type[entry.type] || entry.type;
    chip.className = `summary-chip summary-chip--${typeKey}`;
    menuButton.dataset.entryTitle = entry.title;
    menuButton.setAttribute('aria-label', `Ouvrir le menu de ${entry.title}`);
    viewButton.setAttribute('aria-label', `Voir le détail de ${entry.title}`);
    editButton.setAttribute('aria-label', `Modifier ${entry.title}`);
    deleteButton.setAttribute('aria-label', `Supprimer ${entry.title}`);

    menuButton.addEventListener('click', () => {
      const open = !node.classList.contains('is-menu-open');
      this.closeEntryMenus(node);
      this.setEntryMenuOpen(node, open);
    });

    viewButton.addEventListener('click', () => {
      this.setEntryMenuOpen(node, false);
      this.handlers.onView(entry);
    });

    editButton.addEventListener('click', () => {
      this.setEntryMenuOpen(node, false);
      this.handlers.onEdit(entry);
    });

    deleteButton.addEventListener('click', () => {
      this.setEntryMenuOpen(node, false);
      this.handlers.onDelete(entry);
    });

    return node;
  }

  render() {
    this.updateFilterControls();
    const queriedEntries = queryEntries(this.entries, this.state);
    const page = paginateEntries(queriedEntries, this.state.page, PAGE_SIZE);

    this.listNode.replaceChildren();
    this.state.page = page.page;
    this.state.pageCount = page.pageCount;

    if (0 === queriedEntries.length) {
      this.pagination.hidden = true;
      const empty = this.document.createElement('div');
      empty.className = 'empty';
      empty.textContent = this.entries.length ? 'Aucun résultat pour ces filtres.' : 'Vide.';
      this.listNode.appendChild(empty);
      return;
    }

    this.pagination.hidden = page.pageCount <= 1;
    this.pageLabel.textContent = `${page.page} / ${page.pageCount}`;
    this.previousButton.disabled = 1 === page.page;
    this.nextButton.disabled = page.pageCount === page.page;

    const fragment = this.document.createDocumentFragment();
    page.items.forEach((entry) => fragment.appendChild(this.createEntryNode(entry)));
    this.listNode.appendChild(fragment);
    this.scheduleTitleOverflowSync();
  }

  setBusy(isBusy) {
    this.state.loading = isBusy;
    [this.filterToggleButton, this.clearFiltersButton, this.sortButton, this.dateSortButton].forEach((button) => {
      if (button) {
        button.disabled = isBusy;
      }
    });
    [this.searchInput, this.typeFilter, this.stateFilter].forEach((control) => {
      control.disabled = isBusy;
    });
    this.customSelects.sync(this.typeFilter);
    this.customSelects.sync(this.stateFilter);
  }
}
