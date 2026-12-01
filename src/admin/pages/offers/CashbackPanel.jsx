import { useMemo, useState } from 'react';
import SidePanel from '../../ui/SidePanel.jsx';
import { Switch, TextField } from '../../ui/fields.jsx';
import ImageField from '../../ui/ImageField.jsx';
import { cashbackTextWarning, validateCashback } from '../../data/schemas.js';
import { useToast } from '../../ui/Toast.jsx';

// Настройки Cashback: именно те поля, которые есть в блоке на сайте
export default function CashbackPanel({ cashback, onSave, onClose }) {
  const toast = useToast();
  const initial = useMemo(() => ({ ...cashback, percent: String(cashback.percent) }), [cashback]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };
  const warning = cashbackTextWarning(form);

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateCashback(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Проверьте поля, отмеченные красным');
      return;
    }
    setBusy(true);
    const res = await onSave({ ...form, percent: Number(form.percent), text: form.text.trim(), button: form.button.trim() });
    setBusy(false);
    if (res?.ok) {
      toast.success('Cashback сохранён');
      onClose();
    }
  };

  return (
    <SidePanel
      open
      dirty={dirty}
      eyebrow="Бонусная программа"
      title="Cashback"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--soft" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" form="cb-form" className="btn btn--primary" disabled={busy}>
            {busy ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </>
      }
    >
      <form id="cb-form" onSubmit={submit} noValidate>
        <div className="adm-sw-group">
          <Switch
            checked={form.enabled}
            onChange={(v) => set('enabled', v)}
            label={form.enabled ? 'Программа действует' : 'Программа выключена'}
            hint="Это переключатель для админки: чтобы блок реально скрывался на сайте, его нужно будет подключить"
          />
        </div>
        <TextField label="Процент кешбэка" required inputMode="numeric" suffix="%" value={form.percent} error={errors.percent} onChange={(e) => set('percent', e.target.value.replace(/[^\d]/g, ''))} />
        <TextField label="Описание" required multiline value={form.text} error={errors.text} onChange={(e) => set('text', e.target.value)} />
        {warning && <p className="adm-note">{warning}</p>}
        <TextField label="Текст кнопки" required value={form.button} error={errors.button} onChange={(e) => set('button', e.target.value)} />
        <ImageField label="Фото" aspect="4 / 3" fit="contain" value={form.image} onChange={(img) => set('image', { src: img.src, alt: form.image?.alt || '' })} />
      </form>
    </SidePanel>
  );
}
