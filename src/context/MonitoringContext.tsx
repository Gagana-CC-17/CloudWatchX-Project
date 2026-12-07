import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, INITIAL_ALERTS, INITIAL_SERVERS } from '../data/initialData';
import { apiClient } from '../services/apiClient';
import type {
  AlertItem,
  AlertSeverity,
  AppSettings,
  MonitoringThresholds,
  NavPage,
  ServerNode,
  ServerStatus,
} from '../types/monitoring';

export interface ToastNotice {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  createdAt: string;
}

interface MonitoringContextValue {
  servers: ServerNode[];
  alerts: AlertItem[];
  settings: AppSettings;
  theme: 'dark' | 'light';
  activePage: NavPage;
  selectedServerId: string | null;
  globalSearch: string;
  toasts: ToastNotice[];
  isRefreshing: boolean;
  lastUpdated: Date;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  navigateTo: (page: NavPage, serverId?: string | null) => void;
  setSelectedServerId: (id: string | null) => void;
  setGlobalSearch: (query: string) => void;
  addServer: (data: {
    name: string;
    hostname: string;
    ipAddress: string;
    os: string;
    region: string;
    role: string;
    cpuCores: number;
    totalRamGb: number;
    totalDiskGb: number;
    cpuUsage: number;
    ramUsage: number;
    diskUsage: number;
  }) => Promise<void>;
  updateServer: (id: string, patch: Partial<ServerNode>) => Promise<void>;
  removeServer: (id: string) => Promise<void>;
  simulateNodeMode: (id: string, mode: 'normal' | 'warning' | 'critical' | 'offline') => void;
  acknowledgeAlert: (id: string) => Promise<void>;
  resolveAlert: (id: string) => Promise<void>;
  updateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  refreshTelemetry: () => void;
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastNotice, 'id' | 'createdAt'>) => void;
}

const MonitoringContext = createContext<MonitoringContextValue | null>(null);

const STORAGE_KEY_SETTINGS = 'cloudwatchx_settings_v1';
const STORAGE_KEY_THEME = 'cloudwatchx_theme_v1';

function computeStatus(
  cpu: number,
  ram: number,
  disk: number,
  isOffline: boolean,
  heartbeatAgeSec: number,
  thresholds: MonitoringThresholds
): ServerStatus {
  if (isOffline || heartbeatAgeSec > thresholds.heartbeatTimeoutSec) {
    return 'Offline';
  }
  if (
    cpu >= thresholds.cpuCritical ||
    ram >= thresholds.ramCritical ||
    disk >= thresholds.diskCritical
  ) {
    return 'Critical';
  }
  if (
    cpu >= thresholds.cpuWarning ||
    ram >= thresholds.ramWarning ||
    disk >= thresholds.diskWarning
  ) {
    return 'Warning';
  }
  return 'Online';
}

