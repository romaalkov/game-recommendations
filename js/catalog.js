import { games, genres, platforms } from './games.js';
import { filterGames } from './recommendation.js';
import { fillSelect, renderCard } from './ui.js';

export function initCatalog() {
  const form = document.querySelector('#catalog-filter');
  const search = document.querySelector('#search');
  const genre = document.querySelector('#genre');
  const platform = document.querySelector('#platform');
  const grid = document.querySelector('#catalog-grid');
  const status = document.querySelector('#catalog-status');
  const empty = document.querySelector('#catalog-empty');
  const more = document.querySelector('#show-more');
  const pagination = document.querySelector('#catalog-pagination');
  const pageSize = 18;
  let limit = pageSize;

  fillSelect(genre, genres);
  fillSelect(platform, platforms);

  function render() {
    const filtered = filterGames(games, { query: search.value, genre: genre.value, platform: platform.value });
    grid.replaceChildren(...filtered.slice(0, limit).map(game => renderCard(game)));
    pagination.hidden = filtered.length <= limit;
    status.textContent = `Найдено игр: ${filtered.length} из ${games.length}`;
    empty.hidden = filtered.length !== 0;
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', () => { limit = pageSize; render(); });
  form.addEventListener('reset', () => { limit = pageSize; setTimeout(render, 0); });
  more.addEventListener('click', () => { limit += pageSize; render(); });
  render();
}
