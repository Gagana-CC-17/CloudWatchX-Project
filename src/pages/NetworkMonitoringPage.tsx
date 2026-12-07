import React, { useMemo } from 'react';
import { ArrowDownLeft, ArrowUpRight, Globe, Network } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMonitoring } from '../context/MonitoringContext';
import { ServerStatusBadge, UtilizationBar } from '../components/ui/StatusIndicator';

export const NetworkMonitoringPage: React.FC = () => {
  const { servers, theme, navigateTo } = useMonitoring();

  const stats = useMemo(() => {
    const online = servers.filter((s) => s.status !== 'Offline');
    const totalIn = servers.reduce((acc, s) => acc + s.network.incomingMbps, 0);
    const totalOut = servers.reduce((acc, s) => acc + s.network.outgoingMbps, 0);
    const avgLatency =
      online.length > 0
        ? Math.round(online.reduce((acc, s) => acc + s.network.latencyMs, 0) / online.length)
        : 0;
    const totalTransferred = servers
      .reduce((acc, s) => acc + s.network.totalTransferredGb, 0)
      .toFixed(1);
    const avgUtil =
      online.length > 0
        ? Math.round(online.reduce((acc, s) => acc + s.network.utilizationPercent, 0) / online.length)
        : 0;
    return { totalIn, totalOut, avgLatency, totalTransferred, avgUtil };
  }, [servers]);

  const trafficSeries = useMemo(() => {
    const base = servers[0]?.history || [];
    return base.map((pt, idx) => {
      let netIn = 0;
      let netOut = 0;
      for (const s of servers) {
        const p = s.history[idx];
        if (!p) continue;
        netIn += p.netIn;
        netOut += p.netOut;
      }
      return {
        time: pt.timestamp,
        incoming: netIn,
        outgoing: netOut,
      };
    });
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Network Monitoring
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Ingress/egress bandwidth throughput, packet latency, data transfer statistics, and node connectivity.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Incoming Traffic</span>
            <ArrowDownLeft className="h-4 w-4 text-blue-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {stats.totalIn} Mbps
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cluster aggregate ingress</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Outgoing Traffic</span>
            <ArrowUpRight className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {stats.totalOut} Mbps
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cluster aggregate egress</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Mean Latency</span>
            <Globe className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {stats.avgLatency} ms
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            NIC utilization {stats.avgUtil}%
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Transferred</span>
            <Network className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white mt-2">
            {stats.totalTransferred} GB
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cumulative session I/O</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Incoming vs. Outgoing Traffic
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Aggregate throughput over time (Mbps)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficSeries} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="time" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} unit=" Mb" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  name="Incoming (Mbps)"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="outgoing"
                  name="Outgoing (Mbps)"
                  stroke="#06B6D4"
                  fill="#06B6D4"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Node Latency Comparison
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Round-trip controller ping latency (ms)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={servers.map((s) => ({
                  name: s.name,
                  latency: s.network.latencyMs,
                  inMbps: s.network.incomingMbps,
                }))}
                margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis stroke={axisColor} fontSize={11} tickLine={false} unit=" ms" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="latency" name="Latency (ms)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Connectivity Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Server Connectivity & Interface Statistics
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Server</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Incoming</th>
                <th className="py-3 px-4">Outgoing</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-4">Transferred</th>
                <th className="py-3 px-4 min-w-[130px]">Link Util</th>
                <th className="py-3 px-4">Connectivity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {servers.map((srv) => (
                <tr
                  key={srv.id}
                  onClick={() => navigateTo('servers', srv.id)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{srv.name}</td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{srv.ipAddress}</td>
                  <td className="py-3 px-4 font-mono text-blue-600 dark:text-blue-400">
                    {srv.network.incomingMbps} Mbps
                  </td>
                  <td className="py-3 px-4 font-mono text-cyan-600 dark:text-cyan-400">
                    {srv.network.outgoingMbps} Mbps
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                    {srv.status === 'Offline' ? 'Timeout' : `${srv.network.latencyMs} ms`}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                    {srv.network.totalTransferredGb} GB
                  </td>
                  <td className="py-3 px-4">
                    <UtilizationBar value={srv.network.utilizationPercent} warningAt={70} criticalAt={88} />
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
