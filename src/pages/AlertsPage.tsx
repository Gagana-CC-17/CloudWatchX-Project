import React, { useMemo, useState } from 'react';
import { BellRing, Check, CheckCheck, Clock, Search } from 'lucide-react';
import { useMonitoring } from '../context/MonitoringContext';
import { AlertSeverityLabel, AlertStateLabel } from '../components/ui/StatusIndicator';
import type { AlertSeverity, AlertStatus } from '../types/monitoring';

export const AlertsPage: React.FC = () => {
  const {
    alerts,
    settings,
    acknowledgeAlert,
    resolveAlert,
    navigateTo,
    pushToast,
  } = useMonitoring();

  const [statusFilter, setStatusFilter] = useState<'All' | AlertStatus>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverity>('All');
  const [search, setSearch] = useState('');

  const counts = useMemo(
    () => ({
      active: alerts.filter((a) => a.status === 'Active').length,
      acknowledged: alerts.filter((a) => a.status === 'Acknowledged').length,
      resolved: alerts.filter((a) => a.status === 'Resolved').length,
      critical: alerts.filter((a) => a.severity === 'Critical' && a.status !== 'Resolved').length,
    }),
    [alerts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      const okStatus = statusFilter === 'All' || a.status === statusFilter;
      const okSeverity = severityFilter === 'All' || a.severity === severityFilter;
      const okSearch =
        !q ||
        a.serverName.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.metric.toLowerCase().includes(q);
      return okStatus && okSeverity && okSearch;
    });
  }, [alerts, statusFilter, severityFilter, search]);

  const handleAckAll = async () => {
    const activeIds = alerts.filter((a) => a.status === 'Active').map((a) => a.id);
    for (const id of activeIds) {
      await acknowledgeAlert(id);
    }
    if (activeIds.length > 0) {
      pushToast({
        title: 'Bulk Acknowledgement Complete',
        description: `${activeIds.length} active alerts acknowledged.`,
        severity: 'info',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Alert Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Automated threshold rules: CPU &gt; {settings.thresholds.cpuCritical}%, RAM &gt;{' '}
            {settings.thresholds.ramCritical}%, Disk &gt; {settings.thresholds.diskCritical}%, and node heartbeat loss.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAckAll}
          disabled={counts.active === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          <CheckCheck className="h-4 w-4 text-cyan-500" />
          Acknowledge All Active
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Alerts</p>
          <p className="font-display text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400 mt-1.5">
            {counts.active}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Open Critical</p>
          <p className="font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400 mt-1.5">
            {counts.critical}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Acknowledged</p>
          <p className="font-display text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400 mt-1.5">
            {counts.acknowledged}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Resolved History</p>
          <p className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1.5">
            {counts.resolved}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by server, metric, or message..."
            className="w-full h-9 pl-9 pr-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['All', 'Active', 'Acknowledged', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['All', 'Critical', 'Warning'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert History Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <BellRing className="h-8 w-8 mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No alerts in this view
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust your filters or simulate load on a server node to test alert rules.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Severity</th>
                  <th className="py-3.5 px-4">Server</th>
                  <th className="py-3.5 px-4">Metric</th>
                  <th className="py-3.5 px-4">Message</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">State</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filtered.map((alert) => (
                  <tr key={alert.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/35">
                    <td className="py-3.5 px-4">
                      <AlertSeverityLabel severity={alert.severity} />
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => navigateTo('servers', alert.serverId)}
                        className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
                      >
                        {alert.serverName}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300">
                      {alert.metric} ({alert.value}
                      {alert.metric === 'Heartbeat' ? 's' : '%'})
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 max-w-md">
                      {alert.message}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(alert.createdAt).toLocaleString([], {
                          month: 'short',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <AlertStateLabel status={alert.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {alert.status === 'Resolved' ? (
                        <span className="text-[11px] text-slate-400">Closed</span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          {alert.status === 'Active' && (
                            <button
                              type="button"
                              onClick={() => acknowledgeAlert(alert.id)}
                              className="px-2.5 py-1 rounded-md font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            >
                              Acknowledge
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => resolveAlert(alert.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 transition-colors"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Resolve
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
