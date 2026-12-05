import test from 'node:test';
import assert from 'node:assert/strict';
import { getPreferences, savePreferences, getFavorites, toggleFavorite, getTheme, saveTheme } from '../js/storage.js';

const data = new Map();
Object.defineProperty(globalThis, "localStorage", { configurable: true, writable: true, value: {
  getItem: key => data.has(key) ? data.get(key) : null,
  setItem: (key, value) => data.set(key, value)
}});

test('Тема по умолчанию светлая; изменение сохраняется', () => {
  data.clear();
  assert.equal(getTheme(), 'light');
  assert.equal(saveTheme('dark'), true);
  assert.equal(getTheme(), 'dark');
});

test('Предпочтения сохраняются и восстанавливаются', () => {
  data.clear();
  const selected = { genres: ['puzzle'], platform: 'pc', mode: 'coop' };
  assert.equal(savePreferences(selected), true);
  assert.deepEqual(getPreferences(), selected);
});

test('Добавление и удаление избранного сохраняет уникальность', () => {
  data.clear();
  assert.deepEqual(getFavorites(), []);
  assert.equal(toggleFavorite(620), true);
  assert.equal(toggleFavorite(590380), true);
  assert.deepEqual(getFavorites(), [620, 590380]);
  assert.equal(toggleFavorite(620), true);
  assert.deepEqual(getFavorites(), [590380]);
});

test('Повреждённые данные заменяются безопасными значениями', () => {
  data.clear();
  data.set('gamematch.favorites', '{invalid}');
  data.set('gamematch.preferences', '{invalid}');
  data.set('gamematch.theme', '"invalid"');
  assert.deepEqual(getFavorites(), []);
  assert.equal(getPreferences(), null);
  assert.equal(getTheme(), 'light');
});

test('При недоступном localStorage чтение безопасно, запись возвращает false', () => {
  const prior = globalThis.localStorage;
  globalThis.localStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
  try {
    assert.deepEqual(getFavorites(), []);
    assert.equal(getTheme(), 'light');
    assert.equal(saveTheme('dark'), false);
    assert.equal(savePreferences({}), false);
    assert.equal(toggleFavorite(620), false);
  } finally { globalThis.localStorage = prior; }
});
test('Предпочтения из предыдущей версии автоматически переводятся на ПК', () => {
  data.clear();
  savePreferences({ genres: ['puzzle'], platform: 'windows', mode: 'coop' });
  assert.deepEqual(getPreferences(), { genres: ['puzzle'], platform: 'pc', mode: 'coop' });
});
