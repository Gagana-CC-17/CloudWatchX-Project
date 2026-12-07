import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Menu,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Search,
  Server,
  Sun,
  X,
} from 'lucide-react';
import { useMonitoring } from '../../context/MonitoringContext';
import type { NavPage } from '../../types/monitoring';
import { AlertSeverityLabel } from '../ui/StatusIndicator';

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  servers: 'Servers',
  infrastructure: 'Infrastructure Topology',
  cpu: 'CPU Monitoring',
  memory: 'Memory Monitoring',
  disk: 'Disk Monitoring',
  network: 'Network Monitoring',
  alerts: 'Alert Management',
  analytics: 'Analytics & Reports',
  settings: 'Settings',
};

export const Header: React.FC<{ onOpenMobileSidebar: () => void }> = ({ onOpenMobileSidebar }) => {
  const {
    servers,
    alerts,
    settings,
    theme,
    toggleTheme,
    activePage,
    selectedServerId,
    navigateTo,
    globalSearch,
    setGlobalSearch,
    refreshTelemetry,
    isRefreshing,
    updateSettings,
    acknowledgeAlert,
  } = useMonitoring();

  const [now, setNow] = useState<Date>(() => new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeAlerts = useMemo(() => alerts.filter((a) => a.status === 'Active'), [alerts]);
  const selectedServer = useMemo(
    () => servers.find((s) => s.id === selectedServerId) || null,
    [servers, selectedServerId]
  );

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return { servers: [], pages: [] };
    const matchedServers = servers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.hostname.toLowerCase().includes(q) ||
        s.ipAddress.includes(q) ||
        s.region.toLowerCase().includes(q)
    );
    const matchedPages = (Object.entries(PAGE_TITLES) as [NavPage, string][]).filter(([, label]) =>
      label.toLowerCase().includes(q)
    );
    return { servers: matchedServers.slice(0, 5), pages: matchedPages.slice(0, 4) };
  }, [globalSearch, servers]);

  const dateTimeLabel = now.toLocaleString(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90 px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Trigger + Context Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">
            CloudWatchX
          </span>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <button
            type="button"
            onClick={() => navigateTo(activePage, null)}
            className={`font-medium whitespace-nowrap truncate ${
              selectedServer
                ? 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {PAGE_TITLES[activePage]}
          </button>
          {selectedServer && (
            <>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <span className="font-semibold text-blue-600 dark:text-cyan-400 whitespace-nowrap truncate">
                {selectedServer.name}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="relative flex-1 max-w-md">
        <div className="relative flex items-center">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search servers, IPs, or pages..."
            aria-label="Global search"
            className="w-full h-9 pl-9 pr-8 rounded-lg text-sm bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-colors"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {searchFocused && globalSearch.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0F172A] shadow-xl p-2 z-40">
            {searchResults.servers.length === 0 && searchResults.pages.length === 0 ? (
              <p className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
                No matching servers or sections for "{globalSearch}".
              </p>
            ) : (
              <div className="space-y-1">
                {searchResults.servers.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => {
                      navigateTo('servers', srv.id);
                      setSearchFocused(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Server className="h-4 w-4 text-blue-500 dark:text-cyan-400 shrink-0" />
                      <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                        {srv.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 truncate">
                        {srv.ipAddress}
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {srv.status}
                    </span>
                  </button>
                ))}
                {searchResults.pages.map(([pageId, label]) => (
                  <button
                    key={pageId}
                    type="button"
                    onClick={() => {
                      navigateTo(pageId, null);
                      setSearchFocused(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      Go to {label}
                    </span>
                    <span className="text-[11px] text-slate-400">Page</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls: Simulation Status, Date/Time, Notifications, Theme, Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Simulation Status & Controls */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 border-r border-slate-200 dark:border-slate-800 pr-3">
          <button
            type="button"
            onClick={() =>
              updateSettings((prev) => ({
                ...prev,
                system: { ...prev.system, simulationEnabled: !prev.system.simulationEnabled },
              }))
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
            title="Toggle simulated telemetry updates"
          >
            {settings.system.simulationEnabled ? (
              <>
                <Pause className="h-3.5 w-3.5 text-cyan-500" />
                <span>Simulating ({settings.system.refreshIntervalSec}s)</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-amber-500" />
                <span>Simulation Paused</span>
              </>
            )}
          </button>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {dateTimeLabel}
          </span>
        </div>

        {/* Manual Refresh */}
        <button
          type="button"
          onClick={refreshTelemetry}
          aria-label="Refresh telemetry"
          title="Refresh telemetry now"
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Toggle alert notifications"
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {activeAlerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0F172A] shadow-xl p-3 z-40">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Active Alerts ({activeAlerts.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigateTo('alerts', null);
                    setNotifOpen(false);
                  }}
                  className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline"
                >
                  Manage all
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 mt-1">
                {activeAlerts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    All cluster nodes operating within thresholds.
                  </p>
                ) : (
                  activeAlerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="py-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <AlertSeverityLabel severity={alert.severity} />
                        <span className="font-mono text-[11px] text-slate-400">
                          {new Date(alert.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                        <span className="font-semibold">{alert.serverName}:</span> {alert.message}
                      </p>
                      <div className="flex items-center gap-3 pt-0.5">
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="text-[11px] font-medium text-blue-600 dark:text-cyan-400 hover:underline"
                        >
                          Acknowledge
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('servers', alert.serverId);
                            setNotifOpen(false);
                          }}
                          className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                          Inspect node
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User Avatar Quick Link */}
        <button
          type="button"
          onClick={() => navigateTo('settings', null)}
          aria-label="Open profile settings"
          className="hidden sm:flex items-center gap-2 pl-1 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          <img
            src="/src/assets/images/avatar_cloud_engineer_1796658801714.jpg"
            alt={settings.profile.name}
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
          />
        </button>
      </div>
    </header>
  );
};
