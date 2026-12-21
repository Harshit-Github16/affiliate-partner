'use client';

import { useAuth } from '@/components/providers/AppProviders';
import { Card } from '@/components/ui';

export default function AdminSettingsPage() {
  const { data: user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Admin Account</h1>
        <p className="mt-1 text-xs text-slate-500">Super Admin session and account details.</p>
      </div>
      <Card className="p-5 text-xs space-y-2">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-slate-500">Name</span>
          <span className="font-medium text-slate-950">{user?.name || 'Super Admin'}</span>
        </div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-slate-500">Email</span>
          <span className="font-medium text-slate-950">{user?.email || '—'}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Role</span>
          <span className="font-medium capitalize text-slate-950">
            {(user?.role || 'super_admin').replace(/_/g, ' ')}
          </span>
        </div>
      </Card>
    </div>
  );
}
