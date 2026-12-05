import { genres, platforms } from './games.js';
import { getPreferences, savePreferences } from './storage.js';
import { isValidPreferences } from './recommendation.js';
import { fillSelect } from './ui.js';

export function initPreferences() {
  const form = document.querySelector('#preferences-form');
  const options = document.querySelector('#genre-options');
  const platform = document.querySelector('#preferred-platform');
  const mode = document.querySelector('#preferred-mode');
  const genreError = document.querySelector('#genre-error');
  const saveError = document.querySelector('#save-error');

  for (const [value, name] of Object.entries(genres)) {
    const label = document.createElement('label');
    label.className = 'form__choice';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'genres';
    input.value = value;
    label.append(input, document.createTextNode(name));
    options.append(label);
  }
  fillSelect(platform, platforms);

  const stored = getPreferences();
  if (isValidPreferences(stored)) {
    for (const input of options.querySelectorAll('input')) input.checked = stored.genres.includes(input.value);
    platform.value = stored.platform;
    mode.value = stored.mode;
  }
  options.addEventListener('change', () => {
    if (options.querySelector('input:checked')) genreError.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const preferences = { genres: values.getAll('genres'), platform: values.get('platform'), mode: values.get('mode') };
    genreError.hidden = preferences.genres.length !== 0;
    saveError.hidden = true;
    if (!isValidPreferences(preferences)) {
      options.querySelector('input').focus();
      return;
    }
    if (!savePreferences(preferences)) {
      saveError.hidden = false;
      return;
    }
    window.location.href = 'recommendations.html';
  });
}
