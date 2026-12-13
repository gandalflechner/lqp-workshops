// Features are retained in the source and can be re-enabled here later.
export const SITE_FEATURES = Object.freeze({
  designOptions: false,
  speakerRanking: false,
  sourceDownloads: false,
});
export const DEFAULT_THEME = Object.freeze({
  font: 'georgia',
  palette: 'oxygen',
  mode: 'system',
  accent: '#007C78',
  paper: '#FFFFFF',
  fontSize: 17,
  lineHeight: 1.5,
});

// Announcements stay separate from the historical archive and its statistics.
export const UPCOMING_WORKSHOPS = Object.freeze([
  {number: 54, city: 'Erlangen', season: 'Spring', year: 2027},
  {number: 55, city: 'Budapest', season: 'Autumn', year: 2027},
]);
