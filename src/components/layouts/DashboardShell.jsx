'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { GrowPartnerLoader } from '@/components/ui/GrowPartnerLoader';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth, useBreadcrumb, useToast } from '@/components/providers/AppProviders';
import { apiRequest, notifyAuthChanged } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function navigationGroup(href) {
  const page = href.split('/').pop().split('?')[0];
  if (['dashboard', 'explore'].includes(page)) return 'Workspace';
  if (['affiliates', 'companies', 'applications', 'company-requests', 'users'].includes(page)) return 'Partner network';
  if (['customers', 'conversions', 'referral-links', 'promo-codes', 'coupons'].includes(page)) return 'Acquisition';
  if (['commissions', 'earnings', 'payouts', 'reports'].includes(page)) return 'Performance & finance';
  return 'Configuration';
}

export default function DashboardShell({
  children,
  navItems = [],
  roleLabel = 'Workspace',
  allowedRoles = [],
}) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { labels: breadcrumbLabels } = useBreadcrumb();
  const { data: user, isLoading, isFetching, isError } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!notifOpen) return;
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  const { data: notifData, refetch: refetchNotifs } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest('/api/notifications'),
    enabled: Boolean(user) && !isFetching && (allowedRoles.length === 0 || allowedRoles.includes(user.role)),
  });

  if (isLoading || isFetching) {
    return <GrowPartnerLoader fullscreen />;
  }

  if (isError || !user) {
    if (typeof window !== 'undefined') {
      router.replace('/login');
    }
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#142423] p-6 text-center text-white">
        <h1 className="text-lg font-semibold text-white">Access Restricted</h1>
        <p className="text-sm text-white/65">
          Your role ({user.role}) does not have access to this portal.
        </p>
        <Link href="/login" className="text-sm font-medium text-white underline">
          Return to Sign In
        </Link>
      </div>
    );
  }

  async function handleLogout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
      queryClient.clear();
      notifyAuthChanged();
      router.replace('/login');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function handleMarkAllRead() {
    await apiRequest('/api/notifications', { method: 'PATCH', body: {} });
    refetchNotifs();
  }

  const segments = pathname.split('/').filter(Boolean);
  const unreadCount = notifData?.unreadCount || 0;
  const notifications = notifData?.items || [];
  const navigationGroups = navItems.reduce((groups, item) => {
    const name = navigationGroup(item.href);
    const group = groups.find((entry) => entry.name === name);
    if (group) group.items.push(item);
    else groups.push({ name, items: [item] });
    return groups;
  }, []);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white text-[#16241f]">
      <div className="flex h-[72px] items-center justify-between border-b border-[#e8eee5] px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-white/65 transition-colors hover:bg-[#273332] hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="gp-workspace-nav flex-1 overflow-y-auto px-3 py-5">
        {navigationGroups.map((group) => (
          <div key={group.name} className="gp-nav-group">
            <p className="px-3 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#96a497]">
              {group.name}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isQueryLink = item.href.includes('?');
              const active =
                !isQueryLink &&
                (pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`)));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'group relative mb-1 flex items-center gap-3 rounded-md border px-3 py-2.5 text-[13px] font-medium transition-colors duration-150',
                    active
                      ? 'border-[#dbe8d5] bg-[#edf4e9] font-semibold text-[#263d2b] before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-[#789d69]'
                      : 'border-transparent text-[#647568] hover:bg-[#f5f8f3] hover:text-[#263d2b]'
                  )}
                >
                  {Icon && (
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform duration-150',
                        active ? 'text-[#5d8254]' : 'text-[#8a9b8c] group-hover:scale-105 group-hover:text-[#5d8254]'
                      )}
                    />
                  )}
                  <span className="truncate">{item.label}</span>
                  {active && <ChevronRight className="ml-auto h-3 w-3 shrink-0 text-[#789d69]" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="gp-sidebar-profile border-t border-[#e8eee5] bg-white px-4 pb-4 pt-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e7f0e2] text-[11px] font-semibold text-[#496a3f]">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#263d2b]">{user.name}</p>
              <p className="truncate text-[11px] text-[#94a195]">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="shrink-0 rounded-md p-2 text-[#738477] transition-colors hover:bg-[#f0f5ed] hover:text-[#294332]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="gp-workspace flex min-h-screen bg-[#142423] text-white">
      <aside className="gp-workspace-sidebar z-40 hidden w-64 shrink-0 border-r border-[#3a4241] bg-[#142423] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#142423]/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-[#3a4241] bg-[#142423] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e8eee5] bg-white/95 px-4 backdrop-blur-xl lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-[#273332] hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 truncate text-xs text-white/55">
              {segments.map((seg, i) => {
                const customLabel = breadcrumbLabels[seg];
                const isObjectId = /^[a-f0-9]{24}$/i.test(seg);
                const displayText =
                  customLabel || (isObjectId ? 'Company Details' : seg.replace(/-/g, ' '));
                const isLast = i === segments.length - 1;
                return (
                  <span key={seg + i} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-white/40" />}
                    <span
                      className={cn(
                        !customLabel && 'capitalize',
                        isLast ? 'font-semibold text-white' : 'text-white/55'
                      )}
                    >
                      {displayText}
                    </span>
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge tone="indigo" className="max-w-48 truncate">
              {user.company?.name || roleLabel}
            </Badge>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) refetchNotifs();
                }}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-[#65766a] transition-colors duration-150 hover:bg-[#edf4e9] hover:text-[#36553a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#668c4b] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="gp-modal-enter absolute right-0 mt-2 w-80 rounded-2xl border border-[#3a4241] bg-[#273332] p-3.5 shadow-[0_18px_45px_rgba(0,0,0,0.4)]">
                  <div className="flex items-center justify-between border-b border-[#3a4241] pb-2.5">
                    <span className="text-xs font-semibold text-white">
                      Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-medium text-white/80 hover:text-white hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-2.5 max-h-64 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-5 text-center text-xs text-white/50">
                        No notifications yet
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n._id}
                          className={cn(
                            'rounded-xl border border-[#3a4241] p-2.5 text-xs transition-colors',
                            n.isRead ? 'bg-[#142423]/70' : 'bg-[#3a4241]'
                          )}
                        >
                          <p className="font-medium text-white">{n.title}</p>
                          <p className="mt-0.5 text-white/65">{n.message}</p>
                          {typeof n.link === 'string' && n.link.startsWith('/') && !n.link.startsWith('//') && <Link href={n.link} onClick={() => setNotifOpen(false)} className="mt-1 inline-block font-medium text-white/80 underline">Open</Link>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="gp-workspace-main flex-1 p-4 sm:p-7 lg:p-9">
          <div key={pathname} data-page-enter className="gp-workspace-page mx-auto w-full max-w-[1600px] space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
