import React, { useMemo, useState } from 'react';
import { HardDrive } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMonitoring } from '../context/MonitoringContext';
import { UtilizationBar } from '../components/ui/StatusIndicator';

export const DiskMonitoringPage: React.FC = () => {
  const { servers, settings, theme, navigateTo } = useMonitoring();
  const [serverFilter, setServerFilter] = useState<string>('all');

  const storageSummary = useMemo(() => {
    const totalGb = servers.reduce((acc, s) => acc + s.totalDiskGb, 0);
    const usedGb = servers.reduce((acc, s) => acc + (s.totalDiskGb * s.diskUsage) / 100, 0);
    const availableGb = Math.max(0, totalGb - usedGb);
    const pct = totalGb > 0 ? Math.round((usedGb / totalGb) * 100) : 0;
    return {
      totalGb,
      usedGb: Math.round(usedGb),
      availableGb: Math.round(availableGb),
      pct,
    };
  }, [servers]);

  const allPartitions = useMemo(() => {
    const rows = servers.flatMap((srv) =>
      srv.partitions.map((p) => ({
        serverId: srv.id,
        serverName: srv.name,
        ...p,
        availableGb: p.totalGb - p.usedGb,
      }))
    );
    if (serverFilter === 'all') return rows;
    return rows.filter((r) => r.serverId === serverFilter);
  }, [servers, serverFilter]);

  const chartData = useMemo(
    () =>
      servers.map((s) => ({
        name: s.name,
        usedGb: Math.round((s.totalDiskGb * s.diskUsage) / 100),
        freeGb: Math.round(s.totalDiskGb - (s.totalDiskGb * s.diskUsage) / 100),
        utilization: s.diskUsage,
      })),
    [servers]
  );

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Disk & Storage Monitoring
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          NVMe & block volume utilization, capacity headroom, and partition mount points across all servers.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Disk Capacity</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {(storageSummary.totalGb / 1000).toFixed(1)} TB
          </p>
          <p className="font-mono text-xs text-slate-500 dark:text-slate-400 mt-1">
            {storageSummary.totalGb} GB provisioned
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Used Storage</p>
          <p className="font-display text-2xl font-bold tabular-nums text-blue-600 dark:text-cyan-400 mt-2">
            {storageSummary.usedGb} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Allocated block storage</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Available Storage</p>
          <p className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-2">
            {storageSummary.availableGb} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Remaining capacity</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Fleet Disk Utilization</span>
            <HardDrive className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {storageSummary.pct}%
          </p>
          <div className="mt-2">
            <UtilizationBar
              value={storageSummary.pct}
              warningAt={settings.thresholds.diskWarning}
              criticalAt={settings.thresholds.diskCritical}
              showLabel={false}
            />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Disk Utilization by Server (%)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Critical alert triggers at {settings.thresholds.diskCritical}% capacity
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="utilization" name="Disk Utilization (%)" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.utilization >= settings.thresholds.diskCritical
                          ? '#EF4444'
                          : entry.utilization >= settings.thresholds.diskWarning
                          ? '#F59E0B'
                          : '#06B6D4'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Used vs. Free Capacity (GB)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Absolute storage footprint per host
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} unit=" GB" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="usedGb" name="Used (GB)" stackId="disk" fill="#3B82F6" />
                <Bar dataKey="freeGb" name="Free (GB)" stackId="disk" fill="#334155" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Partitions Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Disk Partitions & Mount Points
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {allPartitions.length} mounted volumes
            </p>
          </div>
          <select
            value={serverFilter}
            onChange={(e) => setServerFilter(e.target.value)}
            aria-label="Filter partitions by server"
            className="h-9 px-3 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Servers</option>
            {servers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Server</th>
                <th className="py-3 px-4">Mount Point</th>
                <th className="py-3 px-4">Filesystem</th>
                <th className="py-3 px-4">Used</th>
                <th className="py-3 px-4">Available</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4 min-w-[150px]">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {allPartitions.map((p) => (
                <tr
                  key={`${p.serverId}-${p.mount}`}
                  onClick={() => navigateTo('servers', p.serverId)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {p.serverName}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">{p.mount}</td>
                  <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{p.filesystem}</td>
                  <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">{p.usedGb} GB</td>
                  <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400">
                    {p.availableGb} GB
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{p.totalGb} GB</td>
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
    </div>
  );
};
