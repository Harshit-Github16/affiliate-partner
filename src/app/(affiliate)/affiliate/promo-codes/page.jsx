'use client';

import { useQuery } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Badge, Button, Card, Skeleton, StatusBadge } from '@/components/ui';

export default function AffiliatePromoCodesPage() {
  const { toast } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'partnerships', 'codes'],
    queryFn: () => apiRequest('/api/affiliates/partnerships?limit=50'), });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Promo Codes</h1>
        <p className="text-xs text-slate-500">
          Unique company-scoped tracking codes assigned to each of your brand partnerships.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.items || []).map((p) =>
            (p.codes || []).map((c) => (
              <Card key={c._id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{p.companyId?.name}</p>
                  <StatusBadge status={c.isActive ? 'active' : 'inactive'} />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 ">
                  <Badge tone="indigo" className="text-sm font-mono">
                    {c.code}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code);
                      toast(`Copied ${c.code}`); }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Clicks: {c.clicksCount || 0}</span>
                  <span>Signups: {c.usageCount || 0}</span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
