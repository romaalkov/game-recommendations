// Данные остаются в браузере. Обрабатываем повреждённые записи и запрет хранения.
const keys = { preferences: 'gamematch.preferences', favorites: 'gamematch.favorites', theme: 'gamematch.theme' };

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function getPreferences() {
  const value = read(keys.preferences, null);
  if (value && ['windows', 'mac', 'linux'].includes(value.platform)) {
    return { ...value, platform: 'pc' };
  }
  return value;
}
export function savePreferences(value) {
  return write(keys.preferences, value);
}
export function getFavorites() {
  const ids = read(keys.favorites, []);
  return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
}
export function toggleFavorite(id) {
  const ids = new Set(getFavorites());
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  return write(keys.favorites, [...ids]);
}
export function getTheme() {
  return read(keys.theme, 'light') === 'dark' ? 'dark' : 'light';
}
export function saveTheme(value) {
  return write(keys.theme, value);
}
