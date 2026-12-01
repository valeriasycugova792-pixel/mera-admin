import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHead from '../PageHead.jsx';
import MenuItemPanel from './MenuItemPanel.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import { Chips, EmptyState, SearchBox, Segmented, StatusBadge } from '../../ui/misc.jsx';
import { Switch } from '../../ui/fields.jsx';
import { ChevronIcon, CupIcon, PencilIcon, PlusIcon, StarIcon, TrashIcon } from '../../ui/icons.jsx';
import { useData, byOrder } from '../../data/DataContext.jsx';
import { useToast } from '../../ui/Toast.jsx';
import { formatPrice, typo } from '../../../content/index.js';
import { plural } from '../../data/helpers.js';

const SORTS = [
  { value: 'order', label: 'Как на сайте' },
  { value: 'name', label: 'По названию' },
  { value: 'price-asc', label: 'Сначала дешёвые' },
  { value: 'price-desc', label: 'Сначала дорогие' },
];

export default function MenuAdminPage() {
  const { data, saveMenuItem, deleteMenuItem, setMenuStatus, moveMenuItem } = useData();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('all');
  const [onlyFav, setOnlyFav] = useState(false);
  const [sort, setSort] = useState('order');
  const [editing, setEditing] = useState(null); // null | 'new' | позиция
  const [toDelete, setToDelete] = useState(null);

  const { categories, menuItems } = data;

  // быстрые действия с главной: /admin/menu?new=1
  useEffect(() => {
    if (params.get('new')) {
      setEditing('new');
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const catName = (id) => categories.find((c) => c.id === id)?.name || '';
  const favCount = menuItems.filter((m) => m.favorite).length;
  const filtering = q.trim() !== '' || status !== 'all' || onlyFav;
  const canReorder = sort === 'order' && !filtering;

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = menuItems.filter((m) => {
      if (cat !== 'all' && m.categoryId !== cat) return false;
      if (status !== 'all' && m.status !== status) return false;
      if (onlyFav && !m.favorite) return false;
      if (needle && !`${m.name} ${m.description}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    const catOrder = (id) => categories.find((c) => c.id === id)?.order || 99;
    list = list.slice().sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'ru');
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return catOrder(a.categoryId) - catOrder(b.categoryId) || byOrder(a, b);
    });
    return list;
  }, [menuItems, categories, q, cat, status, onlyFav, sort]);

  // при сортировке «как на сайте» показываем группами по категориям, как на сайте
  const groups = useMemo(() => {
    if (sort !== 'order') return [{ id: 'all', name: null, items: visible }];
    return categories
      .slice()
      .sort(byOrder)
      .map((c) => ({ id: c.id, name: c.name, items: visible.filter((m) => m.categoryId === c.id) }))
      .filter((g) => g.items.length);
  }, [visible, categories, sort]);

  const catChips = [
    { value: 'all', label: 'Все', count: menuItems.length },
    ...categories.slice().sort(byOrder).map((c) => ({ value: c.id, label: c.name, count: menuItems.filter((m) => m.categoryId === c.id).length })),
  ];

  const confirmDelete = async () => {
    const item = toDelete;
    setToDelete(null);
    const res = await deleteMenuItem(item.id);
    if (res.ok) {
      toast.success(`«${item.name}» удалена из меню`);
      setEditing(null);
    }
  };

  const toggleFavorite = async (m) => {
    // быстрая звезда в списке: включить можно только если уже есть фото и текст для карточки
    if (!m.favorite && (!m.image?.src || !m.favoriteText.trim())) {
      setEditing(m);
      toast.info('Для избранной позиции нужны фото и текст: заполните их и нажмите «Сохранить»');
      return;
    }
    const res = await saveMenuItem({ ...m, favorite: !m.favorite });
    if (res.ok) toast.success(m.favorite ? `«${m.name}» убрана из избранного` : `«${m.name}» теперь в избранном на главной`);
  };

  const changeStatus = async (m) => {
    const next = m.status === 'active' ? 'hidden' : 'active';
    const res = await setMenuStatus(m.id, next);
    if (res.ok) toast.success(next === 'hidden' ? `«${m.name}» скрыта с сайта` : `«${m.name}» снова на сайте`);
  };

  return (
    <>
      <PageHead
        eyebrow="Раздел 01"
        title="Меню"
        accent="кофейни"
        text="Меняйте цены и описания, добавляйте новинки и скрывайте то, чего сегодня нет"
      >
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon /> Добавить позицию
        </button>
      </PageHead>

      <section className="adm-surface adm-toolbar" aria-label="Поиск и фильтры">
        <SearchBox value={q} onChange={setQ} placeholder="Найти позицию…" />
        <Chips items={catChips} value={cat} onChange={setCat} label="Категория" />
        <div className="adm-toolbar__row">
          <div className="adm-fgroup">
            <span id="status-label">Статус</span>
            <Segmented
              label="Статус"
              value={status}
              onChange={setStatus}
              items={[
                { value: 'all', label: 'Все', count: menuItems.length },
                { value: 'active', label: 'На сайте', count: menuItems.filter((m) => m.status === 'active').length },
                { value: 'hidden', label: 'Скрыты', count: menuItems.filter((m) => m.status === 'hidden').length },
              ]}
            />
          </div>
          <div className="adm-fgroup adm-sort-chips">
            <span>Порядок</span>
            <Chips label="Порядок" value={sort} onChange={setSort} items={SORTS.map((x) => ({ value: x.value, label: x.label }))} />
          </div>
          <label className="adm-sel adm-sort-select">
            <span>Порядок</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <div className="adm-fgroup">
            <span>Избранное</span>
            <button type="button" className={`adm-chip adm-chip--star${onlyFav ? ' is-on' : ''}`} aria-pressed={onlyFav} onClick={() => setOnlyFav((v) => !v)}>
              <StarIcon filled={onlyFav} /> Только избранные <span className="adm-chip__n">{favCount}</span>
            </button>
          </div>
        </div>
      </section>

      {!canReorder && sort === 'order' && (
        <p className="adm-hintline">Стрелки порядка появятся, когда уберёте поиск и фильтры</p>
      )}
      {sort !== 'order' && <p className="adm-hintline">Чтобы менять порядок позиций, выберите «Как на сайте»</p>}

      {visible.length === 0 ? (
        <EmptyState
          title={menuItems.length === 0 ? 'В меню пока ничего нет' : 'Ничего не нашлось'}
          text={menuItems.length === 0 ? 'Добавьте первую позицию' : 'Попробуйте изменить поиск или убрать фильтры'}
          action={
            menuItems.length === 0 ? (
              <button className="btn btn--primary" onClick={() => setEditing('new')}>
                <PlusIcon /> Добавить позицию
              </button>
            ) : (
              <button
                className="btn btn--soft"
                onClick={() => {
                  setQ('');
                  setCat('all');
                  setStatus('all');
                  setOnlyFav(false);
                }}
              >
                Сбросить фильтры
              </button>
            )
          }
        />
      ) : (
        groups.map((g) => (
          <section key={g.id} className="adm-group" aria-label={g.name || 'Позиции'}>
            {g.name && (
              <header className="adm-group__head">
                <h2>{g.name}</h2>
                <span>
                  {g.items.length} {plural(g.items.length, 'позиция', 'позиции', 'позиций')}
                </span>
              </header>
            )}
            <ul className="adm-list adm-surface">
              {g.items.map((m, i) => (
                <li key={m.id} className={`adm-item${m.status === 'hidden' ? ' is-hidden' : ''}`}>
                  <div className="adm-item__thumb" aria-hidden="true">
                    <CupIcon />
                  </div>
                  <div className="adm-item__main">
                    <b>
                      {m.name}
                      {m.status === 'hidden' && <StatusBadge tone="muted">Скрыта</StatusBadge>}
                    </b>
                    <small>{typo(m.description) || 'Без описания'}</small>
                    {sort !== 'order' && <em>{catName(m.categoryId)}</em>}
                  </div>
                  <div className="adm-item__price">{formatPrice(m.price)}</div>
                  <button
                    type="button"
                    className={`adm-star${m.favorite ? ' is-on' : ''}`}
                    onClick={() => toggleFavorite(m)}
                    aria-pressed={m.favorite}
                    aria-label={m.favorite ? `Убрать «${m.name}» из избранного` : `Добавить «${m.name}» в избранное`}
                    title={m.favorite ? 'В избранном на главной' : 'Добавить в избранное'}
                  >
                    <StarIcon filled={m.favorite} />
                  </button>
                  <div className="adm-item__switch">
                    <Switch compact checked={m.status === 'active'} onChange={() => changeStatus(m)} label={`Показывать «${m.name}» на сайте`} />
                  </div>
                  {canReorder && (
                    <div className="adm-item__move">
                      <button type="button" className="adm-iconbtn" disabled={i === 0} onClick={() => moveMenuItem(m.id, -1)} aria-label={`Поднять «${m.name}» выше`}>
                        <ChevronIcon dir="up" />
                      </button>
                      <button type="button" className="adm-iconbtn" disabled={i === g.items.length - 1} onClick={() => moveMenuItem(m.id, 1)} aria-label={`Опустить «${m.name}» ниже`}>
                        <ChevronIcon dir="down" />
                      </button>
                    </div>
                  )}
                  <div className="adm-item__act">
                    <button type="button" className="adm-iconbtn" onClick={() => setEditing(m)} aria-label={`Изменить «${m.name}»`} title="Изменить">
                      <PencilIcon />
                    </button>
                    <button type="button" className="adm-iconbtn adm-iconbtn--danger" onClick={() => setToDelete(m)} aria-label={`Удалить «${m.name}»`} title="Удалить">
                      <TrashIcon />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {editing && (
        <MenuItemPanel
          key={editing === 'new' ? 'new' : editing.id}
          item={editing === 'new' ? null : editing}
          categories={categories.slice().sort(byOrder)}
          defaultCategory={cat !== 'all' ? cat : undefined}
          favoritesCount={favCount}
          onSave={saveMenuItem}
          onDelete={(item) => setToDelete(item)}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        danger
        title={`Удалить «${toDelete?.name}»?`}
        text="Позиция исчезнет из меню, а если она нужна временно, лучше её скрыть: тогда её можно вернуть одним нажатием"
        confirmLabel="Удалить"
        cancelLabel="Оставить"
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
