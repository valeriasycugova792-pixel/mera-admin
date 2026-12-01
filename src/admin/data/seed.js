// Стартовые данные админки. Берутся из РЕАЛЬНЫХ файлов сайта (src/content/*.json),
// чтобы в админке было настоящее меню, настоящие фото и настоящие тексты.
// Акций на сайте пока нет, поэтому две акции ниже — просто примеры, их можно удалить.
import menuRaw from '../../content/menu.json';
import favoritesRaw from '../../content/favorites.json';
import galleryRaw from '../../content/gallery.json';
import homeRaw from '../../content/home.json';
import settingsRaw from '../../content/settings.json';

// Все фото сайта, которые можно выбрать вместо загрузки своего (без аватаров гостей)
export const SITE_IMAGES = [
  '/images/latte.jpg',
  '/images/latte2.jpg',
  '/images/iced.jpg',
  '/images/iced-wide.jpg',
  '/images/matcha.jpg',
  '/images/croissant.jpg',
  '/images/croissant2.jpg',
  '/images/fav-croissant.jpg',
  '/images/cheesecake.jpg',
  '/images/fav-cheese.jpg',
  '/images/tm1.jpg',
  '/images/tm2.jpg',
  '/images/tm3.jpg',
  '/images/cafe.jpg',
  '/images/interior.jpg',
  '/images/vitrine.jpg',
  '/images/family.jpg',
  '/images/g1.jpg',
  '/images/g2.jpg',
  '/images/g3.jpg',
  '/images/g4.jpg',
  '/images/g5.jpg',
  '/images/g6.jpg',
  '/images/g7.jpg',
];

// Страницы сайта, на которые может вести кнопка акции
export const LINK_OPTIONS = [
  { value: '/menu', label: 'Страница «Меню»' },
  { value: '/#contacts', label: 'Контакты на главной' },
  { value: '/', label: 'Главная страница' },
  { value: '/about', label: 'Страница «О кофейне»' },
];

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const shift = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
};

export function createSeed() {
  const favorites = favoritesRaw.items;

  const categories = menuRaw.categories.map((c, i) => ({ id: c.id, name: c.name, order: i + 1 }));

  // Позиции меню. Избранные на сайте (favorites.json) связываем с позициями меню по названию.
  const menuItems = [];
  let n = 0;
  menuRaw.categories.forEach((cat) => {
    cat.items.forEach((it, idx) => {
      n += 1;
      const fav = favorites.find((f) => f.title === it.name || f.title.toLowerCase().includes(it.name.toLowerCase()));
      menuItems.push({
        id: `menu_${String(n).padStart(3, '0')}`,
        categoryId: cat.id,
        name: fav ? fav.title : it.name, // «Круассан» в меню = «Миндальный круассан» в избранном
        description: it.description || '',
        price: it.price,
        status: 'active',
        order: idx + 1,
        favorite: !!fav,
        favoriteText: fav ? fav.text : '',
        image: fav ? { src: fav.image, alt: fav.imageAlt } : null,
        updatedAt: new Date().toISOString(),
      });
    });
  });

  const galleryImages = galleryRaw.items.map((g, i) => ({
    id: `gal_${String(i + 1).padStart(3, '0')}`,
    image: { src: g.image, alt: g.alt },
    caption: `Фото ${i + 1}`,
    status: 'active',
    order: i + 1,
  }));

  const offers = [
    {
      id: 'offer_001',
      title: 'Матча и круассан',
      shortText: 'Яркая матча и свежий круассан по специальной цене',
      terms: 'Действует ежедневно в часы работы кофейни (пример акции: измените или удалите её)',
      image: { src: '/images/offer-matcha.jpg', alt: 'Матча' },
      price: 2600,
      discountPercent: null,
      startDate: shift(-3),
      endDate: shift(25),
      status: 'active',
      ctaLabel: 'Смотреть меню',
      ctaUrl: '/menu',
      order: 1,
    },
    {
      id: 'offer_002',
      title: 'Десерт дня со скидкой',
      shortText: 'Каждое утро новый десерт, а к кофе скидка',
      terms: 'Пример акции в черновике: пока не показывается на сайте',
      image: { src: '/images/offer-cheesecake.jpg', alt: 'Чизкейк' },
      price: null,
      discountPercent: 15,
      startDate: shift(7),
      endDate: shift(37),
      status: 'draft',
      ctaLabel: 'Найти нас',
      ctaUrl: '/#contacts',
      order: 2,
    },
  ];

  const c = homeRaw.cashback;
  const cashback = {
    enabled: true,
    percent: c.percent,
    title: c.title,
    text: c.text,
    button: c.button,
    image: { src: '/images/cashback-pack.png', alt: c.imageAlt },
  };

  const s = settingsRaw;
  const seoPages = [
    {
      id: 'home',
      path: '/',
      label: 'Главная',
      title: `${s.brand} — кофейня на ${s.address}`,
      description: `${s.brand} — кофейня на ${s.address}. Свежий кофе, матча, выпечка и уютная атмосфера. Ежедневно ${s.hours}.`,
    },
    {
      id: 'menu',
      path: '/menu',
      label: 'Меню',
      title: `Меню — ${s.brand}`,
      description: `Меню кофейни ${s.brand}: кофе, чай и матча, другие напитки и десерты. Цены в тенге.`,
    },
    {
      id: 'about',
      path: '/about',
      label: 'О кофейне',
      title: `О кофейне — ${s.brand}`,
      description: `История кофейни ${s.brand} на ${s.address}: во что мы верим и какой хотим видеть каждую вашу паузу.`,
    },
  ];

  return { version: 2, categories, menuItems, galleryImages, offers, cashback, seoPages, activity: [] };
}
