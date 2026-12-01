import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { CupIcon, ExternalIcon, HomeIcon, ImageIcon, LogoutIcon, SearchIcon, TagIcon } from '../ui/icons.jsx';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Главная', Icon: HomeIcon, end: true },
  { to: '/admin/menu', label: 'Меню', Icon: CupIcon },
  { to: '/admin/gallery', label: 'Галерея', Icon: ImageIcon },
  { to: '/admin/offers', label: 'Акции', Icon: TagIcon },
  { to: '/admin/seo', label: 'SEO', Icon: SearchIcon },
];

// Каркас админки: тёмная боковая панель (на телефоне — нижняя навигация) и тёплая светлая рабочая область
export default function AdminLayout() {
  const { session, signOut } = useAuth();

  return (
    <div className="adm">
      {/* только телефон: верхняя строка */}
      <header className="adm-top">
        <Link className="adm-logo" to="/admin" aria-label="MERÀ — на главную админки">
          MERÀ
        </Link>
        <button type="button" className="adm-top__out" onClick={signOut} aria-label="Выйти">
          <LogoutIcon />
        </button>
      </header>

      <aside className="adm-side">
        <Link className="adm-logo" to="/admin">
          MERÀ
          <small>Панель управления</small>
        </Link>

        <nav className="adm-nav" aria-label="Разделы админки">
          {ADMIN_NAV.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="adm-nav__link">
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="adm-side__foot">
          <a className="adm-side__site" href="/" target="_blank" rel="noopener noreferrer">
            Открыть сайт <ExternalIcon />
          </a>
          <div className="adm-side__user">{session?.email}</div>
          <button type="button" className="adm-side__out" onClick={signOut}>
            <LogoutIcon />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      <div className="adm-main light">
        <div className="adm-demo" role="status">
          <b>Демо-режим:</b> правки сохраняются только в этом браузере и пока не попадают на сайт
        </div>
        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
