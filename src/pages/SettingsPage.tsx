import React, { useState } from 'react';
import { Code2, Database, Moon, Save, Server, Sun, Terminal } from 'lucide-react';
import { useMonitoring } from '../context/MonitoringContext';

export const SettingsPage: React.FC = () => {
  const { settings, theme, setTheme, updateSettings, pushToast } = useMonitoring();

  const [profile, setProfile] = useState(settings.profile);
  const [thresholds, setThresholds] = useState(settings.thresholds);
  const [notifications, setNotifications] = useState(settings.notifications);
  const [system, setSystem] = useState(settings.system);
  const [blueprintTab, setBlueprintTab] = useState<'spring' | 'python' | 'postgres'>('spring');

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(() => ({
      profile,
      thresholds,
      notifications,
      system,
    }));
    pushToast({
      title: 'Settings Saved',
      description: 'Monitoring intervals, alert thresholds, and preferences updated.',
      severity: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Platform Settings & Architecture
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure user profile, telemetry refresh rates, alert thresholds, theme, and inspect backend blueprints.
        </p>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* User Profile Settings */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <img
                src="/src/assets/images/avatar_cloud_engineer_1796658801714.jpg"
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  User Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Operator identity</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Role
                </label>
                <input
                  type="text"
                  value={profile.role}
                  onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Organization
                </label>
                <input
                  type="text"
                  value={profile.organization}
                  onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Theme & System Configuration */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Theme & System Configuration
            </h2>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Interface Theme
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Deep Navy dark mode or crisp daylight surface
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                    theme === 'dark'
                      ? 'bg-slate-800 text-cyan-300'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                    theme === 'light'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Refresh Interval (seconds)
                </label>
                <select
                  value={system.refreshIntervalSec}
                  onChange={(e) =>
                    setSystem({ ...system, refreshIntervalSec: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value={2}>2 seconds</option>
                  <option value={5}>5 seconds (Default)</option>
                  <option value={10}>10 seconds</option>
                  <option value={30}>30 seconds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Cluster Identifier
                </label>
                <input
                  type="text"
                  value={system.clusterName}
                  onChange={(e) => setSystem({ ...system, clusterName: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <span className="text-xs text-slate-700 dark:text-slate-300">
                Enable periodic simulated telemetry updates
              </span>
              <input
                type="checkbox"
                checked={system.simulationEnabled}
                onChange={(e) => setSystem({ ...system, simulationEnabled: e.target.checked })}
                className="h-4 w-4 accent-cyan-500"
              />
            </label>
          </div>

          {/* Alert Thresholds */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Resource Alert Thresholds (%)
            </h2>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  CPU Warning (%)
                </label>
                <input
                  type="number"
                  min={10}
                  max={95}
                  value={thresholds.cpuWarning}
                  onChange={(e) => setThresholds({ ...thresholds, cpuWarning: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  CPU Critical (%)
                </label>
                <input
                  type="number"
                  min={20}
                  max={99}
                  value={thresholds.cpuCritical}
                  onChange={(e) => setThresholds({ ...thresholds, cpuCritical: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  RAM Warning (%)
                </label>
                <input
                  type="number"
                  min={10}
                  max={95}
                  value={thresholds.ramWarning}
                  onChange={(e) => setThresholds({ ...thresholds, ramWarning: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  RAM Critical (%)
                </label>
                <input
                  type="number"
                  min={20}
                  max={99}
                  value={thresholds.ramCritical}
                  onChange={(e) => setThresholds({ ...thresholds, ramCritical: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  Disk Warning (%)
                </label>
                <input
                  type="number"
                  min={10}
                  max={95}
                  value={thresholds.diskWarning}
                  onChange={(e) => setThresholds({ ...thresholds, diskWarning: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
                  Disk Critical (%)
                </label>
                <input
                  type="number"
                  min={20}
                  max={99}
                  value={thresholds.diskCritical}
                  onChange={(e) => setThresholds({ ...thresholds, diskCritical: Number(e.target.value) })}
                  className="w-full h-9 px-3 rounded-lg font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Notification Preferences
            </h2>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 dark:text-slate-300">
                  Show live toast notifications when new alerts trigger
                </span>
                <input
                  type="checkbox"
                  checked={notifications.desktopAlerts}
                  onChange={(e) =>
                    setNotifications({ ...notifications, desktopAlerts: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 dark:text-slate-300">
                  Notify on Critical alerts only (mute Warning toasts)
                </span>
                <input
                  type="checkbox"
                  checked={notifications.criticalOnly}
                  onChange={(e) =>
                    setNotifications({ ...notifications, criticalOnly: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 dark:text-slate-300">
                  Daily cluster health summary digest
                </span>
                <input
                  type="checkbox"
                  checked={notifications.emailDigest}
                  onChange={(e) =>
                    setNotifications({ ...notifications, emailDigest: e.target.checked })
                  }
                  className="h-4 w-4 accent-cyan-500"
                />
              </label>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
              >
                <Save className="h-4 w-4" />
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Academic Architecture & Agent Integration Reference */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Target Production Architecture (Spring Boot · Python psutil · PostgreSQL · Docker)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Note: Current dashboard telemetry is simulated demonstration data. Blueprints below are prepared in <span className="font-mono">/architecture/</span> for production integration.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setBlueprintTab('spring')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                blueprintTab === 'spring'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Spring Boot API
            </button>
            <button
              type="button"
              onClick={() => setBlueprintTab('python')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                blueprintTab === 'python'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Python Agent
            </button>
            <button
              type="button"
              onClick={() => setBlueprintTab('postgres')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ${
                blueprintTab === 'postgres'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              PostgreSQL & Docker
            </button>
          </div>
        </div>

        <div className="rounded-lg bg-slate-950 text-slate-200 p-4 font-mono text-xs overflow-x-auto leading-relaxed">
          {blueprintTab === 'spring' && (
            <pre>{`// /architecture/spring-boot/CloudWatchXController.java
GET  /api/dashboard/overview   -> Fleet KPI summary
GET  /api/servers              -> Registered compute nodes
POST /api/servers              -> Register new server
GET  /api/metrics/{serverId}   -> Time-series resource snapshots
GET  /api/alerts               -> Threshold & heartbeat incidents
PUT  /api/alerts/{id}/resolve  -> Mark incident resolved
POST /api/heartbeat            -> Ingest Python psutil agent telemetry`}</pre>
          )}
          {blueprintTab === 'python' && (
            <pre>{`# /architecture/python-agent/cloudwatchx_agent.py
# Collects real host metrics via psutil & posts heartbeats every 5s
import psutil, requests, socket, platform

payload = {
    "hostname": socket.gethostname(),
    "os": f"{platform.system()} {platform.release()}",
    "cpuUsage": psutil.cpu_percent(interval=1),
    "ramUsage": psutil.virtual_memory().percent,
    "diskUsage": psutil.disk_usage("/").percent,
}
requests.post("http://localhost:8080/api/heartbeat", json=payload, timeout=4)`}</pre>
          )}
          {blueprintTab === 'postgres' && (
            <pre>{`-- /architecture/spring-boot/schema.sql & /architecture/docker/docker-compose.yml
Tables: servers (id, hostname, ip_address, os, region, status, last_heartbeat)
        server_metrics (id, server_id, cpu_usage, ram_usage, disk_usage, net_in_mbps, recorded_at)
        alerts (id, server_id, severity, status, metric_name, metric_value, threshold_value)
Docker: postgres:16-alpine + eclipse-temurin:21-jre-alpine + CloudWatchX React SPA`}</pre>
          )}
        </div>
      </div>
    </div>
  );
};
