import { useEffect, useRef } from 'react';

// Окно «Вы уверены?» — для удаления и закрытия формы с несохранёнными правками
export default function ConfirmDialog({ open, title, text, confirmLabel = 'Да', cancelLabel = 'Отмена', danger, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="adm-modal" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="adm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="adm-dlg-title" aria-describedby="adm-dlg-text">
        <h2 id="adm-dlg-title">{title}</h2>
        <p id="adm-dlg-text">{text}</p>
        <div className="adm-dialog__actions">
          <button type="button" ref={cancelRef} className="btn btn--soft" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${danger ? 'btn--danger' : 'btn--primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
