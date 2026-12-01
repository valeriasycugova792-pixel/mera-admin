import { useId, useRef, useState } from 'react';
import { SITE_IMAGES } from '../data/seed.js';
import { fileToDataUrl } from './imageTools.js';
import { useToast } from './Toast.jsx';
import { ImageIcon } from './icons.jsx';

// Выбор фото: загрузить своё (имитация) или взять готовое с сайта. Всегда видно превью.
// fit="contain" показывает фото целиком (для упаковок и товаров), fit="cover" заполняет рамку.
export default function ImageField({ label = 'Фото', value, onChange, error, hint, aspect = '4 / 3', fit = 'cover' }) {
  const id = useId();
  const fileRef = useRef(null);
  const toast = useToast();
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const src = await fileToDataUrl(file);
      onChange({ src, alt: value?.alt || '' });
      setPicking(false);
    } catch (err) {
      toast.error(err.message || 'Не удалось загрузить фото');
    } finally {
      setBusy(false);
    }
  };

  const openFile = () => fileRef.current?.click();

  return (
    <div className={`adm-f${error ? ' has-error' : ''}`}>
      <span className="adm-f__label" id={id}>
        {label} <span aria-hidden="true">*</span>
      </span>

      <div
        className={`adm-drop${value?.src ? ' has-img' : ''}${over ? ' is-over' : ''}${fit === 'contain' ? ' is-contain' : ''}`}
        style={{ aspectRatio: aspect }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {value?.src ? (
          <img src={value.src} alt="" />
        ) : (
          <button type="button" className="adm-drop__empty" onClick={openFile} disabled={busy}>
            <ImageIcon />
            <b>Фото не выбрано</b>
            <span>Нажмите или перетащите сюда файл</span>
          </button>
        )}
      </div>

      <div className="adm-img__actions" aria-labelledby={id}>
        <button type="button" className="btn btn--soft btn--sm" onClick={openFile} disabled={busy}>
          {busy ? 'Загружаем…' : value?.src ? 'Загрузить другое' : 'Загрузить фото'}
        </button>
        <button type="button" className="btn btn--ghost-dark btn--sm" onClick={() => setPicking((v) => !v)} aria-expanded={picking}>
          Выбрать из фото сайта
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          handleFile(f);
        }} />
      </div>

      {picking && (
        <div className="adm-pick" role="listbox" aria-label="Фото сайта">
          {SITE_IMAGES.map((src) => (
            <button
              type="button"
              key={src}
              role="option"
              aria-selected={value?.src === src}
              className={`adm-pick__item${value?.src === src ? ' is-on' : ''}`}
              onClick={() => {
                onChange({ src, alt: value?.alt || '' });
                setPicking(false);
              }}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {error ? <p className="adm-f__err">{error}</p> : hint && <p className="adm-f__hint">{hint}</p>}
    </div>
  );
}
