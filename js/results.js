import { games, genres, platforms, modes } from './games.js';
import { getPreferences } from './storage.js';
import { isValidPreferences, recommend } from './recommendation.js';
import { renderCard } from './ui.js';

export function initResults() {
  const p = getPreferences();
  if (!isValidPreferences(p)) {
    document.querySelector('#no-preferences').hidden = false;
    return;
  }
  document.querySelector('#results-content').hidden = false;
  document.querySelector('#preferences-summary').textContent =
    `Жанры: ${p.genres.map(g => genres[g]).join(', ')}. Платформа: ${platforms[p.platform]}. Режим: ${modes[p.mode]}.`;
  const results = recommend(games, p);
  document.querySelector('#recommendations-status').textContent = `Подходящих игр: ${results.length}`;
  document.querySelector('#recommendations-grid').replaceChildren(...results.map(result => renderCard(result.game)));
  document.querySelector('#recommendations-empty').hidden = results.length !== 0;
}
