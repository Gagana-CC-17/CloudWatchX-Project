import React from 'react';
import {
  Activity,
  BarChart3,
  BellRing,
  ChevronLeft,
  ChevronRight,
  Cpu,
  HardDrive,
  LayoutDashboard,
  MemoryStick,
  Network,
  Server,
  Settings,
  X,
} from 'lucide-react';
import { useMonitoring } from '../../context/MonitoringContext';
import type { NavPage } from '../../types/monitoring';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'servers', label: 'Servers', icon: Server },
  { id: 'infrastructure', label: 'Infrastructure', icon: Activity },
  { id: 'cpu', label: 'CPU Monitoring', icon: Cpu },
  { id: 'memory', label: 'Memory Monitoring', icon: MemoryStick },
  { id: 'disk', label: 'Disk Monitoring', icon: HardDrive },
  { id: 'network', label: 'Network Monitoring', icon: Network },
  { id: 'alerts', label: 'Alerts', icon: BellRing },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const CloudWatchXLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" className="fill-blue-600 dark:fill-blue-500/20" />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="7.5"
        className="stroke-blue-500/40 dark:stroke-cyan-400/35"
      />
      <path
        d="M7 18.5L11.5 14L15 17.5L20.5 10.5L25 15"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-white dark:text-cyan-300"
      />
      <path
        d="M8 22.5H24"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="text-blue-200 dark:text-blue-400"
      />
    </svg>
    {!compact && (
      <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
        CloudWatch<span className="text-blue-600 dark:text-cyan-400">X</span>
      </span>
    )}
  </div>
);

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { activePage, navigateTo, alerts, settings } = useMonitoring();
  const activeAlertCount = alerts.filter((a) => a.status === 'Active').length;

  const handleSelect = (page: NavPage) => {
    navigateTo(page, null);
    onCloseMobile();
  };

  const sidebarBody = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;
    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#0B1120] border-r border-slate-200 dark:border-slate-800/90 select-none">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800/80 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg p-1"
          >
            <CloudWatchXLogo compact={isCompact} />
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={isCompact ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  isCompact ? 'justify-center px-2' : 'justify-between'
                } ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-blue-600 dark:text-cyan-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>

                {!isCompact && item.id === 'alerts' && activeAlertCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                    {activeAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <img
              src="/src/assets/images/avatar_cloud_engineer_1796658801714.jpg"
              alt={settings.profile.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
            />
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {settings.profile.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {settings.profile.role}
                </p>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Rail */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div className={`fixed top-0 left-0 bottom-0 z-30 ${collapsed ? 'w-[72px]' : 'w-[252px]'} transition-[width] duration-200`}>
          {sidebarBody(false)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[82vw] h-full z-10">{sidebarBody(true)}</div>
        </div>
      )}
    </>
  );
};
