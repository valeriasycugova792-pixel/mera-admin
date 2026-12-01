import { useMemo, useState } from 'react';
import SidePanel from '../../ui/SidePanel.jsx';
import { SelectField, Switch, TextField } from '../../ui/fields.jsx';
import ImageField from '../../ui/ImageField.jsx';
import { validateMenuItem } from '../../data/schemas.js';
import { useToast } from '../../ui/Toast.jsx';
import { TrashIcon } from '../../ui/icons.jsx';

const emptyItem = (categoryId) => ({
  name: '',
  description: '',
  price: '',
  categoryId,
  status: 'active',
  favorite: false,
  favoriteText: '',
  image: null,
});

// Форма позиции меню: создание и редактирование. «Избранное» включается здесь же, переключателем.
export default function MenuItemPanel({ item, categories, defaultCategory, favoritesCount, onSave, onDelete, onClose }) {
  const toast = useToast();
  const initial = useMemo(
    () => (item ? { ...item, price: String(item.price) } : emptyItem(defaultCategory || categories[0].id)),
    [item, categories, defaultCategory]
  );
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e)); // ошибка пропадает, как только поле поправили
  };

  const submit = async (e) => {
    e?.preventDefault();
    const errs = validateMenuItem(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Проверьте поля, отмеченные красным');
      return;
    }
    setBusy(true);
    const payload = { ...form, name: form.name.trim(), description: form.description.trim(), price: Number(form.price) };
    if (payload.favorite && payload.image) payload.image = { ...payload.image, alt: payload.image.alt || payload.name };
    const res = await onSave(payload);
    setBusy(false);
    if (res?.ok) {
      toast.success(item ? 'Изменения сохранены' : 'Позиция добавлена в меню');
      onClose(true);
    }
  };

  const overLimit = form.favorite && !item?.favorite && favoritesCount >= 3;

  return (
    <SidePanel
      open
      dirty={dirty}
      eyebrow={item ? 'Редактирование' : 'Новая позиция'}
      title={item ? item.name : 'Добавить в меню'}
      onClose={() => onClose(false)}
      footer={
        <>
          {item && (
            <button type="button" className="btn btn--danger-ghost btn--sm adm-panel__del" onClick={() => onDelete(item)}>
              <TrashIcon /> Удалить
            </button>
          )}
          <button type="button" className="btn btn--soft" onClick={() => onClose(false)}>
            Отмена
          </button>
          <button type="submit" form="menu-form" className="btn btn--primary" disabled={busy}>
            {busy ? 'Сохраняем…' : 'Сохранить'}
          </button>
        </>
      }
    >
      <form id="menu-form" onSubmit={submit} noValidate>
        <TextField label="Название" required value={form.name} error={errors.name} onChange={(e) => set('name', e.target.value)} placeholder="Например, Капучино" />
        <TextField
          label="Описание"
          value={form.description}
          error={errors.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Коротко: чем напиток хорош"
          hint="Показывается под названием в меню на сайте"
        />
        <div className="adm-f-row">
          <TextField
            label="Цена"
            required
            inputMode="numeric"
            suffix="₸"
            value={form.price}
            error={errors.price}
            onChange={(e) => set('price', e.target.value.replace(/[^\d]/g, ''))}
            placeholder="1400"
          />
          <SelectField
            label="Категория"
            required
            value={form.categoryId}
            error={errors.categoryId}
            onChange={(e) => set('categoryId', e.target.value)}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
        </div>

        <div className="adm-sw-group">
          <Switch
            checked={form.status === 'active'}
            onChange={(v) => set('status', v ? 'active' : 'hidden')}
            label={form.status === 'active' ? 'Показывается на сайте' : 'Скрыта с сайта'}
            hint="Скрытую позицию можно вернуть в любой момент"
          />
        </div>

        <div className={`adm-fav${form.favorite ? ' is-on' : ''}`}>
          <Switch
            checked={form.favorite}
            onChange={(v) => set('favorite', v)}
            label="Избранное — показать в «Наших фаворитах»"
            hint="Карточка с фото на главной странице сайта"
          />
          {form.favorite && (
            <div className="adm-fav__body">
              {overLimit && (
                <p className="adm-note">
                  Сейчас избранных уже {favoritesCount}, а блок на сайте рассчитан на 3 карточки, поэтому лучше выбрать не больше трёх
                </p>
              )}
              <ImageField label="Фото для карточки" aspect="4 / 3" value={form.image} error={errors.image} onChange={(img) => set('image', img)} />
              <TextField
                label="Текст для карточки"
                required
                multiline
                value={form.favoriteText}
                error={errors.favoriteText}
                onChange={(e) => set('favoriteText', e.target.value)}
                placeholder="Пара тёплых предложений про этот вкус"
                hint={`${form.favoriteText.length} / 140`}
              />
            </div>
          )}
        </div>
      </form>
    </SidePanel>
  );
}
