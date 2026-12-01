// Небольшие помощники: даты, статусы акций, подписи
const pad = (n) => String(n).padStart(2, '0');

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fmtDate(iso) {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function fmtDateFull(iso) {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return 'только что';
  if (min < 60) return `${min} мин назад`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} ч назад`;
  const d = Math.round(h / 24);
  return `${d} дн назад`;
}

// Что владелец видит у акции. Статус «Идёт / Скоро / Завершена» считается по датам сам.
export function offerState(offer, today = todayISO()) {
  if (offer.status === 'draft') return { key: 'draft', label: 'Черновик' };
  if (offer.status === 'inactive') return { key: 'off', label: 'Выключена' };
  if (offer.endDate && offer.endDate < today) return { key: 'ended', label: 'Завершена' };
  if (offer.startDate && offer.startDate > today) return { key: 'soon', label: 'Скоро' };
  return { key: 'live', label: 'Идёт' };
}

// «товар/товара/товаров»
export function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

export function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

// Переставляет элемент на соседнюю позицию внутри списка и пересчитывает порядок (1, 2, 3…)
export function moveInList(list, id, dir) {
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = list.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
