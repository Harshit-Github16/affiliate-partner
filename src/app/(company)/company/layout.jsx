'use client';

import {
  Activity,
  Code2,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Percent,
  Settings,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardShell from '@/components/layouts/DashboardShell';

const COMPANY_NAV = [
  { href: '/company/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/company/affiliates', label: 'Affiliate Partners', icon: Users },
  { href: '/company/applications', label: 'Applications', icon: Inbox },
  { href: '/company/customers', label: 'Customers', icon: UserCheck },
  { href: '/company/conversions', label: 'Conversions', icon: Activity },
  { href: '/company/commissions', label: 'Commission Management', icon: Percent },
  { href: '/company/coupons', label: 'Coupons', icon: Tag },
  { href: '/company/integrations', label: 'SDK Integration', icon: Code2 },
  { href: '/company/api-keys', label: 'API Keys', icon: KeyRound },
  { href: '/company/settings', label: 'Company Settings', icon: Settings },
];

export default function CompanyLayout({ children }) {
  return (
    <DashboardShell
      navItems={COMPANY_NAV}
      roleLabel="Company Admin"
      allowedRoles={['company_admin']}
    >
      {children}
    </DashboardShell>
  );
}
