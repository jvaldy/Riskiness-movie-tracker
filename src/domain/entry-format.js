import { ENTRY_LABELS } from './config.js';

export function formatDate(value) {
  if (!value) {
    return '';
  }

  const parts = String(value).split('-');
  return 3 === parts.length ? `${parts[2]}/${parts[1]}/${parts[0]}` : String(value);
}

export function formatDateTime(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(date);
}

export function entryMeta(entry, labels = ENTRY_LABELS) {
  const parts = [];

  if ('waiting' === entry.state && entry.waitingDate) {
    parts.push(formatDate(entry.waitingDate));
  }

  if ('anime' === entry.type) {
    parts.push(labels.animeFormat[entry.animeFormat] || entry.animeFormat);
  }

  if (('series' === entry.type || ('anime' === entry.type && 'series' === entry.animeFormat)) && (entry.season || entry.episode)) {
    const progress = [
      entry.season ? `S${entry.season}` : '',
      entry.episode ? `E${entry.episode}` : ''
    ].filter(Boolean).join(' ');

    if (progress) {
      parts.push(progress);
    }
  }

  if (entry.timeCode) {
    parts.push(entry.timeCode);
  }

  if ('video' === entry.type && entry.source) {
    parts.push(entry.source);
  }

  if ('book' === entry.type && entry.bookPoint) {
    parts.push(entry.bookPoint);
  }

  return parts.filter(Boolean).join(' · ');
}

export function entryDetailRows(entry, labels = ENTRY_LABELS) {
  const rows = [];

  if ('waiting' === entry.state && entry.waitingDate) {
    rows.push({ label: "Date d'attente", value: formatDate(entry.waitingDate) });
  }

  if ('anime' === entry.type) {
    rows.push({
      label: 'Format anime',
      value: labels.animeFormat[entry.animeFormat] || entry.animeFormat
    });
  }

  if (entry.season) {
    rows.push({ label: 'Saison', value: entry.season });
  }

  if (entry.episode) {
    rows.push({ label: 'Épisode', value: entry.episode });
  }

  if (entry.timeCode) {
    rows.push({ label: 'Temps', value: entry.timeCode });
  }

  if (entry.source) {
    rows.push({ label: 'Source / créateur', value: entry.source, wide: true });
  }

  if (entry.bookPoint) {
    rows.push({ label: 'Tome / chapitre', value: entry.bookPoint, wide: true });
  }

  if (entry.tags) {
    rows.push({ label: 'Tags', value: entry.tags, wide: true });
  }

  if (entry.notes) {
    rows.push({ label: 'Note', value: entry.notes, wide: true });
  }

  if (entry.createdAt) {
    rows.push({ label: 'Ajouté le', value: formatDateTime(entry.createdAt) });
  }

  if (entry.updatedAt && entry.updatedAt !== entry.createdAt) {
    rows.push({ label: 'Modifié le', value: formatDateTime(entry.updatedAt) });
  }

  return rows;
}
