import { typo } from '../../content/index.js';

// Шапка страницы админки: надзаголовок, крупный заголовок и пояснение — как в блоках сайта.
// Цифра в конце надзаголовка («Раздел 01») набирается отдельно: обычным начертанием и без широкой разрядки.
export default function PageHead({ eyebrow, title, accent, text, children }) {
  const numMatch = eyebrow ? eyebrow.match(/\d+$/) : null;
  const label = numMatch ? eyebrow.replace(/\s*\d+$/, '') : eyebrow;

  return (
    <header className="adm-head">
      <div>
        {eyebrow && (
          <span className="eyebrow">
            {label}
            {numMatch && <b className="eyebrow__num">{numMatch[0]}</b>}
          </span>
        )}
        <h1 className="adm-title">
          {title} {accent && <em>{accent}</em>}
        </h1>
        {text && <p className="adm-lead">{typo(text)}</p>}
      </div>
      {children}
    </header>
  );
}
