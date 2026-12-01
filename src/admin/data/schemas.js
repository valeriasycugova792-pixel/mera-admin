// Проверка форм. Каждая функция возвращает объект ошибок: { поле: 'Понятное сообщение' }.
// Пустой объект = всё хорошо.

export function validateMenuItem(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Введите название';
  else if (v.name.trim().length > 60) e.name = 'Название слишком длинное (до 60 символов)';
  if (v.description.length > 120) e.description = 'Описание слишком длинное (до 120 символов)';
  const price = Number(v.price);
  if (v.price === '' || v.price === null || Number.isNaN(price)) e.price = 'Укажите цену';
  else if (price < 0) e.price = 'Цена не может быть отрицательной';
  else if (!Number.isInteger(price)) e.price = 'Цена — целое число, без копеек';
  if (!v.categoryId) e.categoryId = 'Выберите категорию';
  if (v.favorite) {
    if (!v.image?.src) e.image = 'Для избранной позиции нужно фото: оно показывается на главной';
    if (!v.favoriteText.trim()) e.favoriteText = 'Напишите короткий текст для карточки на главной';
    else if (v.favoriteText.length > 140) e.favoriteText = 'Текст слишком длинный (до 140 символов)';
  }
  return e;
}

export function validatePhoto(v) {
  const e = {};
  if (!v.image?.src) e.image = 'Выберите или загрузите фото';
  if (!v.caption.trim()) e.caption = 'Добавьте подпись: она нужна вам, чтобы не путаться';
  if (!v.image?.alt?.trim()) e.alt = 'Опишите, что на фото: это нужно людям с плохим зрением и поисковикам';
  return e;
}

export function validateOffer(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Введите название акции';
  if (!v.shortText.trim()) e.shortText = 'Добавьте короткое описание';
  else if (v.shortText.length > 140) e.shortText = 'Слишком длинно (до 140 символов)';
  if (!v.image?.src) e.image = 'Добавьте фото акции';
  if (v.price !== '' && v.price !== null) {
    const p = Number(v.price);
    if (Number.isNaN(p) || p < 0) e.price = 'Цена должна быть числом, не меньше нуля';
  }
  if (v.discountPercent !== '' && v.discountPercent !== null) {
    const d = Number(v.discountPercent);
    if (Number.isNaN(d) || d < 1 || d > 99) e.discountPercent = 'Скидка — от 1 до 99 процентов';
  }
  if (!v.startDate) e.startDate = 'Укажите дату начала';
  if (!v.endDate) e.endDate = 'Укажите дату окончания';
  else if (v.startDate && v.endDate < v.startDate) e.endDate = 'Окончание не может быть раньше начала';
  if (v.ctaLabel.trim() && !v.ctaUrl) e.ctaUrl = 'Выберите, куда ведёт кнопка';
  return e;
}

export function validateCashback(v) {
  const e = {};
  const p = Number(v.percent);
  if (v.percent === '' || Number.isNaN(p) || p < 1 || p > 100) e.percent = 'Процент — число от 1 до 100';
  if (!v.text.trim()) e.text = 'Добавьте описание программы';
  if (!v.button.trim()) e.button = 'Введите текст кнопки';
  return e;
}

// Не ошибка, а подсказка: в тексте написан один процент, а в настройке другой
export function cashbackTextWarning(v) {
  const found = (v.text.match(/(\d+)\s?%/g) || []).map((m) => parseInt(m, 10));
  if (found.length && !found.includes(Number(v.percent))) {
    return `В тексте написано ${found[0]}%, а процент выше — ${v.percent}%, проверьте, что они совпадают`;
  }
  return '';
}

export const SEO_LIMITS = {
  title: { min: 10, max: 60 },
  description: { min: 70, max: 160 },
};

export function seoLevel(kind, len) {
  const { min, max } = SEO_LIMITS[kind];
  if (len === 0) return { level: 'bad', hint: 'Пока пусто — поисковик возьмёт текст сам, и он может быть неудачным' };
  if (len < min) return { level: 'warn', hint: `Коротковато: лучше от ${min} символов` };
  if (len > max) return { level: 'warn', hint: `Длинновато: после ${max} символов Google обрежет текст` };
  return { level: 'ok', hint: 'Отличная длина' };
}
