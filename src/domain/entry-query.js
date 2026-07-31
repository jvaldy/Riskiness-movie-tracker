import { ENTRY_LABELS, PAGE_SIZE } from './config.js';

export function queryEntries(entries, options = {}, labels = ENTRY_LABELS) {
  const query = String(options.search || '').trim().toLowerCase();
  const typeFilter = String(options.typeFilter || '');
  const stateFilter = String(options.stateFilter || '');
  const sortMode = options.sortMode || 'alpha';
  const sortDirection = options.sortDirection || 'asc';

  return entries
    .filter((entry) => {
      if (typeFilter && entry.type !== typeFilter) {
        return false;
      }

      if (stateFilter && entry.state !== stateFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        entry.title,
        labels.type[entry.type] || entry.type,
        labels.state[entry.state] || entry.state,
        entry.tags,
        entry.notes,
        entry.source,
        entry.bookPoint
      ].join(' ').toLowerCase().includes(query);
    })
    .sort((first, second) => {
      if ('date' === sortMode) {
        const comparison = new Date(first.createdAt || 0).getTime() - new Date(second.createdAt || 0).getTime();
        return 'asc' === sortDirection ? comparison : -comparison;
      }

      const comparison = String(first.title || '').localeCompare(String(second.title || ''), 'fr', {
        sensitivity: 'base',
        numeric: true
      });

      return 'asc' === sortDirection ? comparison : -comparison;
    });
}

export function paginateEntries(entries, requestedPage, pageSize = PAGE_SIZE) {
  if (0 === entries.length) {
    return {
      items: [],
      page: 1,
      pageCount: 0
    };
  }

  const pageCount = Math.ceil(entries.length / pageSize);
  const page = Math.min(Math.max(Number(requestedPage) || 1, 1), pageCount);
  const pageStart = (page - 1) * pageSize;

  return {
    items: entries.slice(pageStart, pageStart + pageSize),
    page,
    pageCount
  };
}
