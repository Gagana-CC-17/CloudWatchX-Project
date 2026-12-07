import React, { useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  Check,
  Cpu,
  HardDrive,
  MemoryStick,
  Server,
  WifiOff,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMonitoring } from '../context/MonitoringContext';
import {
  AlertSeverityLabel,
  AlertStateLabel,
  ServerStatusBadge,
  UtilizationBar,
} from '../components/ui/StatusIndicator';

export const OverviewPage: React.FC = () => {
  const {
    servers,
    alerts,
    theme,
    settings,
    navigateTo,
    acknowledgeAlert,
    resolveAlert,
  } = useMonitoring();

  const onlineServers = useMemo(() => servers.filter((s) => s.status !== 'Offline'), [servers]);
  const offlineServers = useMemo(() => servers.filter((s) => s.status === 'Offline'), [servers]);
  const activeAlerts = useMemo(() => alerts.filter((a) => a.status === 'Active'), [alerts]);

  const avgCpu = useMemo(() => {
    if (onlineServers.length === 0) return 0;
    return Math.round(onlineServers.reduce((sum, s) => sum + s.cpuUsage, 0) / onlineServers.length);
  }, [onlineServers]);

  const avgRam = useMemo(() => {
    if (onlineServers.length === 0) return 0;
    return Math.round(onlineServers.reduce((sum, s) => sum + s.ramUsage, 0) / onlineServers.length);
  }, [onlineServers]);

  // Aggregate CPU & Network time series across active cluster nodes
  const clusterTimeline = useMemo(() => {
    const sampleServer = servers.find((s) => s.history.length > 0);
    if (!sampleServer) return [];
    return sampleServer.history.map((point, idx) => {
      let cpuSum = 0;
      let peakCpu = 0;
      let ramSum = 0;
      let netInSum = 0;
      let netOutSum = 0;
      let count = 0;

      for (const s of servers) {
        const pt = s.history[idx];
        if (!pt) continue;
        if (s.status !== 'Offline' || pt.cpu > 0) {
          cpuSum += pt.cpu;
          ramSum += pt.ram;
          peakCpu = Math.max(peakCpu, pt.cpu);
          count += 1;
        }
        netInSum += pt.netIn;
        netOutSum += pt.netOut;
      }

      return {
        time: point.timestamp,
        avgCpu: count > 0 ? Math.round(cpuSum / count) : 0,
        peakCpu,
        avgRam: count > 0 ? Math.round(ramSum / count) : 0,
        netIn: netInSum,
        netOut: netOutSum,
      };
    });
  }, [servers]);

  const resourceByServer = useMemo(
    () =>
      servers.map((s) => ({
        name: s.name,
        cpu: s.cpuUsage,
        ram: s.ramUsage,
        disk: s.diskUsage,
      })),
    [servers]
  );

  const availabilityData = useMemo(() => {
    const counts = {
      Online: servers.filter((s) => s.status === 'Online').length,
      Warning: servers.filter((s) => s.status === 'Warning').length,
      Critical: servers.filter((s) => s.status === 'Critical').length,
      Offline: servers.filter((s) => s.status === 'Offline').length,
    };
    return [
      { name: 'Online', value: counts.Online, color: '#10b981' },
      { name: 'Warning', value: counts.Warning, color: '#f59e0b' },
      { name: 'Critical', value: counts.Critical, color: '#ef4444' },
      { name: 'Offline', value: counts.Offline, color: '#64748b' },
    ].filter((d) => d.value > 0);
  }, [servers]);

  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#334155' : '#CBD5E1',
    borderRadius: '0.75rem',
    color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
    fontSize: '12px',
  };

  const summaryCards = [
    {
      label: 'Total Servers',
      value: servers.length,
      unit: 'nodes',
      icon: Server,
      status: 'Registered Inventory',
      trend: '+1 this week',
      trendUp: true,
      accent: 'text-blue-600 dark:text-blue-400',
      onClick: () => navigateTo('servers', null),
    },
    {
      label: 'Online Servers',
      value: onlineServers.length,
      unit: `/ ${servers.length}`,
      icon: Activity,
      status: `${Math.round((onlineServers.length / Math.max(1, servers.length)) * 100)}% reachable`,
      trend: 'Heartbeat OK',
      trendUp: true,
      accent: 'text-emerald-600 dark:text-emerald-400',
      onClick: () => navigateTo('servers', null),
    },
    {
      label: 'Offline Servers',
      value: offlineServers.length,
      unit: 'nodes',
      icon: WifiOff,
      status: offlineServers.length > 0 ? 'Attention required' : 'All reachable',
      trend: offlineServers.length > 0 ? 'Missed heartbeat' : 'Zero outages',
      trendUp: offlineServers.length === 0,
      accent: offlineServers.length > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500',
      onClick: () => navigateTo('servers', null),
    },
    {
      label: 'Average CPU Usage',
      value: `${avgCpu}%`,
      unit: '',
      icon: Cpu,
      status: avgCpu >= settings.thresholds.cpuWarning ? 'Elevated load' : 'Nominal',
      trend: `Warn ${settings.thresholds.cpuWarning}%`,
      trendUp: avgCpu < settings.thresholds.cpuWarning,
      accent: 'text-cyan-600 dark:text-cyan-400',
      onClick: () => navigateTo('cpu', null),
    },
    {
      label: 'Average RAM Usage',
      value: `${avgRam}%`,
      unit: '',
      icon: MemoryStick,
      status: avgRam >= settings.thresholds.ramWarning ? 'High pressure' : 'Balanced',
      trend: `Warn ${settings.thresholds.ramWarning}%`,
      trendUp: avgRam < settings.thresholds.ramWarning,
      accent: 'text-indigo-600 dark:text-indigo-400',
      onClick: () => navigateTo('memory', null),
    },
    {
      label: 'Active Alerts',
      value: activeAlerts.length,
      unit: 'open',
      icon: BellRing,
      status: activeAlerts.some((a) => a.severity === 'Critical') ? 'Critical present' : 'Monitored',
      trend: `${alerts.filter((a) => a.status === 'Resolved').length} resolved`,
      trendUp: activeAlerts.length === 0,
      accent: activeAlerts.length > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400',
      onClick: () => navigateTo('alerts', null),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Heading & Demonstration Notice */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            CloudWatchX Overview
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Monitor, analyze and manage your distributed server infrastructure.
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
          <span>Simulated Demonstration Telemetry</span>
          <span aria-hidden="true">·</span>
          <span>Cluster: {settings.system.clusterName}</span>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4 hover:border-blue-400/60 dark:hover:border-cyan-500/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${card.accent}`} />
              </div>

              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {card.value}
                </span>
                {card.unit && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">{card.unit}</span>
                )}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-600 dark:text-slate-300 truncate">{card.status}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-medium shrink-0 ${
                    card.trendUp
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {card.trendUp ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {card.trend}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Primary Charts Row: CPU Over Time + Network Traffic */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* 1. CPU Utilization Over Time */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                CPU Utilization Over Time
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cluster average vs. peak node CPU load (%)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('cpu', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              CPU Details
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={clusterTimeline} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="cpuAvgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cpuPeakGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="avgCpu"
                  name="Cluster Avg CPU (%)"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  fill="url(#cpuAvgGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="peakCpu"
                  name="Peak Node CPU (%)"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#cpuPeakGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Network Traffic */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Network Traffic Throughput
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aggregate incoming vs. outgoing traffic (Mbps)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('network', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Network Monitor
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={clusterTimeline} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} unit=" Mb" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="netIn"
                  name="Incoming (Mbps)"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="netOut"
                  name="Outgoing (Mbps)"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Secondary Charts Row: Memory Consumption, Disk Usage, Server Availability */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 2. Memory Consumption */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Memory Consumption
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">RAM utilization per node (%)</p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('memory', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Memory
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceByServer} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="ram" name="RAM Usage (%)" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Disk Usage */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Disk Usage</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Storage capacity consumed per server (%)
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('disk', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Storage
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceByServer} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="disk" name="Disk Usage (%)" radius={[4, 4, 0, 0]}>
                  {resourceByServer.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.disk >= settings.thresholds.diskCritical
                          ? '#ef4444'
                          : entry.disk >= settings.thresholds.diskWarning
                          ? '#f59e0b'
                          : '#06B6D4'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Server Availability */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Server Availability
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fleet health status breakdown
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('infrastructure', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Topology
            </button>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={availabilityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {availabilityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Server Health Overview Table & Recent Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Server Health Overview Table */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Server Health Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any server row to open live node diagnostics
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('servers', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Manage Servers
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Server</th>
                  <th className="py-3 px-4">IP / Region</th>
                  <th className="py-3 px-4 min-w-[120px]">CPU</th>
                  <th className="py-3 px-4 min-w-[120px]">RAM</th>
                  <th className="py-3 px-4 min-w-[120px]">Disk</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {servers.map((srv) => (
                  <tr
                    key={srv.id}
                    onClick={() => navigateTo('servers', srv.id)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {srv.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                        {srv.os}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs text-slate-700 dark:text-slate-300">
                        {srv.ipAddress}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{srv.region}</p>
                    </td>
                    <td className="py-3 px-4">
                      <UtilizationBar
                        value={srv.cpuUsage}
                        warningAt={settings.thresholds.cpuWarning}
                        criticalAt={settings.thresholds.cpuCritical}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <UtilizationBar
                        value={srv.ramUsage}
                        warningAt={settings.thresholds.ramWarning}
                        criticalAt={settings.thresholds.ramCritical}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <UtilizationBar
                        value={srv.diskUsage}
                        warningAt={settings.thresholds.diskWarning}
                        criticalAt={settings.thresholds.diskCritical}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <ServerStatusBadge status={srv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Alerts Section */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Alerts</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Threshold breaches and heartbeat events
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('alerts', null)}
              className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 flex-1 overflow-y-auto max-h-[380px]">
            {alerts.slice(0, 6).map((alert) => (
              <div key={alert.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <AlertSeverityLabel severity={alert.severity} />
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => navigateTo('servers', alert.serverId)}
                      className="font-semibold text-slate-800 dark:text-slate-200 hover:underline"
                    >
                      {alert.serverName}
                    </button>
                  </div>
                  <AlertStateLabel status={alert.status} />
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {alert.message}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-[11px] text-slate-400">
                    {new Date(alert.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>

                  {alert.status !== 'Resolved' && (
                    <div className="flex items-center gap-2">
                      {alert.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                      >
                        <Check className="h-3 w-3" />
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
