import { useMemo, useState } from 'react';
import SidePanel from '../../ui/SidePanel.jsx';
import { SelectField, TextField } from '../../ui/fields.jsx';
import ImageField from '../../ui/ImageField.jsx';
import { validateOffer } from '../../data/schemas.js';
import { LINK_OPTIONS } from '../../data/seed.js';
import { fmtDate, todayISO } from '../../data/helpers.js';
import { useToast } from '../../ui/Toast.jsx';
import { TrashIcon } from '../../ui/icons.jsx';
import { formatPrice } from '../../../content/index.js';

const plusDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const emptyOffer = () => ({
  title: '',
  shortText: '',
  terms: '',
  image: null,
  price: '',
  discountPercent: '',
  startDate: todayISO(),
  endDate: plusDays(30),
  status: 'draft',
  ctaLabel: 'Смотреть меню',
  ctaUrl: '/menu',
});

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Черновик — пока не показывать' },
  { value: 'active', label: 'Включена — показывать в свои даты' },
  { value: 'inactive', label: 'Выключена — временно убрать' },
];

// Форма акции с живым превью того, как она будет выглядеть для гостя
export default function OfferPanel({ offer, onSave, onDelete, onClose }) {
  const toast = useToast();
  const initial = useMemo(
    () => (offer ? { ...offer, price: offer.price ?? '', discountPercent: offer.discountPercent ?? '' } : emptyOffer()),
    [offer]
  );
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };
  const num = (v) => v.replace(/[^\d]/g, '');

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateOffer(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Проверьте поля, отмеченные красным');
      return;
    }
    setBusy(true);
    const payload = {
      ...form,
      title: form.title.trim(),
      shortText: form.shortText.trim(),
      terms: form.terms.trim(),
      price: form.price === '' ? null : Number(form.price),
      discountPercent: form.discountPercent === '' ? null : Number(form.discountPercent),
      ctaLabel: form.ctaLabel.trim(),
      image: { ...form.image, alt: form.image.alt || form.title.trim() },
    };
    const res = await onSave(payload);
    setBusy(false);
    if (res?.ok) {
      toast.success(offer ? 'Акция сохранена' : form.status === 'draft' ? 'Акция сохранена как черновик' : 'Акция создана');
      onClose();
    }
  };

  return (
    <SidePanel
      open
      dirty={dirty}
      eyebrow={offer ? 'Редактирование акции' : 'Новая акция'}
      title={offer ? offer.title : 'Создать акцию'}
      onClose={onClose}
      footer={
        <>
          {offer && (
            <button type="button" className="btn btn--danger-ghost btn--sm adm-panel__del" onClick={() => onDelete(offer)}>
              <TrashIcon /> Удалить
            </button>
          )}
          <button type="button" className="btn btn--soft" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" form="offer-form" className="btn btn--primary" disabled={busy}>
            {busy ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </>
      }
    >
      <form id="offer-form" onSubmit={submit} noValidate>
        <TextField label="Название акции" required value={form.title} error={errors.title} onChange={(e) => set('title', e.target.value)} placeholder="Например, Матча и круассан" />
        <TextField
          label="Короткое описание"
          required
          multiline
          value={form.shortText}
          error={errors.shortText}
          onChange={(e) => set('shortText', e.target.value)}
          placeholder="Одно-два предложения: в чём выгода"
          hint={`${form.shortText.length} / 140, видят все гости`}
        />
        <ImageField label="Фото акции" aspect="6 / 5" value={form.image} error={errors.image} onChange={(img) => set('image', img)} />
        <TextField label="Подробные условия" multiline rows={4} value={form.terms} onChange={(e) => set('terms', e.target.value)} placeholder="Когда и как действует, что входит, что не суммируется" hint="Необязательно" />

        <div className="adm-f-row">
          <TextField label="Цена по акции" inputMode="numeric" suffix="₸" value={form.price} error={errors.price} onChange={(e) => set('price', num(e.target.value))} hint="Если у акции своя цена" />
          <TextField label="Скидка" inputMode="numeric" suffix="%" value={form.discountPercent} error={errors.discountPercent} onChange={(e) => set('discountPercent', num(e.target.value))} hint="Если акция — это скидка" />
        </div>

        <div className="adm-f-row">
          <TextField label="Начало" required type="date" value={form.startDate} error={errors.startDate} onChange={(e) => set('startDate', e.target.value)} />
          <TextField label="Окончание" required type="date" value={form.endDate} error={errors.endDate} min={form.startDate} onChange={(e) => set('endDate', e.target.value)} />
        </div>

        <div className="adm-f-row">
          <TextField label="Текст кнопки" value={form.ctaLabel} onChange={(e) => set('ctaLabel', e.target.value)} placeholder="Смотреть меню" hint="Оставьте пустым, если кнопка не нужна" />
          <SelectField label="Куда ведёт кнопка" value={form.ctaUrl} error={errors.ctaUrl} onChange={(e) => set('ctaUrl', e.target.value)} options={LINK_OPTIONS} />
        </div>

        <SelectField label="Статус" value={form.status} onChange={(e) => set('status', e.target.value)} options={STATUS_OPTIONS} hint="«Идёт», «Скоро» и «Завершена» определяются по датам сами" />

        <div className="adm-preview" aria-label="Так акция увидят гости">
          <span className="adm-preview__label">Предпросмотр</span>
          <div className="adm-offercard adm-offercard--preview">
            <div className="adm-offercard__img">{form.image?.src ? <img src={form.image.src} alt="" /> : <span>Фото</span>}</div>
            <div className="adm-offercard__body">
              <b>{form.title || 'Название акции'}</b>
              <p>{form.shortText || 'Короткое описание акции'}</p>
              <div className="adm-offercard__meta">
                {form.discountPercent ? <span className="adm-pill">−{form.discountPercent}%</span> : null}
                {form.price ? <span className="adm-pill">{formatPrice(form.price)}</span> : null}
                {form.startDate && form.endDate && (
                  <span className="adm-offercard__dates">
                    {fmtDate(form.startDate)} — {fmtDate(form.endDate)}
                  </span>
                )}
              </div>
              {form.ctaLabel.trim() && <span className="btn btn--primary btn--sm adm-fake">{form.ctaLabel}</span>}
            </div>
          </div>
        </div>
      </form>
    </SidePanel>
  );
}
