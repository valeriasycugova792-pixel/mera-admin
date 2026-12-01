import { useMemo, useState } from 'react';
import SidePanel from '../../ui/SidePanel.jsx';
import { Switch, TextField } from '../../ui/fields.jsx';
import ImageField from '../../ui/ImageField.jsx';
import { validatePhoto } from '../../data/schemas.js';
import { useToast } from '../../ui/Toast.jsx';
import { TrashIcon } from '../../ui/icons.jsx';

const empty = { image: null, caption: '', status: 'active' };

// Форма фотографии: подпись для себя, описание для сайта (alt), показывать или нет
export default function PhotoPanel({ photo, onSave, onDelete, onClose }) {
  const toast = useToast();
  const initial = useMemo(() => photo || empty, [photo]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const clearErr = (k) => setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validatePhoto(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Проверьте поля, отмеченные красным');
      return;
    }
    setBusy(true);
    const res = await onSave({ ...form, caption: form.caption.trim(), image: { ...form.image, alt: form.image.alt.trim() } });
    setBusy(false);
    if (res?.ok) {
      toast.success(photo ? 'Фото обновлено' : 'Фото добавлено в галерею');
      onClose();
    }
  };

  return (
    <SidePanel
      open
      dirty={dirty}
      eyebrow={photo ? 'Редактирование' : 'Новое фото'}
      title={photo ? photo.caption : 'Добавить в галерею'}
      onClose={onClose}
      footer={
        <>
          {photo && (
            <button type="button" className="btn btn--danger-ghost btn--sm adm-panel__del" onClick={() => onDelete(photo)}>
              <TrashIcon /> Удалить
            </button>
          )}
          <button type="button" className="btn btn--soft" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" form="photo-form" className="btn btn--primary" disabled={busy}>
            {busy ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </>
      }
    >
      <form id="photo-form" onSubmit={submit} noValidate>
        <ImageField label="Фото" aspect="3 / 4" value={form.image} error={errors.image} onChange={(img) => {
            setForm((f) => ({ ...f, image: img }));
            clearErr('image');
          }} hint="Лучше всего смотрятся вертикальные фото" />
        <TextField
          label="Подпись"
          required
          value={form.caption}
          error={errors.caption}
          onChange={(e) => {
            setForm((f) => ({ ...f, caption: e.target.value }));
            clearErr('caption');
          }}
          placeholder="Например, Утро в кофейне"
          hint="Видите только вы: так проще ориентироваться"
        />
        <TextField
          label="Описание фото (для сайта)"
          required
          multiline
          value={form.image?.alt || ''}
          error={errors.alt}
          onChange={(e) => {
            setForm((f) => ({ ...f, image: { ...(f.image || { src: '' }), alt: e.target.value } }));
            clearErr('alt');
          }}
          placeholder="Гости за столиком у окна с капучино"
          hint="Читают программы для слабовидящих, и это помогает поиску. Опишите, что на фото"
        />
        <div className="adm-sw-group">
          <Switch
            checked={form.status === 'active'}
            onChange={(v) => setForm((f) => ({ ...f, status: v ? 'active' : 'hidden' }))}
            label={form.status === 'active' ? 'Показывается в галерее' : 'Скрыто из галереи'}
            hint="Скрытое фото остаётся здесь, но посетители его не видят"
          />
        </div>
      </form>
    </SidePanel>
  );
}
