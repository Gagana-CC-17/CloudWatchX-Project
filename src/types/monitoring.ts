export type ServerStatus = 'Online' | 'Warning' | 'Critical' | 'Offline';

export type AlertSeverity = 'Warning' | 'Critical';
export type AlertStatus = 'Active' | 'Acknowledged' | 'Resolved';

export type NavPage =
  | 'overview'
  | 'servers'
  | 'infrastructure'
  | 'cpu'
  | 'memory'
  | 'disk'
  | 'network'
  | 'alerts'
  | 'analytics'
  | 'settings';

export interface DiskPartition {
  mount: string;
  filesystem: string;
  totalGb: number;
  usedGb: number;
  utilization: number;
}

export interface NetworkStats {
  incomingMbps: number;
  outgoingMbps: number;
  utilizationPercent: number;
  latencyMs: number;
  packetsDropped: number;
  totalTransferredGb: number;
}

export interface ServerMetricPoint {
  timestamp: string;
  cpu: number;
  ram: number;
  disk: number;
  netIn: number;
  netOut: number;
  latency: number;
}

export interface ServerNode {
  id: string;
  name: string;
  hostname: string;
  ipAddress: string;
  os: string;
  region: string;
  role: string;
  cpuCores: number;
  cpuModel: string;
  totalRamGb: number;
  totalDiskGb: number;
  cpuUsage: number;
  peakCpuUsage: number;
  ramUsage: number;
  diskUsage: number;
  status: ServerStatus;
  lastHeartbeat: string;
  heartbeatAgeSec: number;
  uptimeHours: number;
  loadAvg: [number, number, number];
  partitions: DiskPartition[];
  network: NetworkStats;
  history: ServerMetricPoint[];
}

export interface AlertItem {
  id: string;
  serverId: string;
  serverName: string;
  severity: AlertSeverity;
  status: AlertStatus;
  metric: 'CPU' | 'RAM' | 'Disk' | 'Availability' | 'Heartbeat';
  value: number;
  threshold: number;
  message: string;
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
}

export interface MonitoringThresholds {
  cpuWarning: number;
  cpuCritical: number;
  ramWarning: number;
  ramCritical: number;
  diskWarning: number;
  diskCritical: number;
  heartbeatTimeoutSec: number;
}

export interface UserProfileSettings {
  name: string;
  email: string;
  role: string;
  organization: string;
}

export interface NotificationPreferences {
  desktopAlerts: boolean;
  criticalOnly: boolean;
  emailDigest: boolean;
  soundChime: boolean;
}

export interface SystemConfig {
  refreshIntervalSec: number;
  simulationEnabled: boolean;
  retentionDays: number;
  apiEndpoint: string;
  clusterName: string;
}

export interface AppSettings {
  profile: UserProfileSettings;
  thresholds: MonitoringThresholds;
  notifications: NotificationPreferences;
  system: SystemConfig;
}
