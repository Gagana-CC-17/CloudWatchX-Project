import type { AlertItem, ServerNode } from '../types/monitoring';

const API_BASE = '/api';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: ${response.statusText}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const apiClient = {
  getServers: () => requestJson<ServerNode[]>('/servers'),
  createServer: (payload: Partial<ServerNode>) =>
    requestJson<ServerNode>('/servers', { method: 'POST', body: JSON.stringify(payload) }),
  updateServer: (id: string, payload: Partial<ServerNode>) =>
    requestJson<ServerNode>(`/servers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteServer: (id: string) =>
    requestJson<void>(`/servers/${id}`, { method: 'DELETE' }),
  getAlerts: () => requestJson<AlertItem[]>('/alerts'),
  createAlert: (payload: Partial<AlertItem>) =>
    requestJson<AlertItem>('/alerts', { method: 'POST', body: JSON.stringify(payload) }),
  acknowledgeAlert: (id: string) =>
    requestJson<AlertItem>(`/alerts/${id}/acknowledge`, { method: 'PUT' }),
  resolveAlert: (id: string) =>
    requestJson<AlertItem>(`/alerts/${id}/resolve`, { method: 'PUT' }),
};
