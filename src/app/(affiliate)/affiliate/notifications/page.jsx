'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';
import { Button, Card } from '@/components/ui';

export default function AffiliateNotificationsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest('/api/notifications'), });

  async function markAll() {
    await apiRequest('/api/notifications', { method: 'PATCH', body: {} });
    queryClient.invalidateQueries({ queryKey: ['notifications'] }); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Notifications</h1>
          <p className="text-xs text-slate-500">Application updates, new commissions, and payout settlements.</p>
        </div>
        <Button size="sm" variant="secondary" onClick={markAll}>
          Mark All Read
        </Button>
      </div>

      <div className="space-y-2.5">
        {(data?.items || []).length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500">No notifications yet.</Card>
        ) : (
          data.items.map((n) => (
            <Card key={n._id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0">{formatDateTime(n.createdAt)}</span>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
