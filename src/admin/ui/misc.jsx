// Маленькие общие элементы: значок статуса, пустое состояние, фильтр-пилюли, поиск, счётчик символов
import { useEffect, useRef, useState } from 'react';
import { SearchIcon } from './icons.jsx';

export function StatusBadge({ tone = 'neutral', children }) {
  return <span className={`adm-badge adm-badge--${tone}`}>{children}</span>;
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="adm-empty">
      <p className="adm-empty__title">{title}</p>
      {text && <p>{text}</p>}
      {action && <div className="adm-empty__action">{action}</div>}
    </div>
  );
}

// Ряд пилюль для фильтра (как вкладки категорий на сайте).
// Если пилюли не помещаются, ряд листается: пальцем, колесом с Shift, а мышью его можно «потянуть»
export function Chips({ items, value, onChange, label }) {
  const ref = useRef(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const [edge, setEdge] = useState({ left: false, right: false });

  // затухание по краям показывает, что ряд можно листать в эту сторону
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setEdge((e) => (e.left === left && e.right === right ? e : { left, right }));
  };
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  });

  const onPointerDown = (e) => {
    const el = ref.current;
    if (e.pointerType !== 'mouse' || !el || el.scrollWidth <= el.clientWidth) return;
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) {
      d.moved = true;
      ref.current.classList.add('is-dragging');
    }
    if (d.moved) ref.current.scrollLeft = d.left - dx;
  };
  const stop = () => {
    drag.current.down = false;
    ref.current?.classList.remove('is-dragging');
  };

  return (
    <div
      ref={ref}
      className={`adm-chips${edge.left ? ' fade-left' : ''}${edge.right ? ' fade-right' : ''}`}
      role="group"
      aria-label={label}
      onScroll={measure}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onClickCapture={(e) => {
        // после перетаскивания случайный «щелчок» по пилюле не засчитываем
        if (drag.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          drag.current.moved = false;
        }
      }}
    >
      {items.map((it) => (
        <button
          type="button"
          key={it.value}
          className={`adm-chip${value === it.value ? ' is-on' : ''}`}
          aria-pressed={value === it.value}
          onClick={() => onChange(it.value)}
        >
          {it.label}
          {it.count !== undefined && <span className="adm-chip__n">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

// Переключатель из нескольких равных сегментов: «Все | На сайте | Скрыты» (одинаковая ширина и отступы)
export function Segmented({ items, value, onChange, label }) {
  return (
    <div className="adm-seg" role="group" aria-label={label}>
      {items.map((it) => (
        <button
          type="button"
          key={it.value}
          className={`adm-seg__item${value === it.value ? ' is-on' : ''}`}
          aria-pressed={value === it.value}
          onClick={() => onChange(it.value)}
        >
          {it.label}
          {it.count !== undefined && <span>{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Поиск' }) {
  return (
    <label className="adm-search">
      <SearchIcon />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

// Счётчик длины: тонкая полоска заполняется по мере ввода, цвет подсказывает, всё ли в порядке
export function CharCounter({ length, max, level, hint }) {
  const pct = Math.min(100, Math.round((length / max) * 100));
  return (
    <div className={`adm-counter adm-counter--${level}`}>
      <div className="adm-counter__bar" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
      <p>
        <b>
          {length} из {max}
        </b>
        <span>{hint}</span>
      </p>
    </div>
  );
}