export const MonitoringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [servers, setServers] = useState<ServerNode[]>(INITIAL_SERVERS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date());

  const tickRef = useRef(0);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Sync HTML .dark class whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Initial sync with backend API if reachable
  useEffect(() => {
    let active = true;
    Promise.all([apiClient.getServers(), apiClient.getAlerts()])
      .then(([apiServers, apiAlerts]) => {
        if (!active) return;
        if (Array.isArray(apiServers) && apiServers.length > 0) {
          setServers(apiServers);
        }
        if (Array.isArray(apiAlerts) && apiAlerts.length > 0) {
          setAlerts(apiAlerts);
        }
      })
      .catch(() => {
        // Fallback gracefully to consistent local demonstration dataset
      });
    return () => {
      active = false;
    };
  }, []);

  const pushToast = useCallback((toast: Omit<ToastNotice, 'id' | 'createdAt'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const notice: ToastNotice = {
      ...toast,
      id,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setToasts((prev) => [notice, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const evaluateAlertsForServers = useCallback(
    (updatedServers: ServerNode[], thresholds: MonitoringThresholds) => {
      setAlerts((prevAlerts) => {
        const nextAlerts = [...prevAlerts];
        const newNotifications: ToastNotice[] = [];

        const maybeAddAlert = (
          srv: ServerNode,
          metric: AlertItem['metric'],
          severity: AlertSeverity,
          value: number,
          threshold: number,
          message: string
        ) => {
          const exists = nextAlerts.some(
            (a) =>
              a.serverId === srv.id &&
              a.metric === metric &&
              a.severity === severity &&
              a.status !== 'Resolved'
          );
          if (!exists) {
            const alert: AlertItem = {
              id: `alt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              serverId: srv.id,
              serverName: srv.name,
              severity,
              status: 'Active',
              metric,
              value,
              threshold,
              message,
              createdAt: new Date().toISOString(),
            };
            nextAlerts.unshift(alert);
            newNotifications.push({
              id: `toast-${alert.id}`,
              title: `${severity} Alert · ${srv.name}`,
              description: message,
              severity: severity === 'Critical' ? 'critical' : 'warning',
              createdAt: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }),
            });
          }
        };

        for (const srv of updatedServers) {
          if (srv.status === 'Offline') {
            maybeAddAlert(
              srv,
              'Heartbeat',
              'Critical',
              srv.heartbeatAgeSec,
              thresholds.heartbeatTimeoutSec,
              `${srv.name} is offline or missed heartbeat (${srv.heartbeatAgeSec}s > ${thresholds.heartbeatTimeoutSec}s).`
            );
            continue;
          }

          if (srv.cpuUsage >= thresholds.cpuCritical) {
            maybeAddAlert(
              srv,
              'CPU',
              'Critical',
              srv.cpuUsage,
              thresholds.cpuCritical,
              `CPU utilization reached ${srv.cpuUsage}% (threshold ${thresholds.cpuCritical}%).`
            );
          } else if (srv.cpuUsage >= thresholds.cpuWarning) {
            maybeAddAlert(
              srv,
              'CPU',
              'Warning',
              srv.cpuUsage,
              thresholds.cpuWarning,
              `CPU utilization elevated at ${srv.cpuUsage}% (warning ${thresholds.cpuWarning}%).`
            );
          }

          if (srv.ramUsage >= thresholds.ramCritical) {
            maybeAddAlert(
              srv,
              'RAM',
              'Critical',
              srv.ramUsage,
              thresholds.ramCritical,
              `Memory usage reached ${srv.ramUsage}% (threshold ${thresholds.ramCritical}%).`
            );
          } else if (srv.ramUsage >= thresholds.ramWarning) {
            maybeAddAlert(
              srv,
              'RAM',
              'Warning',
              srv.ramUsage,
              thresholds.ramWarning,
              `Memory usage elevated at ${srv.ramUsage}% (warning ${thresholds.ramWarning}%).`
            );
          }

          if (srv.diskUsage >= thresholds.diskCritical) {
            maybeAddAlert(
              srv,
              'Disk',
              'Critical',
              srv.diskUsage,
              thresholds.diskCritical,
              `Disk utilization reached ${srv.diskUsage}% (threshold ${thresholds.diskCritical}%).`
            );
          }
        }

        if (newNotifications.length > 0 && settingsRef.current.notifications.desktopAlerts) {
          const filtered = settingsRef.current.notifications.criticalOnly
            ? newNotifications.filter((n) => n.severity === 'critical')
            : newNotifications;
          if (filtered.length > 0) {
            setToasts((prev) => [...filtered, ...prev].slice(0, 4));
          }
        }

        return nextAlerts;
      });
    },
    []
  );

  // Controlled periodic metric update (deterministic smooth wave rather than chaotic random jumps)
  const stepSimulation = useCallback(() => {
    tickRef.current += 1;
    const tick = tickRef.current;
    const thresholds = settingsRef.current.thresholds;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    setServers((prev) => {
      const next = prev.map((srv, idx) => {
        if (srv.status === 'Offline') {
          const nextAge = srv.heartbeatAgeSec + settingsRef.current.system.refreshIntervalSec;
          const nextHistory = [
            ...srv.history.slice(1),
            {
              timestamp: nowLabel,
              cpu: 0,
              ram: 0,
              disk: srv.diskUsage,
              netIn: 0,
              netOut: 0,
              latency: 0,
            },
          ];
          return {
            ...srv,
            heartbeatAgeSec: nextAge,
            history: nextHistory,
          };
        }

        const wave = Math.sin(tick * 0.55 + idx * 1.7);
        const microWave = Math.cos(tick * 0.35 + idx * 0.9);
        const clamp = (val: number, min = 3, max = 99) => Math.round(Math.max(min, Math.min(max, val)));

        const nextCpu = clamp(srv.cpuUsage + wave * 2.2);
        const nextRam = clamp(srv.ramUsage + microWave * 1.1);
        const nextDisk = srv.diskUsage; // Disk changes slowly
        const nextIn = Math.max(12, Math.round(srv.network.incomingMbps + wave * 24));
        const nextOut = Math.max(10, Math.round(srv.network.outgoingMbps + microWave * 19));
        const nextLatency = Math.max(4, Math.round(srv.network.latencyMs + wave * 2));
        const nextNetUtil = clamp(Math.round((nextIn + nextOut) / 20), 4, 98);

        const nextStatus = computeStatus(nextCpu, nextRam, nextDisk, false, 2, thresholds);
        const nextHistory = [
          ...srv.history.slice(1),
          {
            timestamp: nowLabel,
            cpu: nextCpu,
            ram: nextRam,
            disk: nextDisk,
            netIn: nextIn,
            netOut: nextOut,
            latency: nextLatency,
          },
        ];

        return {
          ...srv,
          cpuUsage: nextCpu,
          peakCpuUsage: Math.max(srv.peakCpuUsage, nextCpu),
          ramUsage: nextRam,
          status: nextStatus,
          lastHeartbeat: new Date().toISOString(),
          heartbeatAgeSec: 2 + (idx % 4),
          network: {
            ...srv.network,
            incomingMbps: nextIn,
            outgoingMbps: nextOut,
            utilizationPercent: nextNetUtil,
            latencyMs: nextLatency,
            totalTransferredGb: Number((srv.network.totalTransferredGb + (nextIn + nextOut) * 0.0006).toFixed(1)),
          },
          history: nextHistory,
        };
      });

      evaluateAlertsForServers(next, thresholds);
      return next;
    });

    setLastUpdated(new Date());
  }, [evaluateAlertsForServers]);

  useEffect(() => {
    if (!settings.system.simulationEnabled) return;
    const intervalMs = Math.max(2000, settings.system.refreshIntervalSec * 1000);
    const timer = setInterval(stepSimulation, intervalMs);
    return () => clearInterval(timer);
  }, [settings.system.simulationEnabled, settings.system.refreshIntervalSec, stepSimulation]);

  const refreshTelemetry = useCallback(() => {
    setIsRefreshing(true);
    stepSimulation();
    setTimeout(() => setIsRefreshing(false), 350);
  }, [stepSimulation]);

  const setTheme = useCallback((nextTheme: 'dark' | 'light') => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateTo = useCallback((page: NavPage, serverId: string | null = null) => {
    setActivePage(page);
    setSelectedServerId(serverId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addServer = useCallback(
    async (data: {
      name: string;
      hostname: string;
      ipAddress: string;
      os: string;
      region: string;
      role: string;
      cpuCores: number;
      totalRamGb: number;
      totalDiskGb: number;
      cpuUsage: number;
      ramUsage: number;
      diskUsage: number;
    }) => {
      const status = computeStatus(
        data.cpuUsage,
        data.ramUsage,
        data.diskUsage,
        false,
        2,
        settingsRef.current.thresholds
      );
      const now = Date.now();
      const history = Array.from({ length: 24 }, (_, i) => {
        const ts = new Date(now - (23 - i) * 5 * 60 * 1000).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });
        return {
          timestamp: ts,
          cpu: Math.max(4, Math.min(98, Math.round(data.cpuUsage + Math.sin(i) * 4))),
          ram: Math.max(8, Math.min(98, Math.round(data.ramUsage + Math.cos(i) * 2))),
          disk: data.diskUsage,
          netIn: 210,
          netOut: 165,
          latency: 13,
        };
      });

      const newNode: ServerNode = {
        id: `srv-${Date.now().toString().slice(-5)}`,
        name: data.name,
        hostname: data.hostname,
        ipAddress: data.ipAddress,
        os: data.os,
        region: data.region,
        role: data.role,
        cpuCores: data.cpuCores,
        cpuModel: 'AMD EPYC 7543P',
        totalRamGb: data.totalRamGb,
        totalDiskGb: data.totalDiskGb,
        cpuUsage: data.cpuUsage,
        peakCpuUsage: data.cpuUsage,
        ramUsage: data.ramUsage,
        diskUsage: data.diskUsage,
        status,
        lastHeartbeat: new Date().toISOString(),
        heartbeatAgeSec: 2,
        uptimeHours: 1,
        loadAvg: [Number((data.cpuUsage / 25).toFixed(2)), 0.85, 0.72],
        partitions: [
          {
            mount: '/',
            filesystem: 'ext4',
            totalGb: Math.round(data.totalDiskGb * 0.3),
            usedGb: Math.round(data.totalDiskGb * 0.3 * (data.diskUsage / 100)),
            utilization: data.diskUsage,
          },
          {
            mount: '/data',
            filesystem: 'xfs',
            totalGb: Math.round(data.totalDiskGb * 0.7),
            usedGb: Math.round(data.totalDiskGb * 0.7 * (data.diskUsage / 100)),
            utilization: data.diskUsage,
          },
        ],
        network: {
          incomingMbps: 210,
          outgoingMbps: 165,
          utilizationPercent: 22,
          latencyMs: 13,
          packetsDropped: 0,
          totalTransferredGb: 18.4,
        },
        history,
      };

      try {
        const created = await apiClient.createServer(newNode);
        setServers((prev) => [...prev, { ...newNode, ...created }]);
      } catch {
        setServers((prev) => [...prev, newNode]);
      }

      evaluateAlertsForServers([newNode], settingsRef.current.thresholds);
      pushToast({
        title: `Server Registered · ${data.name}`,
        description: `${data.hostname} (${data.ipAddress}) added to cluster telemetry.`,
        severity: 'success',
      });
    },
    [evaluateAlertsForServers, pushToast]
  );

  const updateServer = useCallback(
    async (id: string, patch: Partial<ServerNode>) => {
      setServers((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          const next = { ...s, ...patch };
          const isOffline = (patch.status ?? s.status) === 'Offline';
          if (!isOffline) {
            next.status = computeStatus(
              next.cpuUsage,
              next.ramUsage,
              next.diskUsage,
              false,
              next.heartbeatAgeSec,
              settingsRef.current.thresholds
            );
          }
          return next;
        })
      );
      try {
        await apiClient.updateServer(id, patch);
      } catch {
        // local state already updated
      }
      pushToast({
        title: 'Server Updated',
        description: 'Node configuration and monitoring targets saved.',
        severity: 'info',
      });
    },
    [pushToast]
  );

  const removeServer = useCallback(
    async (id: string) => {
      const target = servers.find((s) => s.id === id);
      setServers((prev) => prev.filter((s) => s.id !== id));
      setAlerts((prev) => prev.filter((a) => a.serverId !== id));
      if (selectedServerId === id) {
        setSelectedServerId(null);
      }
      try {
        await apiClient.deleteServer(id);
      } catch {
        // local state updated
      }
      if (target) {
        pushToast({
          title: `Server Removed · ${target.name}`,
          description: 'Node decommissioned from CloudWatchX inventory.',
          severity: 'info',
        });
      }
    },
    [pushToast, selectedServerId, servers]
  );

  const simulateNodeMode = useCallback(
    (id: string, mode: 'normal' | 'warning' | 'critical' | 'offline') => {
      setServers((prev) => {
        const next = prev.map((s) => {
          if (s.id !== id) return s;
          if (mode === 'offline') {
            return {
              ...s,
              cpuUsage: 0,
              ramUsage: 0,
              status: 'Offline' as ServerStatus,
              heartbeatAgeSec: settingsRef.current.thresholds.heartbeatTimeoutSec + 15,
              network: { ...s.network, incomingMbps: 0, outgoingMbps: 0, utilizationPercent: 0, latencyMs: 0 },
            };
          }
          if (mode === 'critical') {
            return {
              ...s,
              cpuUsage: 93,
              peakCpuUsage: Math.max(s.peakCpuUsage, 93),
              ramUsage: 89,
              status: 'Critical' as ServerStatus,
              lastHeartbeat: new Date().toISOString(),
              heartbeatAgeSec: 2,
            };
          }
          if (mode === 'warning') {
            return {
              ...s,
              cpuUsage: 74,
              peakCpuUsage: Math.max(s.peakCpuUsage, 74),
              ramUsage: 79,
              status: 'Warning' as ServerStatus,
              lastHeartbeat: new Date().toISOString(),
              heartbeatAgeSec: 2,
            };
          }
          return {
            ...s,
            cpuUsage: 28,
            ramUsage: 46,
            diskUsage: Math.min(s.diskUsage, 62),
            status: 'Online' as ServerStatus,
            lastHeartbeat: new Date().toISOString(),
            heartbeatAgeSec: 2,
            network: { ...s.network, incomingMbps: 310, outgoingMbps: 245, utilizationPercent: 31, latencyMs: 11 },
          };
        });
        evaluateAlertsForServers(next, settingsRef.current.thresholds);
        return next;
      });
    },
    [evaluateAlertsForServers]
  );

  const acknowledgeAlert = useCallback(
    async (id: string) => {
      const now = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'Acknowledged', acknowledgedAt: now } : a))
      );
      try {
        await apiClient.acknowledgeAlert(id);
      } catch {
        // local state updated
      }
      pushToast({
        title: 'Alert Acknowledged',
        description: 'Incident marked as acknowledged by operator.',
        severity: 'info',
      });
    },
    [pushToast]
  );

  const resolveAlert = useCallback(
    async (id: string) => {
      const now = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'Resolved', resolvedAt: now } : a))
      );
      try {
        await apiClient.resolveAlert(id);
      } catch {
        // local state updated
      }
      pushToast({
        title: 'Alert Resolved',
        description: 'Incident moved to alert history log.',
        severity: 'success',
      });
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        // Re-evaluate all servers against updated thresholds immediately
        setServers((prevServers) => {
          const reEvaluated = prevServers.map((s) => ({
            ...s,
            status: computeStatus(
              s.cpuUsage,
              s.ramUsage,
              s.diskUsage,
              s.status === 'Offline',
              s.heartbeatAgeSec,
              next.thresholds
            ),
          }));
          evaluateAlertsForServers(reEvaluated, next.thresholds);
          return reEvaluated;
        });
        return next;
      });
    },
    [evaluateAlertsForServers]
  );

  const value = useMemo<MonitoringContextValue>(
    () => ({
      servers,
      alerts,
      settings,
      theme,
      activePage,
      selectedServerId,
      globalSearch,
      toasts,
      isRefreshing,
      lastUpdated,
      setTheme,
      toggleTheme,
      navigateTo,
      setSelectedServerId,
      setGlobalSearch,
      addServer,
      updateServer,
      removeServer,
      simulateNodeMode,
      acknowledgeAlert,
      resolveAlert,
      updateSettings,
      refreshTelemetry,
      dismissToast,
      pushToast,
    }),
    [
      servers,
      alerts,
      settings,
      theme,
      activePage,
      selectedServerId,
      globalSearch,
      toasts,
      isRefreshing,
      lastUpdated,
      setTheme,
      toggleTheme,
      navigateTo,
      setGlobalSearch,
      addServer,
      updateServer,
      removeServer,
      simulateNodeMode,
      acknowledgeAlert,
      resolveAlert,
      updateSettings,
      refreshTelemetry,
      dismissToast,
      pushToast,
    ]
  );

  return <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>;
};

export function useMonitoring(): MonitoringContextValue {
  const ctx = useContext(MonitoringContext);
  if (!ctx) {
    throw new Error('useMonitoring must be used within MonitoringProvider');
  }
  return ctx;
}
