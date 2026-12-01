import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHead from '../PageHead.jsx';
import PhotoPanel from './PhotoPanel.jsx';
import ConfirmDialog from '../../ui/ConfirmDialog.jsx';
import { Chips, EmptyState } from '../../ui/misc.jsx';
import { ChevronIcon, EyeIcon, EyeOffIcon, PencilIcon, PlusIcon, TrashIcon } from '../../ui/icons.jsx';
import { useData, byOrder } from '../../data/DataContext.jsx';
import { useToast } from '../../ui/Toast.jsx';

export default function GalleryAdminPage() {
  const { data, savePhoto, deletePhoto, setPhotoStatus, movePhoto, dropPhoto } = useData();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const all = useMemo(() => data.galleryImages.slice().sort(byOrder), [data.galleryImages]);
  const shown = all.filter((g) => g.status === 'active').length;
  const list = all.filter((g) => filter === 'all' || g.status === (filter === 'shown' ? 'active' : 'hidden'));
  const canReorder = filter === 'all';

  useEffect(() => {
    if (params.get('new')) {
      setEditing('new');
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const toggle = async (g) => {
    const next = g.status === 'active' ? 'hidden' : 'active';
    const res = await setPhotoStatus(g.id, next);
    if (res.ok) toast.success(next === 'hidden' ? 'Фото скрыто из галереи' : 'Фото снова в галерее');
  };

  const confirmDelete = async () => {
    const g = toDelete;
    setToDelete(null);
    const res = await deletePhoto(g.id);
    if (res.ok) {
      toast.success('Фото удалено');
      setEditing(null);
    }
  };

  const onDrop = async (toId) => {
    const from = dragId;
    setDragId(null);
    setOverId(null);
    if (from && from !== toId) {
      const res = await dropPhoto(from, toId);
      if (res.ok) toast.success('Порядок фото изменён');
    }
  };

  return (
    <>
      <PageHead
        eyebrow="Раздел 02"
        title="Галерея"
        accent="кофейни"
        text="Фото в том порядке, в котором их увидят гости: перетаскивайте их мышью или двигайте стрелками"
      >
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon /> Добавить фото
        </button>
      </PageHead>

      <div className="adm-bar">
        <Chips
          label="Показать"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'all', label: 'Все', count: all.length },
            { value: 'shown', label: 'Показываются', count: shown },
            { value: 'hidden', label: 'Скрыты', count: all.length - shown },
          ]}
        />
        <p className="adm-hintline adm-hintline--inline">{canReorder ? 'Номер на фото — его место в галерее на сайте' : 'Чтобы менять порядок, выберите «Все»'}</p>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={all.length === 0 ? 'В галерее пока нет фото' : 'Здесь пока пусто'}
          text={all.length === 0 ? 'Добавьте первое фото кофейни' : 'Измените фильтр, чтобы увидеть другие фото'}
          action={
            all.length === 0 ? (
              <button className="btn btn--primary" onClick={() => setEditing('new')}>
                <PlusIcon /> Добавить фото
              </button>
            ) : (
              <button className="btn btn--soft" onClick={() => setFilter('all')}>
                Показать все
              </button>
            )
          }
        />
      ) : (
        <ul className="adm-grid">
          {list.map((g, i) => (
            <li
              key={g.id}
              className={`adm-photo${g.status === 'hidden' ? ' is-hidden' : ''}${dragId === g.id ? ' is-drag' : ''}${overId === g.id && dragId !== g.id ? ' is-over' : ''}`}
              draggable={canReorder}
              onDragStart={() => setDragId(g.id)}
              onDragEnd={() => {
                setDragId(null);
                setOverId(null);
              }}
              onDragOver={(e) => {
                if (canReorder && dragId) {
                  e.preventDefault();
                  setOverId(g.id);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                onDrop(g.id);
              }}
            >
              <div className="adm-photo__img">
                <img src={g.image.src} alt={g.image.alt} loading="lazy" draggable="false" />
                {canReorder && <span className="adm-photo__num">{String(g.order).padStart(2, '0')}</span>}
                {g.status === 'hidden' && <span className="adm-photo__tag">Скрыто</span>}
                <div className="adm-photo__tools">
                  <button type="button" className="adm-tool" onClick={() => setEditing(g)} aria-label={`Изменить фото «${g.caption}»`} title="Изменить">
                    <PencilIcon />
                  </button>
                  <button type="button" className="adm-tool" onClick={() => toggle(g)} aria-label={g.status === 'active' ? `Скрыть «${g.caption}»` : `Показать «${g.caption}»`} title={g.status === 'active' ? 'Скрыть' : 'Показать'}>
                    {g.status === 'active' ? <EyeIcon /> : <EyeOffIcon />}
                  </button>
                  <button type="button" className="adm-tool adm-tool--danger" onClick={() => setToDelete(g)} aria-label={`Удалить «${g.caption}»`} title="Удалить">
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <div className="adm-photo__foot">
                <span title={g.caption}>{g.caption}</span>
                {canReorder && (
                  <span className="adm-photo__move">
                    <button type="button" className="adm-iconbtn" disabled={i === 0} onClick={() => movePhoto(g.id, -1)} aria-label={`Сдвинуть «${g.caption}» раньше`}>
                      <ChevronIcon dir="left" />
                    </button>
                    <button type="button" className="adm-iconbtn" disabled={i === list.length - 1} onClick={() => movePhoto(g.id, 1)} aria-label={`Сдвинуть «${g.caption}» позже`}>
                      <ChevronIcon dir="right" />
                    </button>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <PhotoPanel
          key={editing === 'new' ? 'new' : editing.id}
          photo={editing === 'new' ? null : editing}
          onSave={savePhoto}
          onDelete={(g) => setToDelete(g)}
          onClose={() => setEditing(null)}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        danger
        title="Удалить это фото?"
        text="Фото исчезнет из галереи, а если оно просто не нужно сейчас, лучше скрыть его глазом: так его можно вернуть"
        confirmLabel="Удалить"
        cancelLabel="Оставить"
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
