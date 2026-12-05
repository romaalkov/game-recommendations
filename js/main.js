import { setupHeader, renderCard } from './ui.js';
import { games } from './games.js';
import { initCatalog } from './catalog.js';
import { initPreferences } from './preferences.js';
import { initResults } from './results.js';
import { initFavorites } from './favorites.js';

setupHeader();
const featured = document.querySelector('#featured-grid');
if (featured) featured.replaceChildren(...games.slice(0, 3).map(game => renderCard(game)));
const initializers = { catalog: initCatalog, preferences: initPreferences, recommendations: initResults, favorites: initFavorites };
initializers[document.body.dataset.page]?.();
