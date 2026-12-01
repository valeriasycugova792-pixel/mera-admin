import { useState } from 'react';
import PageHead from '../PageHead.jsx';
import { CharCounter } from '../../ui/misc.jsx';
import { Field } from '../../ui/fields.jsx';
import { SEO_LIMITS, seoLevel } from '../../data/schemas.js';
import { useData } from '../../data/DataContext.jsx';
import { useToast } from '../../ui/Toast.jsx';

const SITE = 'coffee-shop-website-nu-six.vercel.app';

// Одна страница сайта: заголовок и описание, счётчики длины и предпросмотр «как в Google»
function SeoCard({ page, index, onSave }) {
  const toast = useToast();
  const [title, setTitle] = useState(page.title);
  const [description, setDescription] = useState(page.description);
  const [busy, setBusy] = useState(false);
  const dirty = title !== page.title || description !== page.description;
  const t = seoLevel('title', title.trim().length);
  const d = seoLevel('description', description.trim().length);

  const save = async () => {
    setBusy(true);
    const res = await onSave({ id: page.id, label: page.label, title: title.trim(), description: description.trim() });
    setBusy(false);
    if (res.ok) toast.success(`SEO страницы «${page.label}» сохранено`);
  };

  const shownTitle = title.trim().slice(0, SEO_LIMITS.title.max + 5);
  const shownDesc = description.trim().slice(0, SEO_LIMITS.description.max + 10);

  return (
    <article className="adm-seo adm-surface">
      <header className="adm-seo__head">
        <div>
          <h2>{page.label}</h2>
          <code>{page.path}</code>
        </div>
      </header>

      <div className="adm-seo__grid">
        <div>
          <Field label="Заголовок в поиске (Title)" id={`t-${page.id}`}>
            <input id={`t-${page.id}`} className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <CharCounter length={title.trim().length} max={SEO_LIMITS.title.max} level={t.level} hint={t.hint} />

          <Field label="Описание под заголовком (Description)" id={`d-${page.id}`}>
            <textarea id={`d-${page.id}`} className="adm-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <CharCounter length={description.trim().length} max={SEO_LIMITS.description.max} level={d.level} hint={d.hint} />
        </div>

        <div className="adm-snippet" aria-label="Как страница выглядит в Google">
          <span className="adm-snippet__label">Так страницу увидят в Google</span>
          <div className="adm-snippet__card">
            <div className="adm-snippet__url">
              <i aria-hidden="true">M</i>
              <span>
                {SITE}
                <em>{page.path === '/' ? '' : ` › ${page.path.slice(1)}`}</em>
              </span>
            </div>
            <div className="adm-snippet__title">{shownTitle || 'Заголовок страницы'}</div>
            <div className="adm-snippet__desc">{shownDesc || 'Здесь появится описание страницы…'}</div>
          </div>
        </div>
      </div>

      <footer className="adm-seo__foot">
        <button type="button" className="btn btn--soft btn--sm" disabled={!dirty} onClick={() => {
          setTitle(page.title);
          setDescription(page.description);
        }}>
          Вернуть сохранённое
        </button>
        <button type="button" className="btn btn--primary" disabled={!dirty || busy || !title.trim()} onClick={save}>
          {busy ? 'Сохраняем…' : dirty ? 'Сохранить' : 'Сохранено'}
        </button>
      </footer>
    </article>
  );
}

export default function SeoAdminPage() {
  const { data, saveSeo } = useData();
  return (
    <>
      <PageHead
        eyebrow="Раздел 04"
        title="SEO"
        accent="и поиск"
        text="Так ваш сайт выглядит в Google: заголовок до 60 символов, описание 70–160, тогда текст не обрежется"
      />
      <div className="adm-seo-list">
        {data.seoPages.map((p, i) => (
          <SeoCard key={p.id} page={p} index={i} onSave={saveSeo} />
        ))}
      </div>
    </>
  );
}
