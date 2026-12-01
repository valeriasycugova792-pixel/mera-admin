// Здесь собираются все данные сайта из JSON-файлов.
// Тексты автоматически «причёсываются»: короткие слова (в, на, и…) не остаются
// в конце строки, а цена не отрывается от знака ₸.
import settingsRaw from './settings.json';
import homeRaw from './home.json';
import menuRaw from './menu.json';
import favoritesRaw from './favorites.json';
import reviewsRaw from './reviews.json';
import galleryRaw from './gallery.json';
import aboutRaw from './about.json';

const NBSP = ' ';
const SHORT_WORDS =
  /(?<=^|[\s«"(—])(в|во|к|ко|с|со|у|о|об|от|до|из|за|на|по|при|про|над|под|без|для|и|а|но|или|да|не|ни|что|как|где|чтобы|если|это|мы|вы)\s+/giu;

export function typo(text) {
  if (typeof text !== 'string' || /^(\/|https?:)/.test(text)) return text;
  return text
    .replace(SHORT_WORDS, `$1${NBSP}`)
    .replace(/\s+—/g, `${NBSP}—`)
    .replace(/(\d)\s+(%|₸|–)/g, `$1${NBSP}$2`)
    .replace(/–\s+(\d)/g, `–${NBSP}$1`);
}

function deepTypo(value) {
  if (Array.isArray(value)) return value.map(deepTypo);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepTypo(v)]));
  }
  return typo(value);
}

// 1400 → «1 400 ₸»
export function formatPrice(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString('ru-RU').replace(/\s/g, NBSP)}${NBSP}₸`;
}

export const settings = deepTypo(settingsRaw);
export const home = deepTypo(homeRaw);
export const menu = deepTypo(menuRaw);
export const favorites = deepTypo(favoritesRaw).items;
export const reviews = deepTypo(reviewsRaw).items;
export const gallery = deepTypo(galleryRaw).items;
export const about = deepTypo(aboutRaw);
