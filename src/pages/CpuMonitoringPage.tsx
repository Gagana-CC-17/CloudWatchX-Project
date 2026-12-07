import React, { useMemo, useState } from 'react';
import { Cpu, Gauge, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMonitoring } from '../context/MonitoringContext';
import { ServerStatusBadge, UtilizationBar } from '../components/ui/StatusIndicator';

export const CpuMonitoringPage: React.FC = () => {
  const { servers, settings, updateSettings, theme, navigateTo, pushToast } = useMonitoring();
  const [selectedId, setSelectedId] = useState<string>('all');
  const [warnInput, setWarnInput] = useState<number>(settings.thresholds.cpuWarning);
  const [critInput, setCritInput] = useState<number>(settings.thresholds.cpuCritical);

  const activeServers = useMemo(() => servers.filter((s) => s.status !== 'Offline'), [servers]);
  const totalCores = useMemo(() => servers.reduce((acc, s) => acc + s.cpuCores, 0), [servers]);

  const avgCpu = useMemo(() => {
    if (activeServers.length === 0) return 0;
    return Math.round(activeServers.reduce((acc, s) => acc + s.cpuUsage, 0) / activeServers.length);
  }, [activeServers]);

  const peakCpu = useMemo(() => {
    if (servers.length === 0) return 0;
    return Math.max(...servers.map((s) => s.peakCpuUsage));
  }, [servers]);

  const selectedServer = useMemo(
    () => (selectedId === 'all' ? null : servers.find((s) => s.id === selectedId) || null),
    [selectedId, servers]
  );

  const chartData = useMemo(() => {
    if (selectedServer) {
      return selectedServer.history.map((pt) => ({
        time: pt.timestamp,
        utilization: pt.cpu,
      }));
    }
    const base = servers[0]?.history || [];
    return base.map((pt, idx) => {
      let sum = 0;
      let count = 0;
      let maxVal = 0;
      for (const s of servers) {
        const p = s.history[idx];
        if (!p) continue;
        if (s.status !== 'Offline' || p.cpu > 0) {
          sum += p.cpu;
          maxVal = Math.max(maxVal, p.cpu);
          count += 1;
        }
      }
      return {
        time: pt.timestamp,
        utilization: count > 0 ? Math.round(sum / count) : 0,
        peak: maxVal,
      };
    });
  }, [selectedServer, servers]);

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWarn = Math.max(10, Math.min(95, warnInput));
    const cleanCrit = Math.max(cleanWarn + 5, Math.min(99, critInput));
    setWarnInput(cleanWarn);
    setCritInput(cleanCrit);
    updateSettings((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        cpuWarning: cleanWarn,
        cpuCritical: cleanCrit,
      },
    }));
    pushToast({
      title: 'CPU Thresholds Updated',
      description: `Warning set to ${cleanWarn}% · Critical set to ${cleanCrit}%.`,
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            CPU Monitoring
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Real-time processor load, core allocation, historical trends, and alert threshold tuning.
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          aria-label="Select server scope"
          className="h-9 px-3 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
        >
          <option value="all">All Cluster Nodes ({servers.length})</option>
          {servers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.cpuCores} vCPU)
            </option>
          ))}
        </select>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{selectedServer ? 'Current CPU Usage' : 'Average CPU Utilization'}</span>
            <Cpu className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {selectedServer ? `${selectedServer.cpuUsage}%` : `${avgCpu}%`}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedServer ? selectedServer.cpuModel : `Across ${activeServers.length} online nodes`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Peak CPU Utilization</span>
            <TrendingUp className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {selectedServer ? `${selectedServer.peakCpuUsage}%` : `${peakCpu}%`}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Highest observed sample in session
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Provisioned Cores</span>
            <Gauge className="h-4 w-4 text-blue-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {selectedServer ? selectedServer.cpuCores : totalCores} vCPU
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {selectedServer
              ? `Load avg: ${selectedServer.loadAvg.join(' / ')}`
              : 'Distributed x86_64 EPYC & Xeon'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Active Thresholds</span>
            <SlidersHorizontal className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {settings.thresholds.cpuWarning}% / {settings.thresholds.cpuCritical}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Warning and Critical triggers
          </p>
        </div>
      </div>

      {/* Main Chart & Threshold Configurator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            CPU Usage History {selectedServer ? `· ${selectedServer.name}` : '· Cluster'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Dashed lines denote configured warning ({settings.thresholds.cpuWarning}%) and critical ({settings.thresholds.cpuCritical}%) thresholds
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine
                  y={settings.thresholds.cpuWarning}
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  label={{ value: 'Warn', fill: '#F59E0B', fontSize: 10, position: 'insideTopRight' }}
                />
                <ReferenceLine
                  y={settings.thresholds.cpuCritical}
                  stroke="#EF4444"
                  strokeDasharray="4 4"
                  label={{ value: 'Critical', fill: '#EF4444', fontSize: 10, position: 'insideTopRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="utilization"
                  name={selectedServer ? 'CPU Usage (%)' : 'Cluster Avg (%)'}
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                {!selectedServer && (
                  <Area
                    type="monotone"
                    dataKey="peak"
                    name="Peak Node (%)"
                    stroke="#6366F1"
                    fill="#6366F1"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threshold Configuration Panel */}
        <form
          onSubmit={handleSaveThresholds}
          className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-5"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              CPU Threshold Configuration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Changes immediately re-evaluate server health states and trigger alert rules.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="cpu-warn-range" className="font-medium text-amber-600 dark:text-amber-400">
                  Warning Threshold
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{warnInput}%</span>
              </div>
              <input
                id="cpu-warn-range"
                type="range"
                min={20}
                max={90}
                value={warnInput}
                onChange={(e) => setWarnInput(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="cpu-crit-range" className="font-medium text-rose-600 dark:text-rose-400">
                  Critical Threshold
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{critInput}%</span>
              </div>
              <input
                id="cpu-crit-range"
                type="range"
                min={30}
                max={99}
                value={critInput}
                onChange={(e) => setCritInput(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
          >
            Apply CPU Thresholds
          </button>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Per-Node CPU Comparison
            </p>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={servers} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={10} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="cpuUsage" name="CPU %" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </form>
      </div>

      {/* CPU Breakdown Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Processor Inventory & Load Averages
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Server</th>
                <th className="py-3 px-4">Processor Model</th>
                <th className="py-3 px-4">Cores</th>
                <th className="py-3 px-4">Load Avg (1m / 5m / 15m)</th>
                <th className="py-3 px-4">Peak</th>
                <th className="py-3 px-4 min-w-[150px]">Current CPU</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {servers.map((srv) => (
                <tr
                  key={srv.id}
                  onClick={() => navigateTo('servers', srv.id)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{srv.name}</td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">{srv.cpuModel}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {srv.cpuCores} vCPU
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {srv.loadAvg.join(' · ')}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {srv.peakCpuUsage}%
                  </td>
                  <td className="py-3 px-4">
                    <UtilizationBar
                      value={srv.cpuUsage}
                      warningAt={settings.thresholds.cpuWarning}
                      criticalAt={settings.thresholds.cpuCritical}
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
    </div>
  );
};
