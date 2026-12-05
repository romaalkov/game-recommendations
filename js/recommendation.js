import { genres, platforms, modes } from './games.js';

// Анкета действительна только при наличии жанров, платформы и режима.
export function isValidPreferences(p) {
  return Boolean(p && Array.isArray(p.genres) && p.genres.length > 0 &&
    p.genres.every(g => Object.hasOwn(genres, g)) &&
    Object.hasOwn(platforms, p.platform) && Object.hasOwn(modes, p.mode));
}

// Отбрасываем несовместимые платформы и игры без совпадения жанра.
// Режим влияет на порядок, но не исключает другие игры.
export function recommend(games, p) {
  if (!isValidPreferences(p)) return [];
  return games.flatMap(game => {
    if (!game.platforms.includes(p.platform)) return [];
    const matchedGenres = game.genres.filter(g => p.genres.includes(g));
    if (!matchedGenres.length) return [];
    const matchedMode = game.modes.includes(p.mode);
    return [{ game, matchedGenres, matchedMode, score: 3 + 2 + Number(matchedMode) }];
  }).sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title, 'en'));
}

export function filterGames(games, { query = '', genre = '', platform = '' } = {}) {
  const q = query.trim().toLowerCase();
  return games.filter(game =>
    game.title.toLowerCase().includes(q) &&
    (!genre || game.genres.includes(genre)) &&
    (!platform || game.platforms.includes(platform))
  );
}
