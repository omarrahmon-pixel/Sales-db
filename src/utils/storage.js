const KEY = 'salesdash_v1';

export function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function getAllEntries() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function getEntry(date) {
  return getAllEntries()[date] || null;
}

export function saveEntry(date, patch) {
  const all = getAllEntries();
  all[date] = { ...(all[date] || {}), ...patch };
  localStorage.setItem(KEY, JSON.stringify(all));
  return all[date];
}

export function getLastNEntries(n) {
  const all = getAllEntries();
  return Object.entries(all)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-n)
    .map(([date, data]) => ({ date, ...data }));
}

export function getWeekEntries() {
  const all = getAllEntries();
  const today = new Date();
  const day = today.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - diff);

  const entries = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const ds = d.toISOString().slice(0, 10);
    if (all[ds]) entries.push({ date: ds, ...all[ds] });
  }
  return entries;
}

export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const date = new Date(+y, +m - 1, +d);
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}
