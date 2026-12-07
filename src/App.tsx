import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MonitoringProvider, useMonitoring } from './context/MonitoringContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer } from './components/ui/ToastContainer';
import { OverviewPage } from './pages/OverviewPage';
import { ServersPage } from './pages/ServersPage';
import { ServerDetailsPage } from './pages/ServerDetailsPage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { CpuMonitoringPage } from './pages/CpuMonitoringPage';
import { MemoryMonitoringPage } from './pages/MemoryMonitoringPage';
import { DiskMonitoringPage } from './pages/DiskMonitoringPage';
import { NetworkMonitoringPage } from './pages/NetworkMonitoringPage';
import { AlertsPage } from './pages/AlertsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const DashboardShell: React.FC = () => {
  const { activePage, selectedServerId } = useMonitoring();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderPage = () => {
    if (activePage === 'servers' && selectedServerId) {
      return <ServerDetailsPage serverId={selectedServerId} />;
    }

    switch (activePage) {
      case 'overview':
        return <OverviewPage />;
      case 'servers':
        return <ServersPage />;
      case 'infrastructure':
        return <InfrastructurePage />;
      case 'cpu':
        return <CpuMonitoringPage />;
      case 'memory':
        return <MemoryMonitoringPage />;
      case 'disk':
        return <DiskMonitoringPage />;
      case 'network':
        return <NetworkMonitoringPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage />;
    }
  };

  const viewKey = selectedServerId ? `${activePage}-${selectedServerId}` : activePage;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070B16] text-slate-900 dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobileSidebar={() => setMobileOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <MonitoringProvider>
      <DashboardShell />
    </MonitoringProvider>
  );
}
