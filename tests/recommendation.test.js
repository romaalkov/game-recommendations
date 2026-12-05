import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { games, genres, platforms, modes } from '../js/games.js';
import { filterGames, recommend, isValidPreferences } from '../js/recommendation.js';

test('100 игр, уникальные id, корректные справочники и локальные обложки', () => {
  assert.equal(games.length, 100);
  assert.equal(new Set(games.map(g => g.id)).size, 100);
  for (const game of games) {
    assert.ok(game.genres.every(g => Object.hasOwn(genres, g)));
    assert.ok(game.platforms.every(p => Object.hasOwn(platforms, p)));
    assert.ok(game.modes.every(m => Object.hasOwn(modes, m)));
    assert.ok(existsSync(new URL('../'+game.cover, import.meta.url)));
  }
});
test('Поиск учитывает регистр и пробелы', () => {
  assert.deepEqual(filterGames(games, { query: ' portal ' }).map(g => g.title), ['Portal 2']);
});
test('Каталог фильтрует по жанру и консоли', () => {
  const filtered = filterGames(games, { genre: 'strategy', platform: 'xbox' });
  assert.ok(filtered.length > 0 && filtered.length < games.length);
  assert.ok(filtered.every(g => g.genres.includes('strategy') && g.platforms.includes('xbox')));
  assert.equal(filterGames(games, { query: '!!!!' }).length, 0);
});
test('Анкета с пустыми жанрами, неизвестной или старой ОС недействительна', () => {
  assert.equal(isValidPreferences({ genres: [], platform: 'pc', mode: 'solo' }), false);
  assert.equal(isValidPreferences({ genres: ['puzzle'], platform: 'windows', mode: 'solo' }), false);
  assert.equal(isValidPreferences({ genres: ['puzzle'], platform: 'unknown', mode: 'solo' }), false);
  assert.deepEqual(recommend(games, null), []);
});
test('Совпадающий режим повышает внутреннюю оценку, сортировка корректна', () => {
  const results = recommend(games, { genres: ['puzzle'], platform: 'pc', mode: 'coop' });
  assert.equal(results.find(r => r.game.title === 'Portal 2').score, 6);
  assert.equal(results.find(r => r.game.title === 'Into the Breach').score, 5);
  assert.ok(results.every(r => r.game.platforms.includes('pc') && r.matchedGenres.includes('puzzle')));
  assert.ok(results.findIndex(r => r.game.title === 'Portal 2') < results.findIndex(r => r.game.title === 'Into the Breach'));
});
test('Несовместимая платформа исключается', () => {
  const results = recommend(games, { genres: ['shooter'], platform: 'ps', mode: 'multi' });
  assert.ok(!results.some(r => r.game.title === 'Counter-Strike 2'));
  assert.ok(results.every(r => r.game.platforms.includes('ps')));
});
test('Нет совпадений — пустой массив', () => {
  assert.deepEqual(recommend(games, { genres: ['moba'], platform: 'xbox', mode: 'multi' }), []);
});
test('При равных баллах сортировка по названию', () => {
  const results = recommend(games, { genres: ['strategy'], platform: 'pc', mode: 'solo' });
  for (const score of [5,6]) {
    const titles = results.filter(r => r.score === score).map(r => r.game.title);
    assert.deepEqual(titles, [...titles].sort((a,b) => a.localeCompare(b, 'en')));
  }
});
