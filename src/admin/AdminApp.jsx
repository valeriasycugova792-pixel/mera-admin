import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import AdminLayout from './layout/AdminLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MenuAdminPage from './pages/menu/MenuAdminPage.jsx';
import GalleryAdminPage from './pages/gallery/GalleryAdminPage.jsx';
import OffersAdminPage from './pages/offers/OffersAdminPage.jsx';
import SeoAdminPage from './pages/seo/SeoAdminPage.jsx';
import { ToastProvider } from './ui/Toast.jsx';
import { DataProvider } from './data/DataContext.jsx';
import './admin.css';
import './admin-ui.css';

// Вся админка: маршруты /admin/*. Отделена от публичного сайта и подгружается отдельно.
export default function AdminApp() {
  // админку не должны находить поисковики; стили админки включаются классом на <body>
  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.title = 'Админка — MERÀ';
    document.body.classList.add('admin-mode');
    return () => {
      meta.remove();
      document.title = prevTitle;
      document.body.classList.remove('admin-mode');
    };
  }, []);

  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            {/* данные загружаются только после входа */}
            <Route
              element={
                <DataProvider>
                  <AdminLayout />
                </DataProvider>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="menu" element={<MenuAdminPage />} />
              <Route path="gallery" element={<GalleryAdminPage />} />
              <Route path="offers" element={<OffersAdminPage />} />
              <Route path="seo" element={<SeoAdminPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
