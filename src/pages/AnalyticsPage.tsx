import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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

type RangeKey = '24h' | '7d' | '30d';

export const AnalyticsPage: React.FC = () => {
  const { servers, theme, pushToast } = useMonitoring();
  const [range, setRange] = useState<RangeKey>('24h');

  const onlineServers = useMemo(() => servers.filter((s) => s.status !== 'Offline'), [servers]);

  const currentAvg = useMemo(() => {
    if (onlineServers.length === 0) return { cpu: 0, ram: 0, disk: 0 };
    const cpu = Math.round(onlineServers.reduce((s, n) => s + n.cpuUsage, 0) / onlineServers.length);
    const ram = Math.round(onlineServers.reduce((s, n) => s + n.ramUsage, 0) / onlineServers.length);
    const disk = Math.round(servers.reduce((s, n) => s + n.diskUsage, 0) / servers.length);
    return { cpu, ram, disk };
  }, [onlineServers, servers]);

  // Deterministic multi-horizon analytical projection anchored to current fleet averages
  const historicalTrends = useMemo(() => {
    const labels24h = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00', 'Now'];
    const labels7d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const labels30d = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Current'];
    const labels = range === '24h' ? labels24h : range === '7d' ? labels7d : labels30d;

    const availabilityBase = Math.round(
      (onlineServers.length / Math.max(1, servers.length)) * 1000
    ) / 10;

    return labels.map((label, idx) => {
      const wave = Math.sin(idx * 1.15) * 6;
      const isLast = idx === labels.length - 1;
      const cpu = isLast ? currentAvg.cpu : Math.max(12, Math.min(95, Math.round(currentAvg.cpu - 4 + wave)));
      const ram = isLast ? currentAvg.ram : Math.max(20, Math.min(95, Math.round(currentAvg.ram - 2 + wave * 0.6)));
      const disk = isLast
        ? currentAvg.disk
        : Math.max(20, Math.min(96, Math.round(currentAvg.disk - (labels.length - 1 - idx) * 0.8)));
      const availability = isLast
        ? availabilityBase
        : Math.min(100, Number((98.4 + Math.cos(idx) * 1.2).toFixed(1)));
      return {
        period: label,
        cpu,
        ram,
        disk,
        availability,
      };
    });
  }, [currentAvg, onlineServers.length, range, servers.length]);

  const comparisonData = useMemo(
    () =>
      servers.map((s) => ({
        name: s.name,
        cpu: s.cpuUsage,
        ram: s.ramUsage,
        disk: s.diskUsage,
      })),
    [servers]
  );

  const handleExportCsv = () => {
    const header = [
      'Server Name',
      'Hostname',
      'IP Address',
      'OS',
      'Region',
      'Status',
      'CPU (%)',
      'RAM (%)',
      'Disk (%)',
      'Network In (Mbps)',
      'Network Out (Mbps)',
      'Latency (ms)',
    ];
    const rows = servers.map((s) => [
      s.name,
      s.hostname,
      s.ipAddress,
      s.os,
      s.region,
      s.status,
      s.cpuUsage,
      s.ramUsage,
      s.diskUsage,
      s.network.incomingMbps,
      s.network.outgoingMbps,
      s.network.latencyMs,
    ]);
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cloudwatchx-analytics-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Analytics Report Exported',
      description: `Downloaded CSV report for ${range} timeframe.`,
      severity: 'success',
    });
  };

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
      {/* Header + Date Filters + Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analytics & Performance Reports
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Historical resource utilization trends, fleet availability SLA, and cross-node comparisons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                ['24h', 'Last 24 Hours'],
                ['7d', 'Last 7 Days'],
                ['30d', 'Last 30 Days'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  range === key
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Export CSV Report
          </button>
        </div>
      </div>

      {/* CPU, RAM, Disk Performance Trends */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            CPU & RAM Performance Trends ({range})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Simulated fleet mean CPU and memory trajectory
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalTrends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="period" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="cpu" name="CPU Avg (%)" stroke="#06B6D4" strokeWidth={2.2} />
                <Line type="monotone" dataKey="ram" name="RAM Avg (%)" stroke="#6366F1" strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Disk Growth & Server Availability ({range})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Storage consumption trend vs. fleet availability (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historicalTrends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="period" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="availability"
                  name="Availability (%)"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="disk"
                  name="Disk Avg (%)"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Resource Utilization Comparison */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          Cross-Server Resource Utilization Comparison
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Side-by-side CPU, RAM, and Disk comparison across all registered nodes
        </p>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
              <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="cpu" name="CPU (%)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ram" name="RAM (%)" fill="#6366F1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="disk" name="Disk (%)" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
