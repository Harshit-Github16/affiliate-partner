'use client';

import {
  Briefcase,
  Activity,
  Compass,
  DollarSign,
  Inbox,
  LayoutDashboard,
  Link2,
  Tag,
  UserCheck,
  UserCog,
  Wallet,
} from 'lucide-react';
import DashboardShell from '@/components/layouts/DashboardShell';

const AFFILIATE_NAV = [
  { href: '/affiliate/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/affiliate/explore', label: 'Explore Companies', icon: Compass },
  { href: '/affiliate/companies', label: 'My Companies', icon: Briefcase },
  { href: '/affiliate/applications', label: 'Applications', icon: Inbox },
  { href: '/affiliate/referral-links', label: 'Referral Links', icon: Link2 },
  { href: '/affiliate/promo-codes', label: 'Promo Codes', icon: Tag },
  { href: '/affiliate/customers', label: 'My Customers', icon: UserCheck },
  { href: '/affiliate/conversions', label: 'Transactions', icon: Activity },
  { href: '/affiliate/earnings', label: 'Earnings', icon: DollarSign },
  { href: '/affiliate/payouts', label: 'Payouts', icon: Wallet },
  { href: '/affiliate/profile', label: 'Profile Settings', icon: UserCog },
];

export default function AffiliateLayout({ children }) {
  return (
    <DashboardShell
      navItems={AFFILIATE_NAV}
      roleLabel="Affiliate Partner"
      allowedRoles={['affiliate']}
    >
      {children}
    </DashboardShell>
  );
}
