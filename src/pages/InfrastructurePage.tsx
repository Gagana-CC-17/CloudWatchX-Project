import React, { useMemo, useState } from 'react';
import {
  Activity,
  Cloud,
  Cpu,
  ExternalLink,
  GitBranch,
  MemoryStick,
  Network,
  Radio,
  Server,
} from 'lucide-react';
import { useMonitoring } from '../context/MonitoringContext';
import { ServerStatusBadge, UtilizationBar } from '../components/ui/StatusIndicator';

export const InfrastructurePage: React.FC = () => {
  const { servers, settings, navigateTo } = useMonitoring();
  const [selectedNodeId, setSelectedNodeId] = useState<string>(servers[0]?.id || '');

  const inspectedServer = useMemo(
    () => servers.find((s) => s.id === selectedNodeId) || servers[0],
    [servers, selectedNodeId]
  );

  const onlineCount = servers.filter((s) => s.status !== 'Offline').length;
  const totalCores = servers.reduce((sum, s) => sum + s.cpuCores, 0);
  const totalRam = servers.reduce((sum, s) => sum + s.totalRamGb, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cloud Infrastructure Topology
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Hierarchical distributed architecture from ingress load balancer to compute nodes and telemetry subsystems.
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span>{onlineCount}/{servers.length} Nodes Active</span>
          <span>·</span>
          <span className="font-mono">{totalCores} vCPU</span>
          <span>·</span>
          <span className="font-mono">{totalRam} GB RAM</span>
        </div>
      </div>

      {/* Visual Topology Canvas + Selected Node Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Topology Tree */}
        <div className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 sm:p-7 overflow-x-auto">
          <div className="min-w-[640px] flex flex-col items-center">
            {/* Tier 1: Cloud Infrastructure */}
            <div className="w-72 rounded-xl border border-blue-500/40 bg-blue-50/70 dark:bg-blue-950/35 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-2 text-blue-700 dark:text-cyan-300 font-semibold text-sm">
                <Cloud className="h-4 w-4" />
                <span>Cloud Infrastructure</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Multi-AZ Virtual Private Cloud · {settings.system.clusterName}
              </p>
            </div>

            {/* Connector */}
            <div className="flex flex-col items-center">
              <div className="w-px h-5 bg-slate-300 dark:bg-slate-700" />
              <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 px-2 py-0.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">
                TLS 1.3 Telemetry Stream
              </span>
              <div className="w-px h-5 bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Tier 2: Central Monitoring Controller */}
            <div className="w-80 rounded-xl border border-cyan-500/40 bg-cyan-50/60 dark:bg-cyan-950/25 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-2 text-cyan-700 dark:text-cyan-300 font-semibold text-sm">
                <Radio className="h-4 w-4" />
                <span>Central Monitoring Controller</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Spring Boot REST Ingestion & Alert Engine · Active
              </p>
            </div>

            {/* Connector */}
            <div className="flex flex-col items-center">
              <div className="w-px h-5 bg-slate-300 dark:bg-slate-700" />
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 px-2 py-0.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">
                Heartbeat & Metric Routing
              </span>
              <div className="w-px h-5 bg-slate-300 dark:bg-slate-700" />
            </div>

            {/* Tier 3: Load Balancer */}
            <div className="w-72 rounded-xl border border-indigo-500/40 bg-indigo-50/60 dark:bg-indigo-950/25 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold text-sm">
                <GitBranch className="h-4 w-4" />
                <span>Distributed Load Balancer</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                L7 Health Probe · {onlineCount} Healthy Targets
              </p>
            </div>

            {/* Vertical trunk + Horizontal Bus */}
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-700" />
            <div className="w-full max-w-4xl border-t border-slate-300 dark:border-slate-700 relative" />

            {/* Tier 4: Server Nodes & Sub-Resources (CPU / RAM) */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-4xl pt-0">
              {servers.map((srv) => {
                const isSelected = inspectedServer?.id === srv.id;
                const isOffline = srv.status === 'Offline';
                const borderColor = isSelected
                  ? 'border-cyan-500 ring-2 ring-cyan-500/20'
                  : srv.status === 'Critical'
                  ? 'border-rose-500/50'
                  : srv.status === 'Warning'
                  ? 'border-amber-500/50'
                  : isOffline
                  ? 'border-slate-300 dark:border-slate-800 opacity-75'
                  : 'border-slate-200 dark:border-slate-800';

                return (
                  <div key={srv.id} className="flex flex-col items-center">
                    {/* Branch Drop Line */}
                    <div
                      className={`w-px h-6 ${
                        isOffline
                          ? 'border-l border-dashed border-rose-500/60'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                    <span className="font-mono text-[10px] text-slate-400 mb-1.5">
                      {isOffline ? 'Link Down' : `${srv.network.latencyMs}ms`}
                    </span>

                    {/* Server Node Card */}
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(srv.id)}
                      className={`w-full text-left rounded-xl border bg-slate-50/70 dark:bg-slate-900/80 p-3 transition-all hover:border-cyan-400 ${borderColor}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white truncate">
                          <Server className="h-3.5 w-3.5 text-blue-500 dark:text-cyan-400 shrink-0" />
                          {srv.name}
                        </span>
                        <ServerStatusBadge status={srv.status} />
                      </div>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                        {srv.ipAddress} · {srv.region}
                      </p>

                      {/* Connected CPU & RAM Leaf Sub-nodes */}
                      <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
                        <div className="rounded-lg bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 px-2 py-1.5">
                          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <Cpu className="h-3 w-3 text-cyan-500" />
                            <span>CPU</span>
                          </div>
                          <p className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                            {srv.cpuUsage}%
                          </p>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 px-2 py-1.5">
                          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                            <MemoryStick className="h-3 w-3 text-indigo-500" />
                            <span>RAM</span>
                          </div>
                          <p className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                            {srv.ramUsage}%
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Node Inspector Panel */}
        <div className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F172A]/90 p-5 space-y-5">
          {inspectedServer ? (
            <>
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Selected Node Inspector</p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {inspectedServer.name}
                  </h2>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {inspectedServer.hostname}
                  </p>
                </div>
                <ServerStatusBadge status={inspectedServer.status} />
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Role</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {inspectedServer.role}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">IP / Zone</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100">
                    {inspectedServer.ipAddress} · {inspectedServer.region}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Operating System</span>
                  <span className="text-slate-900 dark:text-slate-100">{inspectedServer.os}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Connection State</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900 dark:text-slate-100">
                    <Activity className="h-3.5 w-3.5 text-cyan-500" />
                    {inspectedServer.status === 'Offline'
                      ? 'Disconnected'
                      : `Active (${inspectedServer.heartbeatAgeSec}s heartbeat)`}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-300">CPU ({inspectedServer.cpuCores} cores)</span>
                    <span className="font-mono text-slate-500">Peak {inspectedServer.peakCpuUsage}%</span>
                  </div>
                  <UtilizationBar
                    value={inspectedServer.cpuUsage}
                    warningAt={settings.thresholds.cpuWarning}
                    criticalAt={settings.thresholds.cpuCritical}
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-300">Memory ({inspectedServer.totalRamGb} GB)</span>
                  </div>
                  <UtilizationBar
                    value={inspectedServer.ramUsage}
                    warningAt={settings.thresholds.ramWarning}
                    criticalAt={settings.thresholds.ramCritical}
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-300">Disk ({inspectedServer.totalDiskGb} GB)</span>
                  </div>
                  <UtilizationBar
                    value={inspectedServer.diskUsage}
                    warningAt={settings.thresholds.diskWarning}
                    criticalAt={settings.thresholds.diskCritical}
                  />
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Network className="h-3.5 w-3.5 text-blue-500" />
                  Throughput
                </span>
                <span className="font-mono text-slate-900 dark:text-white">
                  {inspectedServer.network.incomingMbps}↓ / {inspectedServer.network.outgoingMbps}↑ Mbps
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigateTo('servers', inspectedServer.id)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 transition-colors"
              >
                <span>Open Full Node Telemetry</span>
                <ExternalLink className="h-4 w-4" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
