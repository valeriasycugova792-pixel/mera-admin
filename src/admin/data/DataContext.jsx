import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as repo from './repository.js';
import { moveInList, uid } from './helpers.js';
import { useToast } from '../ui/Toast.jsx';

// Все данные админки и все действия над ними (добавить, изменить, удалить, переставить).
// Экраны ничего не знают про localStorage — они только вызывают эти функции.
const DataContext = createContext(null);

const byOrder = (a, b) => a.order - b.order;
const renumber = (list) => list.map((x, i) => ({ ...x, order: i + 1 }));

export function DataProvider({ children }) {
  const toast = useToast();
  const [state, setState] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    let alive = true;
    repo.load().then((s) => {
      if (!alive) return;
      ref.current = s;
      setState(s);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Единственное место, где изменения записываются в хранилище.
  // Возвращает { ok: true } или { error: 'понятный текст' }.
  const commit = useCallback(async (updater, log) => {
    const next = updater(ref.current);
    if (log) {
      const entry = { id: uid('log'), at: new Date().toISOString(), ...log };
      next.activity = [entry, ...next.activity].slice(0, 30);
    }
    try {
      await repo.save(next);
    } catch {
      const msg = 'Не удалось сохранить: в браузере закончилось место, удалите ненужные фото и попробуйте ещё раз';
      toast.error(msg);
      return { error: msg };
    }
    ref.current = next;
    setState(next);
    return { ok: true };
  }, [toast]);

  const actions = useMemo(() => {
    const now = () => new Date().toISOString();
    return {
      /* ---------- меню ---------- */
      saveMenuItem: (item) => {
        const isNew = !item.id;
        return commit(
          (s) => {
            let menuItems;
            if (isNew) {
              const inCat = s.menuItems.filter((m) => m.categoryId === item.categoryId);
              menuItems = [...s.menuItems, { ...item, id: uid('menu'), order: inCat.length + 1, updatedAt: now() }];
            } else {
              const old = s.menuItems.find((m) => m.id === item.id);
              menuItems = s.menuItems.map((m) => (m.id === item.id ? { ...m, ...item, updatedAt: now() } : m));
              // сменили категорию — позиция встаёт в конец новой категории
              if (old && old.categoryId !== item.categoryId) {
                const inCat = menuItems.filter((m) => m.categoryId === item.categoryId && m.id !== item.id);
                menuItems = menuItems.map((m) => (m.id === item.id ? { ...m, order: inCat.length + 1 } : m));
              }
            }
            return { ...s, menuItems };
          },
          { entity: 'menu', action: isNew ? 'create' : 'update', label: item.name }
        );
      },
      deleteMenuItem: (id) =>
        commit(
          (s) => {
            const gone = s.menuItems.find((m) => m.id === id);
            const rest = s.menuItems.filter((m) => m.id !== id);
            // порядок в той же категории пересчитывается заново: 1, 2, 3…
            const sameIds = rest
              .filter((m) => m.categoryId === gone?.categoryId)
              .sort(byOrder)
              .map((m) => m.id);
            return {
              ...s,
              menuItems: rest.map((m) => (sameIds.includes(m.id) ? { ...m, order: sameIds.indexOf(m.id) + 1 } : m)),
            };
          },
          { entity: 'menu', action: 'delete', label: ref.current.menuItems.find((m) => m.id === id)?.name }
        ),
      setMenuStatus: (id, status) =>
        commit(
          (s) => ({ ...s, menuItems: s.menuItems.map((m) => (m.id === id ? { ...m, status, updatedAt: now() } : m)) }),
          { entity: 'menu', action: status === 'hidden' ? 'hide' : 'show', label: ref.current.menuItems.find((m) => m.id === id)?.name }
        ),
      moveMenuItem: (id, dir) =>
        commit((s) => {
          const item = s.menuItems.find((m) => m.id === id);
          const group = s.menuItems.filter((m) => m.categoryId === item.categoryId).sort(byOrder);
          const moved = renumber(moveInList(group, id, dir));
          const map = new Map(moved.map((m) => [m.id, m.order]));
          return { ...s, menuItems: s.menuItems.map((m) => (map.has(m.id) ? { ...m, order: map.get(m.id) } : m)) };
        }),

      /* ---------- галерея ---------- */
      savePhoto: (photo) => {
        const isNew = !photo.id;
        return commit(
          (s) => ({
            ...s,
            galleryImages: isNew
              ? [...s.galleryImages, { ...photo, id: uid('gal'), order: s.galleryImages.length + 1 }]
              : s.galleryImages.map((g) => (g.id === photo.id ? { ...g, ...photo } : g)),
          }),
          { entity: 'gallery', action: isNew ? 'create' : 'update', label: photo.caption }
        );
      },
      deletePhoto: (id) =>
        commit(
          (s) => ({ ...s, galleryImages: renumber(s.galleryImages.filter((g) => g.id !== id).sort(byOrder)) }),
          { entity: 'gallery', action: 'delete', label: ref.current.galleryImages.find((g) => g.id === id)?.caption }
        ),
      setPhotoStatus: (id, status) =>
        commit(
          (s) => ({ ...s, galleryImages: s.galleryImages.map((g) => (g.id === id ? { ...g, status } : g)) }),
          { entity: 'gallery', action: status === 'hidden' ? 'hide' : 'show', label: ref.current.galleryImages.find((g) => g.id === id)?.caption }
        ),
      movePhoto: (id, dir) =>
        commit((s) => ({ ...s, galleryImages: renumber(moveInList(s.galleryImages.slice().sort(byOrder), id, dir)) })),
      // перетаскивание: фото переезжает на место другого
      dropPhoto: (fromId, toId) =>
        commit((s) => {
          const list = s.galleryImages.slice().sort(byOrder);
          const from = list.findIndex((g) => g.id === fromId);
          const to = list.findIndex((g) => g.id === toId);
          if (from < 0 || to < 0 || from === to) return s;
          const [item] = list.splice(from, 1);
          list.splice(to, 0, item);
          return { ...s, galleryImages: renumber(list) };
        }),

      /* ---------- акции ---------- */
      saveOffer: (offer) => {
        const isNew = !offer.id;
        return commit(
          (s) => ({
            ...s,
            offers: isNew
              ? [...s.offers, { ...offer, id: uid('offer'), order: s.offers.length + 1 }]
              : s.offers.map((o) => (o.id === offer.id ? { ...o, ...offer } : o)),
          }),
          { entity: 'offers', action: isNew ? 'create' : 'update', label: offer.title }
        );
      },
      deleteOffer: (id) =>
        commit(
          (s) => ({ ...s, offers: renumber(s.offers.filter((o) => o.id !== id).sort(byOrder)) }),
          { entity: 'offers', action: 'delete', label: ref.current.offers.find((o) => o.id === id)?.title }
        ),
      duplicateOffer: (id) =>
        commit(
          (s) => {
            const src = s.offers.find((o) => o.id === id);
            const copy = { ...src, id: uid('offer'), title: `${src.title} (копия)`, status: 'draft', order: s.offers.length + 1 };
            return { ...s, offers: [...s.offers, copy] };
          },
          { entity: 'offers', action: 'create', label: `${ref.current.offers.find((o) => o.id === id)?.title} (копия)` }
        ),
      setOfferStatus: (id, status) =>
        commit(
          (s) => ({ ...s, offers: s.offers.map((o) => (o.id === id ? { ...o, status } : o)) }),
          { entity: 'offers', action: status === 'active' ? 'show' : 'hide', label: ref.current.offers.find((o) => o.id === id)?.title }
        ),
      moveOffer: (id, dir) =>
        commit((s) => ({ ...s, offers: renumber(moveInList(s.offers.slice().sort(byOrder), id, dir)) })),

      /* ---------- Cashback ---------- */
      saveCashback: (cashback) =>
        commit((s) => ({ ...s, cashback }), { entity: 'cashback', action: 'update', label: `Cashback ${cashback.percent}%` }),

      /* ---------- SEO ---------- */
      saveSeo: (page) =>
        commit(
          (s) => ({ ...s, seoPages: s.seoPages.map((p) => (p.id === page.id ? { ...p, ...page } : p)) }),
          { entity: 'seo', action: 'update', label: page.label }
        ),

      /* ---------- служебное ---------- */
      resetAll: async () => {
        const seed = await repo.reset();
        ref.current = seed;
        setState(seed);
        return { ok: true };
      },
    };
  }, [commit]);

  const value = useMemo(() => ({ data: state, ...actions }), [state, actions]);

  if (!state) {
    return (
      <div className="adm-boot" role="status" aria-live="polite">
        <div className="adm-boot__logo">MERÀ</div>
        <div className="adm-spinner" aria-hidden="true" />
        <p>Загружаем данные…</p>
      </div>
    );
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
export { byOrder };
