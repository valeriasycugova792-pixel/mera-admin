import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHead from '../PageHead.jsx';
import OfferPanel from './OfferPanel.jsx';
import CashbackPanel from './CashbackPanel.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import { Chips, EmptyState, StatusBadge } from '../../ui/misc.jsx';
import { Switch } from '../../ui/fields.jsx';
import { ChevronIcon, CopyIcon, PencilIcon, PlusIcon, TrashIcon } from '../../ui/icons.jsx';
import { useData, byOrder } from '../../data/DataContext.jsx';
import { fmtDate, offerState } from '../../data/helpers.js';
import { typo } from '../../../content/index.js';
import { useToast } from '../../ui/Toast.jsx';
import { formatPrice } from '../../../content/index.js';

const TONES = { live: 'ok', soon: 'info', ended: 'muted', draft: 'warn', off: 'muted' };

// цифра в кружке «досчитывается» до значения при открытии страницы (при отключённой анимации показывается сразу)
function useCountUp(target, ms = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setN(target);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

export default function OffersAdminPage() {
  const { data, saveOffer, deleteOffer, duplicateOffer, setOfferStatus, moveOffer, saveCashback } = useData();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [editCb, setEditCb] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const { cashback } = data;
  const shownPct = useCountUp(cashback.percent);
  const offers = useMemo(() => data.offers.slice().sort(byOrder), [data.offers]);
  const withState = offers.map((o) => ({ ...o, st: offerState(o) }));
  const count = (k) => withState.filter((o) => o.st.key === k).length;
  const list = withState.filter((o) => filter === 'all' || o.st.key === filter);

  useEffect(() => {
    if (params.get('new')) {
      setEditing('new');
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const toggle = async (o) => {
    const next = o.status === 'active' ? 'inactive' : 'active';
    const res = await setOfferStatus(o.id, next);
    if (res.ok) toast.success(next === 'active' ? `Акция «${o.title}» включена` : `Акция «${o.title}» выключена`);
  };

  const confirmDelete = async () => {
    const o = toDelete;
    setToDelete(null);
    const res = await deleteOffer(o.id);
    if (res.ok) {
      toast.success(`Акция «${o.title}» удалена`);
      setEditing(null);
    }
  };

  const duplicate = async (o) => {
    const res = await duplicateOffer(o.id);
    if (res.ok) toast.success('Копия создана как черновик');
  };

  const canReorder = filter === 'all';

  return (
    <>
      <PageHead
        eyebrow="Раздел 03"
        title="Акции"
        accent="и бонусы"
        text="Специальные предложения со сроками: идущие сейчас акции видны гостям, будущие ждут своей даты"
      >
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon /> Создать акцию
        </button>
      </PageHead>

      {/* Cashback: постоянная программа, а не акция со сроком. Слева текст по порядку важности, справа упаковка */}
      <section className="adm-cashback" aria-label="Cashback">
        <div className="adm-cashback__text">
          <span className="eyebrow">Бонусная программа</span>
          <h2>Cashback</h2>
          <div className="adm-cashback__big" aria-label={`${cashback.percent} процентов с каждого заказа`}>
            <b>
              {cashback.percent}
              <i>%</i>
            </b>
          </div>
        </div>
        {cashback.image?.src && (
          <div className="adm-cashback__visual">
            <img src={cashback.image.src} alt={cashback.image.alt} />
            <span className="adm-cashback__badge" aria-label={`${cashback.percent} процентов`}>
              <span className="adm-cashback__num">
                {shownPct}
                <i>%</i>
              </span>
            </span>
          </div>
        )}
        {/* статус, кнопка, куда ведёт и «Изменить» стоят в одну строку с равными промежутками */}
        <dl className="adm-cashback__facts">
          <div>
            <dt>Статус</dt>
            <dd>
              <StatusBadge tone={cashback.enabled ? 'ok' : 'muted'}>{cashback.enabled ? 'Действует' : 'Выключена'}</StatusBadge>
            </dd>
          </div>
          <div>
            <dt>Кнопка</dt>
            <dd>«{cashback.button}»</dd>
          </div>
          <div>
            <dt>Куда ведёт</dt>
            <dd>Контакты на главной</dd>
          </div>
          <div className="adm-cashback__edit">
            <button type="button" className="btn btn--olive" onClick={() => setEditCb(true)}>
              <PencilIcon /> Изменить
            </button>
          </div>
        </dl>
      </section>

      <div className="adm-bar">
        <Chips
          label="Фильтр акций"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'all', label: 'Все', count: offers.length },
            { value: 'live', label: 'Идут', count: count('live') },
            { value: 'soon', label: 'Скоро', count: count('soon') },
            { value: 'ended', label: 'Завершены', count: count('ended') },
            { value: 'draft', label: 'Черновики', count: count('draft') },
          ]}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={offers.length === 0 ? 'Акций пока нет' : 'В этой группе пусто'}
          text={offers.length === 0 ? 'Создайте первую акцию: сначала она сохранится как черновик, а когда будете готовы, включите её' : 'Выберите другой фильтр'}
          action={
            offers.length === 0 ? (
              <button className="btn btn--primary" onClick={() => setEditing('new')}>
                <PlusIcon /> Создать акцию
              </button>
            ) : (
              <button className="btn btn--soft" onClick={() => setFilter('all')}>
                Показать все
              </button>
            )
          }
        />
      ) : (
        <ul className="adm-offers">
          {list.map((o, i) => (
            <li key={o.id} className={`adm-offercard${o.st.key === 'ended' || o.st.key === 'off' ? ' is-dim' : ''}`}>
              <div className="adm-offercard__img">
                <img src={o.image.src} alt="" loading="lazy" />
              </div>
              <div className="adm-offercard__body">
                <div className="adm-offercard__top">
                  <StatusBadge tone={TONES[o.st.key]}>{o.st.label}</StatusBadge>
                  <span className="adm-offercard__dates">
                    {fmtDate(o.startDate)} — {fmtDate(o.endDate)}
                  </span>
                </div>
                <b>{o.title}</b>
                <p>{typo(o.shortText)}</p>
                <div className="adm-offercard__meta">
                  {o.discountPercent ? <span className="adm-pill">−{o.discountPercent}%</span> : null}
                  {o.price ? <span className="adm-pill">{formatPrice(o.price)}</span> : null}
                  {o.ctaLabel ? <span className="adm-offercard__cta">Кнопка: «{o.ctaLabel}»</span> : null}
                </div>
              </div>
              <div className="adm-offercard__side">
                {o.status !== 'draft' && <Switch compact checked={o.status === 'active'} onChange={() => toggle(o)} label={`Включить акцию «${o.title}»`} />}
                <div className="adm-offercard__act">
                  {canReorder && (
                    <>
                      <button type="button" className="adm-iconbtn" disabled={i === 0} onClick={() => moveOffer(o.id, -1)} aria-label={`Поднять «${o.title}» выше`}>
                        <ChevronIcon dir="up" />
                      </button>
                      <button type="button" className="adm-iconbtn" disabled={i === list.length - 1} onClick={() => moveOffer(o.id, 1)} aria-label={`Опустить «${o.title}» ниже`}>
                        <ChevronIcon dir="down" />
                      </button>
                    </>
                  )}
                  <button type="button" className="adm-iconbtn" onClick={() => setEditing(offers.find((x) => x.id === o.id))} aria-label={`Изменить «${o.title}»`} title="Изменить">
                    <PencilIcon />
                  </button>
                  <button type="button" className="adm-iconbtn" onClick={() => duplicate(o)} aria-label={`Сделать копию «${o.title}»`} title="Сделать копию">
                    <CopyIcon />
                  </button>
                  <button type="button" className="adm-iconbtn adm-iconbtn--danger" onClick={() => setToDelete(o)} aria-label={`Удалить «${o.title}»`} title="Удалить">
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <OfferPanel
          key={editing === 'new' ? 'new' : editing.id}
          offer={editing === 'new' ? null : editing}
          onSave={saveOffer}
          onDelete={(o) => setToDelete(o)}
          onClose={() => setEditing(null)}
        />
      )}
      {editCb && <CashbackPanel cashback={cashback} onSave={saveCashback} onClose={() => setEditCb(false)} />}

      <ConfirmDialog
        open={!!toDelete}
        danger
        title={`Удалить акцию «${toDelete?.title}»?`}
        text="Акция исчезнет безвозвратно, а если она нужна позже, лучше её выключить"
        confirmLabel="Удалить"
        cancelLabel="Оставить"
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
