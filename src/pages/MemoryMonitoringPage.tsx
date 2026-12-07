import React, { useMemo, useState } from 'react';
import { MemoryStick, SlidersHorizontal } from 'lucide-react';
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

export const MemoryMonitoringPage: React.FC = () => {
  const { servers, settings, updateSettings, theme, navigateTo, pushToast } = useMonitoring();
  const [warnInput, setWarnInput] = useState<number>(settings.thresholds.ramWarning);
  const [critInput, setCritInput] = useState<number>(settings.thresholds.ramCritical);

  const totals = useMemo(() => {
    const totalGb = servers.reduce((acc, s) => acc + s.totalRamGb, 0);
    const usedGb = servers.reduce(
      (acc, s) => acc + (s.status === 'Offline' ? 0 : (s.totalRamGb * s.ramUsage) / 100),
      0
    );
    const availableGb = Math.max(0, totalGb - usedGb);
    const pct = totalGb > 0 ? Math.round((usedGb / totalGb) * 100) : 0;
    return {
      totalGb,
      usedGb: Number(usedGb.toFixed(1)),
      availableGb: Number(availableGb.toFixed(1)),
      pct,
    };
  }, [servers]);

  const ramHistory = useMemo(() => {
    const base = servers[0]?.history || [];
    return base.map((pt, idx) => {
      let sum = 0;
      let count = 0;
      let peak = 0;
      for (const s of servers) {
        const p = s.history[idx];
        if (!p) continue;
        if (s.status !== 'Offline' || p.ram > 0) {
          sum += p.ram;
          peak = Math.max(peak, p.ram);
          count += 1;
        }
      }
      return {
        time: pt.timestamp,
        avgRam: count > 0 ? Math.round(sum / count) : 0,
        peakRam: peak,
      };
    });
  }, [servers]);

  const perNodeGb = useMemo(
    () =>
      servers.map((s) => {
        const used = s.status === 'Offline' ? 0 : Number(((s.totalRamGb * s.ramUsage) / 100).toFixed(1));
        const free = Number((s.totalRamGb - used).toFixed(1));
        return { name: s.name, usedGb: used, availableGb: free };
      }),
    [servers]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWarn = Math.max(20, Math.min(95, warnInput));
    const cleanCrit = Math.max(cleanWarn + 5, Math.min(99, critInput));
    setWarnInput(cleanWarn);
    setCritInput(cleanCrit);
    updateSettings((prev) => ({
      ...prev,
      thresholds: {
        ...prev.thresholds,
        ramWarning: cleanWarn,
        ramCritical: cleanCrit,
      },
    }));
    pushToast({
      title: 'Memory Thresholds Updated',
      description: `RAM Warning ${cleanWarn}% · Critical ${cleanCrit}%.`,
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Memory Monitoring
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Cluster RAM capacity, allocated memory, headroom availability, and memory pressure thresholds.
        </p>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Cluster RAM</p>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {totals.totalGb} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Across {servers.length} servers
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Used RAM</p>
          <p className="font-display text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400 mt-2">
            {totals.usedGb} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Active page cache & heap</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Available RAM</p>
          <p className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-2">
            {totals.availableGb} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Free unallocated capacity</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>RAM Utilization</span>
            <MemoryStick className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {totals.pct}%
          </p>
          <div className="mt-2">
            <UtilizationBar
              value={totals.pct}
              warningAt={settings.thresholds.ramWarning}
              criticalAt={settings.thresholds.ramCritical}
              showLabel={false}
            />
          </div>
        </div>
      </div>

      {/* Charts + Threshold Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Memory Usage History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Average and peak memory pressure across active nodes (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ramHistory} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <ReferenceLine y={settings.thresholds.ramWarning} stroke="#F59E0B" strokeDasharray="4 4" />
                <ReferenceLine y={settings.thresholds.ramCritical} stroke="#EF4444" strokeDasharray="4 4" />
                <Area
                  type="monotone"
                  dataKey="avgRam"
                  name="Cluster Avg RAM (%)"
                  stroke="#6366F1"
                  fill="#6366F1"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="peakRam"
                  name="Peak Node RAM (%)"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Memory Thresholds
            </h2>
            <SlidersHorizontal className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure warning and critical RAM alert limits across the fleet.
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="ram-warn" className="font-medium text-amber-600 dark:text-amber-400">
                  Warning Threshold
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{warnInput}%</span>
              </div>
              <input
                id="ram-warn"
                type="range"
                min={25}
                max={92}
                value={warnInput}
                onChange={(e) => setWarnInput(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="ram-crit" className="font-medium text-rose-600 dark:text-rose-400">
                  Critical Threshold
                </label>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{critInput}%</span>
              </div>
              <input
                id="ram-crit"
                type="range"
                min={35}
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
            Save Memory Thresholds
          </button>
        </form>
      </div>

      {/* Used vs Free GB Stacked Bar + Node Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Allocated vs. Available GB
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Physical memory footprint per node</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perNodeGb} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} unit=" GB" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="usedGb" name="Used (GB)" stackId="a" fill="#6366F1" />
                <Bar dataKey="availableGb" name="Available (GB)" stackId="a" fill="#1E293B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Node Memory Breakdown
          </h2>
          <div className="space-y-3.5">
            {servers.map((srv) => {
              const used =
                srv.status === 'Offline' ? 0 : Number(((srv.totalRamGb * srv.ramUsage) / 100).toFixed(1));
              return (
                <div
                  key={srv.id}
                  onClick={() => navigateTo('servers', srv.id)}
                  className="cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{srv.name}</span>
                      <ServerStatusBadge status={srv.status} />
                    </div>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {used} / {srv.totalRamGb} GB
                    </span>
                  </div>
                  <UtilizationBar
                    value={srv.ramUsage}
                    warningAt={settings.thresholds.ramWarning}
                    criticalAt={settings.thresholds.ramCritical}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
