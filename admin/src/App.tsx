import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ListPage from './pages/ListPage';
import DesignJobDetailPage from './pages/detail/DesignJobDetailPage';
import ProfessionalDetailPage from './pages/detail/ProfessionalDetailPage';
import LeadDetailPage from './pages/detail/LeadDetailPage';
import DesignDetailPage from './pages/detail/DesignDetailPage';
import ProductDetailPage from './pages/detail/ProductDetailPage';
import UserDetailPage from './pages/detail/UserDetailPage';
import SettingsPage from './pages/SettingsPage';
import GeminiUsagePage from './pages/GeminiUsagePage';
import FurnitureProductDetailPage from './pages/detail/FurnitureProductDetailPage';
import RankingConfigPage from './pages/RankingConfigPage';
import ListingPlansPage from './pages/ListingPlansPage';
import CreditPackagesPage from './pages/CreditPackagesPage';
import { moduleConfigs } from './config/modules';

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/design-jobs': 'Design Jobs',
  '/designs': 'Designs',
  '/assets': 'Assets',
  '/users': 'Users',
  '/professionals': 'Professionals',
  '/leads': 'Leads',
  '/products': 'Products',
  '/ranking-config': 'Directory Ranking',
  '/listing-plans': 'Listing Plans',
  '/credit-packages': 'Credit Packages',
  '/gemini-usage': 'Gemini Usage',
  '/settings': 'Settings',
  '/audit-log': 'Audit Log',
};

function pageTitle(pathname: string) {
  const base = '/' + (pathname.split('/')[1] || '');
  return TITLES[base] || (moduleConfigs[pathname.split('/')[1]]?.title ?? 'Home Interiors World');
}

function Shell() {
  const { admin } = useAuth();
  const [pinned, setPinned] = useState(() => localStorage.getItem('admin_pinned') === '1');
  const [dark, setDark] = useState(() => localStorage.getItem('admin_theme') === 'dark');
  const location = useLocation();

  useEffect(() => { localStorage.setItem('admin_pinned', pinned ? '1' : '0'); }, [pinned]);
  useEffect(() => { localStorage.setItem('admin_theme', dark ? 'dark' : 'light'); }, [dark]);

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <Sidebar pinned={pinned} setPinned={setPinned} role={admin?.role} adminName={admin?.name} />
      <main className={pinned ? 'main pinned' : 'main'}>
        <TopBar title={pageTitle(location.pathname)} dark={dark} setDark={setDark} togglePin={() => setPinned(!pinned)} />
        <section className="content">
          <PageHead pathname={location.pathname} />
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/design-jobs" element={<ListPage moduleKey="design-jobs" />} />
            <Route path="/design-jobs/:id" element={<DesignJobDetailPage />} />
            <Route path="/designs" element={<ListPage moduleKey="designs" />} />
            <Route path="/designs/:id" element={<DesignDetailPage />} />
            <Route path="/assets" element={<ListPage moduleKey="assets" />} />
            <Route path="/users" element={<ListPage moduleKey="users" />} />
            <Route path="/users/:id" element={<UserDetailPage />} />
            <Route path="/professionals" element={<ListPage moduleKey="professionals" />} />
            <Route path="/professionals/:id" element={<ProfessionalDetailPage />} />
            <Route path="/leads" element={<ListPage moduleKey="leads" />} />
            <Route path="/leads/:id" element={<LeadDetailPage />} />
            <Route path="/ranking-config" element={<RankingConfigPage />} />
            <Route path="/listing-plans" element={<ListingPlansPage />} />
            <Route path="/credit-packages" element={<CreditPackagesPage />} />
            <Route path="/products" element={<ListPage moduleKey="products" />} />
             <Route path="/products/:id" element={<FurnitureProductDetailPage />} />
            <Route path="/products/new" element={<ProductDetailPage />} />
            <Route path="/gemini-usage" element={<GeminiUsagePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/audit-log" element={<ListPage moduleKey="audit-log" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </section>
      </main>
    </div>
  );
}

function PageHead({ pathname }: { pathname: string }) {
  const navigate = useNavigate();
  const seg = pathname.split('/')[1] || '';
  const config = moduleConfigs[seg];
  const isListRoute = config && pathname === `/${seg}`;
  if (!isListRoute) return null;
  return (
    <div className="pagehead">
      <div>
        <p className="eyebrow">Operations</p>
        <h1>{config.title}</h1>
        <p className="subtitle">{config.subtitle}</p>
      </div>
      {seg === 'products' && (
        <div className="head-actions">
          <button className="button primary" onClick={() => navigate('/products/new')}>+ Add Product</button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const { admin, loading } = useAuth();

  if (loading) return <div className="login-screen" />;
  if (!admin) return <LoginPage />;
  return <Shell />;
}
