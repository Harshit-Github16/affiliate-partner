'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, shouldRetryQuery } from '@/lib/api-client';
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
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const data = await apiRequest('/api/auth/me');
      const previous = queryClient.getQueryData(['auth', 'me']);
      if (previous && (previous.id !== data.user.id || previous.role !== data.user.role || previous.companyId !== data.user.companyId)) {
        queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' });
      }
      return data.user; },
    retry: false,
    staleTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: true,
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
            refetchOnWindowFocus: false,
            retryOnMount: false,
            retry: shouldRetryQuery, }, }, })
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

  useEffect(() => {
    function onStorage(event) {
      if (event.key !== 'gp_auth_changed') return;
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    }
    function onAuthStale() { queryClient.invalidateQueries({ queryKey: ['auth', 'me'] }); }
    window.addEventListener('storage', onStorage);
    window.addEventListener('gp:auth-stale', onAuthStale);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('gp:auth-stale', onAuthStale); };
  }, [queryClient]);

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
          {children}
          <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 top-4 z-[150] flex w-[calc(100%-2rem)] max-w-sm flex-col items-end gap-2 sm:w-full"
          >
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`gp-page-enter pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-[0_14px_34px_rgba(0,0,0,0.4)] ${
                  t.type === 'error'
                    ? 'border-red-500/70 bg-red-900/90 text-white'
                    : 'border-[#3a4241] bg-[#273332] text-white'
                }`}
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
