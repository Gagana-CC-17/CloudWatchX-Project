import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useMonitoring } from '../../context/MonitoringContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useMonitoring();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const iconMap = {
            info: <Info className="h-4 w-4 text-blue-500 dark:text-cyan-400 shrink-0 mt-0.5" />,
            success: <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />,
            warning: <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />,
            critical: <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />,
          };

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md p-3.5 shadow-lg"
            >
              {iconMap[toast.severity]}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {toast.title}
                  </p>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0">{toast.createdAt}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
