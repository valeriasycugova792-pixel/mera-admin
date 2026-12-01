import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHead from './PageHead.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { ArrowIcon, ImageIcon, PlusIcon, TagIcon } from '../ui/icons.jsx';
import { useData } from '../data/DataContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { offerState, plural, timeAgo } from '../data/helpers.js';
import { SEO_LIMITS } from '../data/schemas.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

const ENTITY = { menu: 'Меню', gallery: 'Галерея', offers: 'Акции', cashback: 'Cashback', seo: 'SEO' };
const ACTION = { create: 'добавлено', update: 'изменено', delete: 'удалено', hide: 'скрыто', show: 'показано' };

export default function DashboardPage() {
  const { data, resetAll } = useData();
  const toast = useToast();
  const [askReset, setAskReset] = useState(false);

  const { menuItems, galleryImages, offers, seoPages, activity } = data;
  const activeItems = menuItems.filter((m) => m.status === 'active').length;
  const hiddenItems = menuItems.length - activeItems;
  const favs = menuItems.filter((m) => m.favorite).length;
  const shownPhotos = galleryImages.filter((g) => g.status === 'active').length;
  const hiddenPhotos = galleryImages.length - shownPhotos;
  const states = offers.map((o) => ({ o, st: offerState(o) }));
  const live = states.filter((x) => x.st.key === 'live').length;
  const soon = states.filter((x) => x.st.key === 'soon').length;

  // «Стоит поправить»: только то, что реально требует внимания
  const notes = [];
  if (favs > 3) notes.push({ to: '/admin/menu', text: `Избранных позиций ${favs}, а блок на сайте рассчитан на 3: оставьте лучшие` });
  if (favs === 0) notes.push({ to: '/admin/menu', text: 'Нет избранных позиций: блок «Наши фавориты» на главной будет пустым' });
  states
    .filter((x) => x.st.key === 'ended')
    .forEach(({ o }) => notes.push({ to: '/admin/offers', text: `Акция «${o.title}» завершилась: удалите её или продлите даты` }));
  seoPages.forEach((p) => {
    if (p.title.length > SEO_LIMITS.title.max || p.description.length > SEO_LIMITS.description.max)
      notes.push({ to: '/admin/seo', text: `У страницы «${p.label}» слишком длинный текст для поиска` });
  });

  const stats = [
    { to: '/admin/menu', n: activeItems, label: plural(activeItems, 'позиция в меню', 'позиции в меню', 'позиций в меню'), note: hiddenItems ? `скрыто: ${hiddenItems}` : '' },
    { to: '/admin/menu', n: favs, label: plural(favs, 'избранная', 'избранные', 'избранных'), note: '' },
    { to: '/admin/offers', n: live, label: plural(live, 'акция идёт', 'акции идут', 'акций идёт'), note: soon ? `скоро: ${soon}` : '' },
    { to: '/admin/gallery', n: shownPhotos, label: 'фото в галерее', note: hiddenPhotos ? `скрыто: ${hiddenPhotos}` : '' },
  ];

  const sections = [
    { to: '/admin/menu', title: 'Меню', text: `${menuItems.length} ${plural(menuItems.length, 'позиция', 'позиции', 'позиций')}: цены, описания, избранное для главной` },
    { to: '/admin/gallery', title: 'Галерея', text: `${galleryImages.length} фото: добавить, подписать, поменять порядок` },
    { to: '/admin/offers', title: 'Акции', text: `${offers.length} ${plural(offers.length, 'акция', 'акции', 'акций')} и бонусная программа Cashback` },
    { to: '/admin/seo', title: 'SEO', text: `${seoPages.length} страницы: как сайт выглядит в поиске Google` },
  ];

  return (
    <>
      <section className="adm-hero">
        <div className="adm-hello">
          <PageHead eyebrow="Панель управления" title={greeting()} text="Здесь вы обновляете то, что меняется чаще всего: меню, фотографии и акции" />
        </div>

        <div className="adm-actions">
          <Link className="btn btn--primary" to="/admin/menu?new=1">
            <PlusIcon /> Добавить позицию
          </Link>
          <Link className="btn btn--soft" to="/admin/gallery?new=1">
            <ImageIcon /> Загрузить фото
          </Link>
          <Link className="btn btn--soft" to="/admin/offers?new=1">
            <TagIcon /> Создать акцию
          </Link>
        </div>

        <div className="adm-stats" role="group" aria-label="Сводка по сайту">
          {stats.map((s) => (
            <Link className="adm-stat" to={s.to} key={s.label}>
              <b>{s.n}</b>
              <span>{s.label}</span>
              {s.note && <small>{s.note}</small>}
              <ArrowIcon className="adm-stat__arrow" />
            </Link>
          ))}
        </div>
      </section>

      {notes.length > 0 && (
        <section className="adm-notes" aria-label="Требует внимания">
          <h2>Стоит поправить</h2>
          <ul>
            {notes.map((n, i) => (
              <li key={i}>
                <Link to={n.to}>
                  {n.text} <ArrowIcon />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="adm-rows" aria-label="Разделы админки">
        {sections.map((s, i) => (
          <li key={s.to}>
            <Link className="adm-row" to={s.to}>
              <span className="adm-row__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="adm-row__body">
                <b>{s.title}</b>
                <small>{s.text}</small>
              </span>
              <ArrowIcon className="adm-row__arrow" />
            </Link>
          </li>
        ))}
      </ul>

      <section className="adm-recent" aria-label="Последние изменения">
        <h2>Последние изменения</h2>
        <p className="adm-recent__lead">Журнал правок: что и когда вы меняли в админке, чтобы ничего не потерять</p>
        {activity.length === 0 ? (
          <p className="adm-recent__empty">Пока изменений нет, когда вы что-то поменяете, это появится здесь</p>
        ) : (
          <ul>
            {activity.slice(0, 6).map((a) => (
              <li key={a.id}>
                <span>
                  <b>{a.label || ENTITY[a.entity]}</b> — {ACTION[a.action]}
                </span>
                <small>
                  {ENTITY[a.entity]} · {timeAgo(a.at)}
                </small>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="adm-linkbtn" onClick={() => setAskReset(true)}>
          Вернуть демо-данные
        </button>
      </section>

      <ConfirmDialog
        open={askReset}
        danger
        title="Вернуть демо-данные?"
        text="Все ваши правки в админке будут стёрты, и вернётся исходное меню, фото и акции-примеры, а на сайт это никак не влияет"
        confirmLabel="Вернуть"
        cancelLabel="Отмена"
        onCancel={() => setAskReset(false)}
        onConfirm={async () => {
          setAskReset(false);
          await resetAll();
          toast.success('Демо-данные восстановлены');
        }}
      />
    </>
  );
}
