'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Search } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCommission } from '@/utils/format';
import { Badge, Button, Card, Input, Modal, Skeleton, StatusBadge } from '@/components/ui';

export default function AffiliateExplorePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [applyTarget, setApplyTarget] = useState(null);
  const [pitch, setPitch] = useState('');
  const [channels, setChannels] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['affiliate', 'explore', search],
    queryFn: () =>
      apiRequest(`/api/affiliates/explore?limit=24&search=${encodeURIComponent(search)}`), });

  async function onApply(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/affiliates/applications', {
        method: 'POST',
        body: {
          companyId: applyTarget._id,
          pitch,
          promotionalChannels: channels, }, });
      toast('Application submitted!');
      setApplyTarget(null);
      setPitch('');
      setChannels('');
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'explore'] }); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSubmitting(false); } }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Explore Companies</h1>
          <p className="text-xs text-slate-500">
            Discover active SaaS & financial brands and apply to promote their programs.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands or categories..."
            className="w-full rounded-lg border border-slate-200 bg-[#fdfdfd] pl-8 pr-3 py-2 text-xs "
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.items || []).map((c) => (
            <Card key={c._id} className="flex flex-col justify-between p-5 space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">{c.name}</h2>
                    <Badge tone="slate" className="mt-1">
                      {c.category}
                    </Badge>
                  </div>
                  {c.defaultProgram && (
                    <Badge tone="indigo">
                      {formatCommission(
                        c.defaultProgram.commissionType,
                        c.defaultProgram.commissionValue,
                        c.settings?.defaultCurrency
                      )}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-600  line-clamp-3">
                  {c.description || c.defaultProgram?.description || 'Partner program open for creators and affiliates.'}
                </p>
                <a
                  href={c.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-white/85 hover:text-white hover:underline"
                >
                  {c.website} <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 ">
                {c.partnershipStatus ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Partnership:</span>
                    <StatusBadge status={c.partnershipStatus} />
                  </div>
                ) : c.applicationStatus ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Application:</span>
                    <StatusBadge status={c.applicationStatus} />
                  </div>
                ) : (
                  <Button size="sm" onClick={() => setApplyTarget(c)} className="w-full">
                    Apply to Promote
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        title={`Apply to ${applyTarget?.name || ''}`}
      >
        <form onSubmit={onApply} className="space-y-4">
          <Input
            label="Promotional Channels"
            required
            value={channels}
            onChange={(e) => setChannels(e.target.value)}
            placeholder="YouTube, Newsletter, Blog, Telegram"
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 ">
              How will you promote {applyTarget?.name}?
            </label>
            <textarea
              rows={4}
              required
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Describe your audience, content strategy, and monthly reach..."
              className="w-full rounded-lg border border-slate-200 bg-[#fdfdfd] px-3 py-2 text-sm "
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setApplyTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
