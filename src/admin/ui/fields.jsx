import { useId } from 'react';

// Поля форм на светлом фоне: подпись сверху, подсказка и ошибка снизу
export function Field({ label, hint, error, required, children, id }) {
  return (
    <div className={`adm-f${error ? ' has-error' : ''}`}>
      {label && (
        <label className="adm-f__label" htmlFor={id}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="adm-f__err" id={id ? `${id}-err` : undefined}>
          {error}
        </p>
      ) : (
        hint && <p className="adm-f__hint">{hint}</p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, required, multiline, suffix, ...props }) {
  const id = useId();
  const common = {
    id,
    className: 'adm-input',
    'aria-invalid': !!error,
    'aria-describedby': error ? `${id}-err` : undefined,
    ...props,
  };
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      {multiline ? (
        <textarea rows={3} {...common} />
      ) : suffix ? (
        <div className="adm-input-wrap">
          <input {...common} />
          <span className="adm-input-suffix">{suffix}</span>
        </div>
      ) : (
        <input {...common} />
      )}
    </Field>
  );
}

export function SelectField({ label, hint, error, required, options, ...props }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} id={id}>
      <select id={id} className="adm-input adm-select" aria-invalid={!!error} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// Переключатель «включено / выключено» с понятной подписью
export function Switch({ checked, onChange, label, hint, compact }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={compact ? label : undefined}
      className={`adm-switch${checked ? ' is-on' : ''}${compact ? ' adm-switch--compact' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="adm-switch__track" aria-hidden="true">
        <span className="adm-switch__thumb" />
      </span>
      {!compact && (
        <span className="adm-switch__text">
          <b>{label}</b>
          {hint && <small>{hint}</small>}
        </span>
      )}
    </button>
  );
}
