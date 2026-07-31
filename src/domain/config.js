export const DEFAULT_BASE_URL = 'https://riskiness.jtools.fr';
export const REGISTER_URL = `${DEFAULT_BASE_URL}/register`;
export const STORAGE_KEY = 'movieTrackerSettings';
export const PAGE_SIZE = 5;

export const ENTRY_LABELS = Object.freeze({
  type: Object.freeze({
    film: 'Film',
    series: 'Série',
    book: 'Livre',
    anime: 'Anime',
    video: 'Vidéo'
  }),
  state: Object.freeze({
    planned: 'A commencer',
    progress: 'En cours',
    paused: 'En pause',
    waiting: 'En attente',
    done: 'Termine',
    dropped: 'Abandonne'
  }),
  animeFormat: Object.freeze({
    series: 'Série',
    movie: 'Film'
  })
});

export function normalizeOrigin(value, fallback = DEFAULT_BASE_URL) {
  const raw = String(value || '').trim();

  if (!raw) {
    return fallback;
  }

  try {
    return new URL(raw).origin;
  } catch {
    return fallback;
  }
}
