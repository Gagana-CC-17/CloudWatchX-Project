import React, { useMemo, useState } from 'react';
import {
  Clock,
  Edit3,
  Eye,
  Plus,
  Search,
  Server,
  Trash2,
  X,
} from 'lucide-react';
import { useMonitoring } from '../context/MonitoringContext';
import { ServerStatusBadge, UtilizationBar } from '../components/ui/StatusIndicator';
import type { ServerNode, ServerStatus } from '../types/monitoring';

type StatusFilter = 'All' | ServerStatus;

interface ServerFormState {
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
}

const EMPTY_FORM: ServerFormState = {
  name: '',
  hostname: '',
  ipAddress: '',
  os: 'Ubuntu 24.04 LTS',
  region: 'us-east-1a',
  role: 'Application Worker',
  cpuCores: 16,
  totalRamGb: 64,
  totalDiskGb: 1000,
  cpuUsage: 24,
  ramUsage: 42,
  diskUsage: 30,
};

export const ServersPage: React.FC = () => {
  const {
    servers,
    settings,
    navigateTo,
    addServer,
    updateServer,
    removeServer,
  } = useMonitoring();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingServer, setEditingServer] = useState<ServerNode | null>(null);
  const [form, setForm] = useState<ServerFormState>(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredServers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return servers.filter((s) => {
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.hostname.toLowerCase().includes(q) ||
        s.ipAddress.toLowerCase().includes(q) ||
        s.os.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [servers, search, statusFilter]);

  const openAddModal = () => {
    const nextIndex = servers.length + 1;
    const padded = String(nextIndex).padStart(2, '0');
    setEditingServer(null);
    setForm({
      ...EMPTY_FORM,
      name: `Server-${padded}`,
      hostname: `cwx-prod-node-${padded}.internal`,
      ipAddress: `10.24.10.${10 + nextIndex}`,
    });
    setModalOpen(true);
  };

  const openEditModal = (srv: ServerNode) => {
    setEditingServer(srv);
    setForm({
      name: srv.name,
      hostname: srv.hostname,
      ipAddress: srv.ipAddress,
      os: srv.os,
      region: srv.region,
      role: srv.role,
      cpuCores: srv.cpuCores,
      totalRamGb: srv.totalRamGb,
      totalDiskGb: srv.totalDiskGb,
      cpuUsage: srv.cpuUsage,
      ramUsage: srv.ramUsage,
      diskUsage: srv.diskUsage,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.hostname.trim() || !form.ipAddress.trim()) return;

    if (editingServer) {
      await updateServer(editingServer.id, {
        name: form.name.trim(),
        hostname: form.hostname.trim(),
        ipAddress: form.ipAddress.trim(),
        os: form.os.trim(),
        region: form.region.trim(),
        role: form.role.trim(),
        cpuCores: Number(form.cpuCores),
        totalRamGb: Number(form.totalRamGb),
        totalDiskGb: Number(form.totalDiskGb),
        cpuUsage: Number(form.cpuUsage),
        ramUsage: Number(form.ramUsage),
        diskUsage: Number(form.diskUsage),
      });
    } else {
      await addServer({
        ...form,
        name: form.name.trim(),
        hostname: form.hostname.trim(),
        ipAddress: form.ipAddress.trim(),
        os: form.os.trim(),
        region: form.region.trim(),
        role: form.role.trim(),
      });
    }
    setModalOpen(false);
  };

  const filterTabs: StatusFilter[] = ['All', 'Online', 'Warning', 'Critical', 'Offline'];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Server Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Register, inspect, configure, and monitor distributed compute nodes.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Server
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, hostname, IP, OS, or region..."
            className="w-full h-9 pl-9 pr-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto">
          {filterTabs.map((tab) => {
            const count =
              tab === 'All' ? servers.length : servers.filter((s) => s.status === tab).length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Servers Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 overflow-hidden">
        {filteredServers.length === 0 ? (
          <div className="py-16 px-4 text-center space-y-3">
            <Server className="h-8 w-8 mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No servers match your current filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear your search query or register a new server node.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
              }}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800/80 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4">Server & Hostname</th>
                  <th className="py-3.5 px-4">IP Address</th>
                  <th className="py-3.5 px-4">Operating System</th>
                  <th className="py-3.5 px-4 min-w-[125px]">CPU</th>
                  <th className="py-3.5 px-4 min-w-[125px]">RAM</th>
                  <th className="py-3.5 px-4 min-w-[125px]">Disk</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Last Heartbeat</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {filteredServers.map((srv) => (
                  <tr
                    key={srv.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => navigateTo('servers', srv.id)}
                        className="text-left group"
                      >
                        <p className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors whitespace-nowrap">
                          {srv.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                          {srv.hostname}
                        </p>
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                        {srv.ipAddress}
                      </span>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{srv.region}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {srv.os}
                    </td>
                    <td className="py-3.5 px-4">
                      <UtilizationBar
                        value={srv.cpuUsage}
                        warningAt={settings.thresholds.cpuWarning}
                        criticalAt={settings.thresholds.cpuCritical}
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <UtilizationBar
                        value={srv.ramUsage}
                        warningAt={settings.thresholds.ramWarning}
                        criticalAt={settings.thresholds.ramCritical}
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <UtilizationBar
                        value={srv.diskUsage}
                        warningAt={settings.thresholds.diskWarning}
                        criticalAt={settings.thresholds.diskCritical}
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <ServerStatusBadge status={srv.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {srv.heartbeatAgeSec < 60
                            ? `${srv.heartbeatAgeSec}s ago`
                            : `${Math.floor(srv.heartbeatAgeSec / 60)}m ago`}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => navigateTo('servers', srv.id)}
                          title="View Details"
                          aria-label={`View ${srv.name} details`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(srv)}
                          title="Edit Server"
                          aria-label={`Edit ${srv.name}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {confirmDeleteId === srv.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              removeServer(srv.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded-md text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(srv.id)}
                            title="Remove Server"
                            aria-label={`Remove ${srv.name}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Server Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {editingServer ? `Edit ${editingServer.name}` : 'Register New Server'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure node metadata and initial demonstration telemetry
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Server Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    IP Address
                  </label>
                  <input
                    required
                    type="text"
                    value={form.ipAddress}
                    onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Hostname (FQDN)
                  </label>
                  <input
                    required
                    type="text"
                    value={form.hostname}
                    onChange={(e) => setForm({ ...form, hostname: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Operating System
                  </label>
                  <input
                    type="text"
                    value={form.os}
                    onChange={(e) => setForm({ ...form, os: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Region / Zone
                  </label>
                  <input
                    type="text"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    CPU Cores
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={256}
                    value={form.cpuCores}
                    onChange={(e) => setForm({ ...form, cpuCores: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Total RAM (GB)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={4096}
                    value={form.totalRamGb}
                    onChange={(e) => setForm({ ...form, totalRamGb: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Initial CPU (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.cpuUsage}
                    onChange={(e) => setForm({ ...form, cpuUsage: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Initial RAM (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.ramUsage}
                    onChange={(e) => setForm({ ...form, ramUsage: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
                >
                  {editingServer ? 'Save Changes' : 'Register Server'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
