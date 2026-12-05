import { genres, platforms, modes } from './games.js';
import { getFavorites, getTheme, saveTheme, toggleFavorite } from './storage.js';

export function fillSelect(select, options) {
  for (const [value, label] of Object.entries(options)) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.append(option);
  }
}

export function setupHeader() {
  const themeButton = document.querySelector('#theme-toggle');
  const menu = document.querySelector('#menu-details');
  const summary = document.querySelector('#menu-toggle');

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeButton.textContent = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';
    themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  applyTheme(getTheme());
  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    if (!saveTheme(next)) window.alert('Тема изменена, но сохранить её не удалось.');
  });

  // Native details opens on click, Enter and Space; JS adds closing behavior.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
}

// Используем DOM-методы и textContent: данные не вставляются как HTML.
function element(tag, className, text = '') {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

export function renderCard(game, { onFavoriteChange, favoritesPage = false } = {}) {
  const card = element('article', 'card');
  card.dataset.gameId = String(game.id);
  const image = element('img', 'card__cover');
  image.src = game.cover;
  image.alt = 'Обложка ' + game.title;
  image.width = 460;
  image.height = 215;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.replaceWith(element('div', 'card__cover card__cover--fallback', game.title));
  }, { once: true });
  const body = element('div', 'card__body');
  body.append(element('h2', 'card__title', game.title));
  const tags = element('div', 'tags');
  for (const genre of game.genres) tags.append(element('span', 'tags__item', genres[genre]));
  body.append(tags, element('p', 'card__description', game.description),
    element('p', 'card__meta', 'Платформы: ' + game.platforms.map(p => platforms[p]).join(', ')),
    element('p', 'card__meta', 'Режимы: ' + game.modes.map(m => modes[m]).join(', ')));
  const actions = element('div', 'actions card__actions');
  const button = element('button', 'button button--outline');
  button.type = 'button';
  function updateButton() {
    const saved = getFavorites().includes(game.id);
    button.textContent = saved ? 'Убрать из избранного' : 'В избранное';
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', button.textContent + ': ' + game.title);
  }
  updateButton();
  button.addEventListener('click', () => {
    if (!toggleFavorite(game.id)) {
      window.alert('Не удалось сохранить изменения в браузере.');
      return;
    }
    updateButton();
    if (onFavoriteChange) onFavoriteChange();
    if (favoritesPage) document.querySelector('#favorites-status').focus();
  });
  const source = element('a', 'card__source', 'Steam ↗');
  source.href = `https://store.steampowered.com/app/${game.id}/`;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  actions.append(button, source);
  body.append(actions);
  card.append(image, body);
  return card;
}
