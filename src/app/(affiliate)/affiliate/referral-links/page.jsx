'use client';

import { useQuery } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Skeleton, StatusBadge } from '@/components/ui';

export default function AffiliateReferralLinksPage() {
  const { toast } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'partnerships', 'links'],
    queryFn: () => apiRequest('/api/affiliates/partnerships?limit=50'), });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Referral Links</h1>
        <p className="text-xs text-slate-500">
          Share your company-specific referral URLs to automatically attribute visitors.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="space-y-3">
          {(data?.items || []).map((p) => (
            <Card key={p._id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{p.companyId?.name}</p>
                  <StatusBadge status={p.status} />
                </div>
                <p className="font-mono text-xs text-slate-600  break-all">
                  {p.referralLink || 'Referral link pending code assignment'}
                </p>
              </div>
              {p.referralLink && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    navigator.clipboard?.writeText(p.referralLink);
                    toast('Copied referral link'); }}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
