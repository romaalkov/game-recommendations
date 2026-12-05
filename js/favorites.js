import { games } from './games.js';
import { getFavorites } from './storage.js';
import { renderCard } from './ui.js';

export function initFavorites() {
  const grid = document.querySelector('#favorites-grid');
  const status = document.querySelector('#favorites-status');
  status.tabIndex = -1;
  function render() {
    const ids = getFavorites();
    const saved = games.filter(game => ids.includes(game.id));
    grid.replaceChildren(...saved.map(game => renderCard(game, { onFavoriteChange: render, favoritesPage: true })));
    status.textContent = `Сохранено игр: ${saved.length}`;
    document.querySelector('#favorites-empty').hidden = saved.length !== 0;
  }
  render();
}
