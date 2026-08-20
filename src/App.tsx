import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthInteractor } from '@/modules/auth/useAuthInteractor';
import AuthView from '@/modules/auth/AuthView';
import Header from '@/components/common/Header';
import BottomNav from '@/components/common/BottomNav';
import SidebarDrawer from '@/components/common/SidebarDrawer';
import { ToastProvider } from '@/components/common/Toast';
import DashboardView from '@/modules/dashboard/DashboardView';
import ItemsView from '@/modules/inventory/ItemsView';
import InvoiceListView from '@/modules/billing/InvoiceListView';
import ReportsView from '@/modules/reports/ReportsView';
import PartiesView from '@/modules/parties/PartiesView';
import ProfileView from '@/modules/profile/ProfileView';

const tabTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  billing: 'Invoices',
  inventory: 'Inventory',
  parties: 'Parties',
  reports: 'Reports',
  profile: 'Settings',
};

function MainApp() {
  const { user, loading } = useAuthInteractor();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B132B] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#1D62F0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthView />;
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView onNavigate={setActiveTab} />;
      case 'billing': return <InvoiceListView />;
      case 'inventory': return <ItemsView />;
      case 'parties': return <PartiesView />;
      case 'reports': return <ReportsView />;
      case 'profile': return <ProfileView />;
      default: return <DashboardView onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      <SidebarDrawer activeTab={activeTab} onTabChange={setActiveTab} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="lg:pl-56">
        <Header title={tabTitles[activeTab] || ''} onMenuClick={() => setDrawerOpen(true)} />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </div>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <MainApp />
    </ToastProvider>
  );
}
