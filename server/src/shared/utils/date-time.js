const DEFAULT_TIME_ZONE = 'Asia/Jakarta';

export const formatDateTime = (value) => {
  if (!value) return null;

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: DEFAULT_TIME_ZONE,
  }).format(new Date(value));
};

export const formatDate = (value) => {
  if (!value) return null;

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeZone: DEFAULT_TIME_ZONE,
  }).format(new Date(value));
};

export const formatTime = (value) => {
  if (!value) return null;

  return new Intl.DateTimeFormat('id-ID', {
    timeStyle: 'short',
    timeZone: DEFAULT_TIME_ZONE,
  }).format(new Date(value));
};
