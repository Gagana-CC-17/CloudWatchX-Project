import React from 'react';
import {
  ArrowLeft,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Power,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMonitoring } from '../context/MonitoringContext';
import { ServerStatusBadge, UtilizationBar } from '../components/ui/StatusIndicator';

export const ServerDetailsPage: React.FC<{ serverId: string }> = ({ serverId }) => {
  const {
    servers,
    alerts,
    theme,
    settings,
    navigateTo,
    simulateNodeMode,
    acknowledgeAlert,
    resolveAlert,
  } = useMonitoring();

  const server = servers.find((s) => s.id === serverId);

  if (!server) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/90 p-10 text-center space-y-3">
        <p className="text-base font-semibold text-slate-900 dark:text-white">Server not found</p>
        <button
          type="button"
          onClick={() => navigateTo('servers', null)}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
        >
          Back to Servers
        </button>
      </div>
    );
  }

  const nodeAlerts = alerts.filter((a) => a.serverId === server.id);
  const usedRamGb = ((server.totalRamGb * server.ramUsage) / 100).toFixed(1);
  const usedDiskGb = ((server.totalDiskGb * server.diskUsage) / 100).toFixed(0);

  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#334155' : '#CBD5E1',
    borderRadius: '0.75rem',
    color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigateTo('servers', null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Server Inventory
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {server.name}
            </h1>
            <ServerStatusBadge status={server.status} />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono">{server.hostname}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{server.ipAddress}</span>
            <span aria-hidden="true">·</span>
            <span>{server.os}</span>
            <span aria-hidden="true">·</span>
            <span>{server.region}</span>
            <span aria-hidden="true">·</span>
            <span>{server.role}</span>
          </div>
        </div>

        {/* Interactive Node Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Simulate State:</span>
          <button
            type="button"
            onClick={() => simulateNodeMode(server.id, 'normal')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
          >
            Normal Load
          </button>
          <button
            type="button"
            onClick={() => simulateNodeMode(server.id, 'warning')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
          >
            <Zap className="h-3.5 w-3.5" />
            Warning Spike
          </button>
          <button
            type="button"
            onClick={() => simulateNodeMode(server.id, 'critical')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Critical Stress
          </button>
          <button
            type="button"
            onClick={() => simulateNodeMode(server.id, 'offline')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Power className="h-3.5 w-3.5" />
            Force Offline
          </button>
        </div>
      </div>

      {/* Hardware & Telemetry KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>CPU Utilization</span>
            <Cpu className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {server.cpuUsage}%
          </p>
          <UtilizationBar
            value={server.cpuUsage}
            warningAt={settings.thresholds.cpuWarning}
            criticalAt={settings.thresholds.cpuCritical}
            showLabel={false}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {server.cpuCores} vCPU · Peak {server.peakCpuUsage}% · Load {server.loadAvg.join(', ')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Memory Allocation</span>
            <MemoryStick className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {server.ramUsage}%
          </p>
          <UtilizationBar
            value={server.ramUsage}
            warningAt={settings.thresholds.ramWarning}
            criticalAt={settings.thresholds.ramCritical}
            showLabel={false}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {usedRamGb} GB used / {server.totalRamGb} GB DDR5
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Storage Capacity</span>
            <HardDrive className="h-4 w-4 text-blue-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {server.diskUsage}%
          </p>
          <UtilizationBar
            value={server.diskUsage}
            warningAt={settings.thresholds.diskWarning}
            criticalAt={settings.thresholds.diskCritical}
            showLabel={false}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {usedDiskGb} GB used / {server.totalDiskGb} GB NVMe
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Network Interface</span>
            <Network className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {server.network.incomingMbps + server.network.outgoingMbps} Mbps
          </p>
          <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
            In {server.network.incomingMbps} / Out {server.network.outgoingMbps} Mbps
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Latency {server.network.latencyMs}ms · Uptime {server.uptimeHours}h
          </p>
        </div>
      </div>

      {/* Per-Server Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            CPU & Memory History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Simulated resource trajectory for {server.name}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={server.history} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="timestamp" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="cpu"
                  name="CPU (%)"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="ram"
                  name="RAM (%)"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Network I/O & Latency
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Throughput (Mbps) and round-trip latency (ms)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={server.history} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="timestamp" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="netIn" name="Inbound (Mbps)" stroke="#3B82F6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="netOut" name="Outbound (Mbps)" stroke="#06B6D4" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Partitions & Node Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Mounted Disk Partitions
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Mount</th>
                  <th className="py-3 px-4">FS</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4 min-w-[140px]">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {server.partitions.map((p) => (
                  <tr key={p.mount}>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                      {p.mount}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">
                      {p.filesystem}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                      {p.usedGb} / {p.totalGb} GB
                    </td>
                    <td className="py-3 px-4">
                      <UtilizationBar
                        value={p.utilization}
                        warningAt={settings.thresholds.diskWarning}
                        criticalAt={settings.thresholds.diskCritical}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Node Alert History ({nodeAlerts.length})
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              CPU: {server.cpuModel}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {nodeAlerts.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No alerts recorded for {server.name}.
              </p>
            ) : (
              nodeAlerts.map((alert) => (
                <div key={alert.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          alert.severity === 'Critical'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 dark:text-slate-400">{alert.status}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{alert.message}</p>
                  </div>
                  {alert.status !== 'Resolved' && (
                    <div className="flex items-center gap-2 shrink-0">
                      {alert.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="px-2 py-1 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          Ack
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="px-2 py-1 rounded text-[11px] font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      >
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
