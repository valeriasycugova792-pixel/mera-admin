import { useEffect, useRef, useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';

// Выезжающая справа панель с формой (на телефоне — на весь экран).
// Если в форме есть несохранённые правки, перед закрытием спрашивает, что делать.
export default function SidePanel({ open, title, eyebrow, dirty, onClose, children, footer }) {
  const [askClose, setAskClose] = useState(false);
  const panelRef = useRef(null);
  const lastFocus = useRef(null);

  const requestClose = () => (dirty ? setAskClose(true) : onClose());

  useEffect(() => {
    if (!open) return undefined;
    lastFocus.current = document.activeElement;
    document.body.classList.add('adm-locked');
    const t = setTimeout(() => panelRef.current?.querySelector('input:not([type=file]), textarea, select')?.focus(), 80);
    return () => {
      clearTimeout(t);
      document.body.classList.remove('adm-locked');
      lastFocus.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open || askClose) return undefined;
    const onKey = (e) => e.key === 'Escape' && requestClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  return (
    <div className="adm-drawer" onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <aside className="adm-panel" role="dialog" aria-modal="true" aria-label={title} ref={panelRef}>
        <header className="adm-panel__head">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2>{title}</h2>
          </div>
          <button type="button" className="adm-iconbtn" onClick={requestClose} aria-label="Закрыть">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>
        <div className="adm-panel__body">{children}</div>
        {footer && <footer className="adm-panel__foot">{footer}</footer>}
      </aside>

      <ConfirmDialog
        open={askClose}
        title="Закрыть без сохранения?"
        text="Вы внесли изменения, но не сохранили их, и если закроете окно, они пропадут"
        confirmLabel="Закрыть без сохранения"
        cancelLabel="Продолжить правки"
        danger
        onCancel={() => setAskClose(false)}
        onConfirm={() => {
          setAskClose(false);
          onClose();
        }}
      />
    </div>
  );
}
