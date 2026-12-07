import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, WifiOff } from 'lucide-react';
import type { AlertSeverity, AlertStatus, ServerStatus } from '../../types/monitoring';

export const ServerStatusBadge: React.FC<{ status: ServerStatus }> = ({ status }) => {
  const config: Record<ServerStatus, { icon: React.ReactNode; textClass: string }> = {
    Online: {
      icon: <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />,
      textClass: 'text-emerald-600 dark:text-emerald-400',
    },
    Warning: {
      icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" />,
      textClass: 'text-amber-600 dark:text-amber-400',
    },
    Critical: {
      icon: <AlertCircle className="h-3.5 w-3.5 shrink-0" />,
      textClass: 'text-rose-600 dark:text-rose-400',
    },
    Offline: {
      icon: <WifiOff className="h-3.5 w-3.5 shrink-0" />,
      textClass: 'text-slate-500 dark:text-slate-400',
    },
  };

  const { icon, textClass } = config[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${textClass}`}>
      {icon}
      <span>{status}</span>
    </span>
  );
};

export const AlertSeverityLabel: React.FC<{ severity: AlertSeverity }> = ({ severity }) => {
  if (severity === 'Critical') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        Critical
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      Warning
    </span>
  );
};

export const AlertStateLabel: React.FC<{ status: AlertStatus }> = ({ status }) => {
  const classes: Record<AlertStatus, string> = {
    Active: 'text-rose-600 dark:text-rose-400',
    Acknowledged: 'text-cyan-600 dark:text-cyan-400',
    Resolved: 'text-emerald-600 dark:text-emerald-400',
  };
  return <span className={`text-xs font-medium whitespace-nowrap ${classes[status]}`}>{status}</span>;
};

export const UtilizationBar: React.FC<{
  value: number;
  warningAt?: number;
  criticalAt?: number;
  showLabel?: boolean;
}> = ({ value, warningAt = 70, criticalAt = 85, showLabel = true }) => {
  const clamped = Math.max(0, Math.min(100, value));
  let barColor = 'bg-cyan-500 dark:bg-cyan-400';
  if (clamped >= criticalAt) {
    barColor = 'bg-rose-500';
  } else if (clamped >= warningAt) {
    barColor = 'bg-amber-500';
  }

  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 w-9 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
};
