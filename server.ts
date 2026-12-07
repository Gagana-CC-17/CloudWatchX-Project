import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_ALERTS, INITIAL_SERVERS } from './src/data/initialData.ts';
import type { AlertItem, ServerNode } from './src/types/monitoring.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory store for initial prototype (designed to map 1:1 to Spring Boot + PostgreSQL)
let servers: ServerNode[] = structuredClone(INITIAL_SERVERS);
let alerts: AlertItem[] = structuredClone(INITIAL_ALERTS);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 1. Dashboard overview summary
  app.get('/api/dashboard/overview', (_req, res) => {
    const onlineServers = servers.filter((s) => s.status !== 'Offline');
    const offlineServers = servers.filter((s) => s.status === 'Offline');
    const avgCpu =
      onlineServers.length > 0
        ? Math.round(onlineServers.reduce((acc, s) => acc + s.cpuUsage, 0) / onlineServers.length)
        : 0;
    const avgRam =
      onlineServers.length > 0
        ? Math.round(onlineServers.reduce((acc, s) => acc + s.ramUsage, 0) / onlineServers.length)
        : 0;
    const activeAlerts = alerts.filter((a) => a.status === 'Active').length;

    res.json({
      simulated: true,
      totalServers: servers.length,
      onlineServers: onlineServers.length,
      offlineServers: offlineServers.length,
      averageCpuUsage: avgCpu,
      averageRamUsage: avgRam,
      activeAlerts,
      timestamp: new Date().toISOString(),
    });
  });

  // 2. Servers CRUD
  app.get('/api/servers', (_req, res) => {
    res.json(servers);
  });

  app.get('/api/servers/:id', (req, res) => {
    const server = servers.find((s) => s.id === req.params.id);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }
    res.json(server);
  });

  app.post('/api/servers', (req, res) => {
    const body = req.body as Partial<ServerNode>;
    if (!body.name || !body.hostname || !body.ipAddress) {
      return res.status(400).json({ error: 'name, hostname, and ipAddress are required' });
    }
    const newServer: ServerNode = {
      id: body.id || `srv-${Date.now()}`,
      name: body.name,
      hostname: body.hostname,
      ipAddress: body.ipAddress,
      os: body.os || 'Ubuntu 24.04 LTS',
      region: body.region || 'us-east-1a',
      role: body.role || 'Compute Node',
      cpuCores: body.cpuCores || 8,
      cpuModel: body.cpuModel || 'AMD EPYC 7543P',
      totalRamGb: body.totalRamGb || 32,
      totalDiskGb: body.totalDiskGb || 500,
      cpuUsage: body.cpuUsage ?? 22,
      peakCpuUsage: body.cpuUsage ?? 22,
      ramUsage: body.ramUsage ?? 38,
      diskUsage: body.diskUsage ?? 28,
      status: body.status || 'Online',
      lastHeartbeat: new Date().toISOString(),
      heartbeatAgeSec: 1,
      uptimeHours: 1,
      loadAvg: [0.42, 0.38, 0.31],
      partitions: body.partitions || [
        { mount: '/', filesystem: 'ext4', totalGb: 200, usedGb: 56, utilization: 28 },
        { mount: '/data', filesystem: 'ext4', totalGb: 300, usedGb: 84, utilization: 28 },
      ],
      network: body.network || {
        incomingMbps: 140,
        outgoingMbps: 112,
        utilizationPercent: 16,
        latencyMs: 12,
        packetsDropped: 0,
        totalTransferredGb: 12.4,
      },
      history: body.history || [],
    };
    servers = [...servers, newServer];
    res.status(201).json(newServer);
  });

  app.put('/api/servers/:id', (req, res) => {
    const idx = servers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Server not found' });
    }
    servers[idx] = { ...servers[idx], ...req.body, id: servers[idx].id };
    res.json(servers[idx]);
  });

  app.delete('/api/servers/:id', (req, res) => {
    const exists = servers.some((s) => s.id === req.params.id);
    if (!exists) {
      return res.status(404).json({ error: 'Server not found' });
    }
    servers = servers.filter((s) => s.id !== req.params.id);
    res.status(204).send();
  });

  // 3. Metrics endpoints
  app.get('/api/metrics', (_req, res) => {
    res.json(
      servers.map((s) => ({
        serverId: s.id,
        serverName: s.name,
        cpuUsage: s.cpuUsage,
        ramUsage: s.ramUsage,
        diskUsage: s.diskUsage,
        network: s.network,
        status: s.status,
      }))
    );
  });

  app.get('/api/metrics/:serverId', (req, res) => {
    const server = servers.find((s) => s.id === req.params.serverId);
    if (!server) {
      return res.status(404).json({ error: 'Server not found' });
    }
    res.json({
      serverId: server.id,
      serverName: server.name,
      current: {
        cpuUsage: server.cpuUsage,
        ramUsage: server.ramUsage,
        diskUsage: server.diskUsage,
        network: server.network,
      },
      history: server.history,
    });
  });

  // 4. Alerts endpoints
  app.get('/api/alerts', (_req, res) => {
    res.json(alerts);
  });

  app.post('/api/alerts', (req, res) => {
    const body = req.body as Partial<AlertItem>;
    const newAlert: AlertItem = {
      id: body.id || `alt-${Date.now()}`,
      serverId: body.serverId || 'srv-01',
      serverName: body.serverName || 'Server-01',
      severity: body.severity || 'Warning',
      status: body.status || 'Active',
      metric: body.metric || 'CPU',
      value: body.value ?? 85,
      threshold: body.threshold ?? 80,
      message: body.message || 'Threshold exceeded',
      createdAt: new Date().toISOString(),
    };
    alerts = [newAlert, ...alerts];
    res.status(201).json(newAlert);
  });

  app.put('/api/alerts/:id/acknowledge', (req, res) => {
    const alert = alerts.find((a) => a.id === req.params.id);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    alert.status = 'Acknowledged';
    alert.acknowledgedAt = new Date().toISOString();
    res.json(alert);
  });

  app.put('/api/alerts/:id/resolve', (req, res) => {
    const alert = alerts.find((a) => a.id === req.params.id);
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    alert.status = 'Resolved';
    alert.resolvedAt = new Date().toISOString();
    res.json(alert);
  });

  // 5. Heartbeat ingest endpoint (for Python psutil agent integration)
  app.post('/api/heartbeat', (req, res) => {
    const { serverId, hostname, os, cpuUsage, ramUsage, diskUsage } = req.body as {
      serverId?: string;
      hostname?: string;
      os?: string;
      cpuUsage?: number;
      ramUsage?: number;
      diskUsage?: number;
    };
    const target = servers.find((s) => s.id === serverId || s.hostname === hostname);
    if (!target) {
      return res.status(404).json({ error: 'Unknown node hostname or serverId' });
    }
    if (typeof cpuUsage === 'number') target.cpuUsage = cpuUsage;
    if (typeof ramUsage === 'number') target.ramUsage = ramUsage;
    if (typeof diskUsage === 'number') target.diskUsage = diskUsage;
    if (os) target.os = os;
    target.lastHeartbeat = new Date().toISOString();
    target.heartbeatAgeSec = 0;
    if (target.status === 'Offline') target.status = 'Online';
    res.json({ received: true, serverId: target.id, timestamp: target.lastHeartbeat });
  });

  // Vite middleware for development or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CloudWatchX API & Frontend listening on http://localhost:${PORT}`);
  });
}

startServer();
