import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import MobileDrawer from '../components/MobileDrawer';

export default function DashboardLayout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="editorial-theme" style={{ minHeight: '100vh', backgroundColor: 'var(--page-bg)' }}>
      <Header variant="editorial" onOpenMobileDrawer={() => setDrawerOpen(true)} />
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="dashboard-shell">
        <Sidebar />
        <main key={location.pathname} className="main-content-card">
          {children}
        </main>
      </div>
    </div>
  );
}
