'use client';

import {
  Activity,
  BarChart3,
  Building2,
  ClipboardList,
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  Percent,
  ShieldAlert,
  Users,
  Wallet,
} from 'lucide-react';
import DashboardShell from '@/components/layouts/DashboardShell';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/companies', label: 'Companies', icon: Building2 },
  { href: '/admin/company-requests', label: 'Company Requests', icon: ClipboardList },
  { href: '/admin/demo-requests', label: 'Demo Requests', icon: CalendarDays },
  { href: '/admin/support-chat', label: 'Support Inbox', icon: MessageCircle },
  { href: '/admin/affiliates', label: 'Affiliates', icon: Users },
  { href: '/admin/users', label: 'Users', icon: ShieldAlert },
  { href: '/admin/conversions', label: 'Conversions', icon: Activity },
  { href: '/admin/commissions', label: 'Commissions', icon: Percent },
  { href: '/admin/payouts', label: 'Payouts', icon: Wallet },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export default function SuperAdminLayout({ children }) {
  return (
    <DashboardShell
      navItems={ADMIN_NAV}
      roleLabel="Super Admin"
      allowedRoles={['super_admin']}
    >
      {children}
    </DashboardShell>
  );
}
