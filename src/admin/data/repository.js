// Хранилище админки. СЕЙЧАС данные лежат в localStorage этого браузера.
// Остальной интерфейс обращается только к load / save / reset, поэтому при подключении
// настоящей базы данных меняется только этот файл, а экраны остаются как есть.
import { createSeed } from './seed.js';

const KEY = 'mera_admin_v1';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function load() {
  await wait(350); // имитация загрузки с сервера
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data?.version === 2) return data;
    }
  } catch {
    /* повреждённые данные — начинаем с демо-данных */
  }
  const seed = createSeed();
  await save(seed).catch(() => {});
  return seed;
}

// Бросает ошибку, если в браузере закончилось место (обычно из-за больших фото)
export async function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export async function reset() {
  const seed = createSeed();
  await save(seed);
  return seed;
}
