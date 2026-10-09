import React, { createContext, useContext, useState, useCallback } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastContextType {
  toast: (message: string, type?: ToastType, title?: string) => void;
  showError: (message: string, title?: string) => void;
  showSuccess: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = 'info', title?: string) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, message, title }]);

      setTimeout(() => {
        removeToast(id);
      }, 1500);
    },
    [removeToast]
  );

  const showError = useCallback(
    (message: string, title: string = 'Erreur') => {
      toast(message, 'error', title);
    },
    [toast]
  );

  const showSuccess = useCallback(
    (message: string, title: string = 'Succès') => {
      toast(message, 'success', title);
    },
    [toast]
  );

  return (
    <ToastContext.Provider value={{ toast, showError, showSuccess }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom-5 ${
              t.type === 'error'
                ? 'bg-red-950/90 border-red-700/80 text-white shadow-red-950/50'
                : t.type === 'success'
                ? 'bg-zinc-900/90 dark:bg-zinc-900/95 border-emerald-500/50 text-white shadow-zinc-950/40'
                : 'bg-zinc-900/90 border-zinc-700 text-white'
            }`}
          >
            {t.type === 'error' && (
              <div className="p-1.5 rounded-lg bg-red-600/30 text-red-300 shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
            )}
            {t.type === 'success' && (
              <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            )}
            {t.type === 'info' && (
              <div className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 shrink-0 mt-0.5">
                <Info className="w-5 h-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              {t.title && <div className="font-semibold text-sm tracking-wide">{t.title}</div>}
              <div className="text-sm opacity-90 break-words mt-0.5 leading-relaxed">{t.message}</div>
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors shrink-0"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
