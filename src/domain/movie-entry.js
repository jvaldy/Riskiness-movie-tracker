export function normalizeEntryPayload(values = {}) {
  return {
    id: String(values.id || ''),
    type: String(values.type || 'film'),
    title: String(values.title || '').trim(),
    state: String(values.state || 'planned'),
    waitingDate: String(values.waitingDate || '').trim(),
    animeFormat: String(values.animeFormat || 'series'),
    season: String(values.season || '').trim(),
    episode: String(values.episode || '').trim(),
    timeCode: String(values.timeCode || '').trim(),
    source: String(values.source || '').trim(),
    bookPoint: String(values.bookPoint || '').trim(),
    tags: String(values.tags || '').trim(),
    notes: String(values.notes || '').trim()
  };
}

export function dynamicFieldVisibility(type, state, animeFormat) {
  const isSeriesLike = 'series' === type || ('anime' === type && 'series' === animeFormat);

  return {
    waitingDate: 'waiting' === state,
    animeFormat: 'anime' === type,
    season: isSeriesLike,
    episode: isSeriesLike,
    timeCode: ['film', 'series', 'anime', 'video'].includes(type),
    source: 'video' === type,
    bookPoint: 'book' === type
  };
}

export function boundedNumber(value, maximum) {
  const raw = String(value || '').trim();
  if (!raw) {
    return 0;
  }

  return Math.min(maximum, Math.max(0, Number.parseInt(raw, 10) || 0));
}

export function durationCodeFromParts(hours, minutes, seconds) {
  const values = [hours, minutes, seconds];
  if (!values.some((value) => '' !== String(value || '').trim())) {
    return '';
  }

  return [
    boundedNumber(hours, 999),
    boundedNumber(minutes, 59),
    boundedNumber(seconds, 59)
  ].map((part) => String(part).padStart(2, '0')).join(':');
}

export function durationPartsFromCode(value) {
  const parts = String(value || '').split(':').map((part) => part.trim());
  const result = { hours: '', minutes: '', seconds: '' };

  if (3 === parts.length) {
    [result.hours, result.minutes, result.seconds] = parts;
  } else if (2 === parts.length) {
    [result.hours, result.minutes] = parts;
  } else if (1 === parts.length && parts[0]) {
    result.minutes = parts[0];
  }

  return result;
}

export function bookPointFromParts(volume, chapter) {
  const parts = [];
  const normalizedVolume = String(volume || '').trim();
  const normalizedChapter = String(chapter || '').trim();

  if (normalizedVolume) {
    parts.push(`Tome ${normalizedVolume}`);
  }

  if (normalizedChapter) {
    parts.push(`chapitre ${normalizedChapter}`);
  }

  return parts.join(', ');
}

export function bookPartsFromPoint(value) {
  const raw = String(value || '');
  const volumeMatch = raw.match(/(?:tome|volume)\s*(\d+)/i);
  const chapterMatch = raw.match(/(?:chapitre|chapter)\s*(\d+)/i);

  return {
    volume: volumeMatch?.[1] || '',
    chapter: chapterMatch?.[1] || ''
  };
}
