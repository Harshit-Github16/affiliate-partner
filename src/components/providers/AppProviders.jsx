'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { GrowPartnerSplash } from '@/components/ui/GrowPartnerLoader';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext({ toast: () => {} });
const BreadcrumbContext = createContext({ labels: {}, setBreadcrumbLabel: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function useBreadcrumb() {
  return useContext(BreadcrumbContext);
}

export function useAuth() {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const data = await apiRequest('/api/auth/me');
      return data.user; },
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000, });
}

export default function AppProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 10 * 60 * 1000,
            refetchOnWindowFocus: false, }, }, })
  );

  const [toasts, setToasts] = useState([]);
  const [breadcrumbLabels, setBreadcrumbLabels] = useState({});

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      window.localStorage.removeItem('gp_theme');
    } catch {
      // ignore
    }
  }, []);

  const setBreadcrumbLabel = useCallback((segment, label) => {
    if (!segment || !label) return;
    setBreadcrumbLabels((prev) =>
      prev[segment] === label ? prev : { ...prev, [segment]: label }
    ); }, []);

  const toast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id)); }, 4000); }, []);

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <QueryClientProvider client={queryClient}>
      <BreadcrumbContext.Provider value={{ labels: breadcrumbLabels, setBreadcrumbLabel }}>
        <ToastContext.Provider value={{ toast }}>
          <GrowPartnerSplash />
          {children}
          <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 top-4 z-[150] flex w-[calc(100%-2rem)] max-w-sm flex-col items-end gap-2 sm:w-full"
          >
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`gp-page-enter pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-[0_12px_30px_rgba(15,23,42,0.16)] ${
                  t.type === 'error'
                    ? 'border-red-700 bg-red-600 text-white'
                    : 'border-emerald-700 bg-emerald-600 text-white' }`}
              >
                <div className="flex items-center gap-2.5">
                  {t.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0 text-white" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
                  )}
                  <span>{t.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="shrink-0 rounded-md p-0.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </ToastContext.Provider>
      </BreadcrumbContext.Provider>
    </QueryClientProvider>
  );
}
