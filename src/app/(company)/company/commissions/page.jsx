'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCommission, formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import PayoutActionModal from '@/components/modals/PayoutActionModal';
import { Badge, Button, Card, Input, Modal, Select, StatusBadge } from '@/components/ui';

function CompanyCommissionsInner() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(searchParams.get('tab') || 'ledger');

  useEffect(() => {
    const qTab = searchParams.get('tab');
    if (qTab && ['ledger', 'rules', 'payouts'].includes(qTab)) {
      setTab(qTab); } }, [searchParams]);
  const [page, setPage] = useState(1);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    planId: '',
    eventType: 'all',
    commissionType: 'percentage',
    commissionValueInput: '20',
    priority: '20', });

  const { data: commData, isLoading: commLoading } = useQuery({
    queryKey: ['company', 'commissions', page],
    queryFn: () => apiRequest(`/api/companies/commissions?page=${page}&limit=20`), });

  const { data: payoutData, isLoading: payoutLoading } = useQuery({
    queryKey: ['company', 'payouts', page],
    queryFn: () => apiRequest(`/api/companies/payouts?page=${page}&limit=20`), });

  async function onCreateRule(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/companies/commissions/rules', {
        method: 'POST',
        body: {
          name: ruleForm.name,
          planId: ruleForm.planId || null,
          eventType: ruleForm.eventType,
          commissionType: ruleForm.commissionType,
          commissionValue: Math.round(Number(ruleForm.commissionValueInput) * 100),
          priority: Number(ruleForm.priority) || 10, }, });
      toast('Commission rule created');
      setRuleOpen(false);
      queryClient.invalidateQueries({ queryKey: ['company', 'commissions'] }); } catch (err) {
      toast(err.message, 'error'); } }

  const ledgerCols = [
    { key: 'affiliate', header: 'Affiliate', render: (e) => e.affiliateUserId?.name || '—' },
    { key: 'entryType', header: 'Entry', render: (e) => <span className="capitalize">{e.entryType.replace(/_/g, ' ')}</span> },
    { key: 'event', header: 'Conversion', render: (e) => e.conversionId?.eventId || '—' },
    {
      key: 'amountMinor',
      header: 'Commission',
      render: (e) => (
        <span className={e.direction === 'debit' ? 'text-red-600 font-semibold' : 'font-semibold'}>
          {e.direction === 'debit' ? '-' : '+'}
          {formatCurrencyMinor(e.amountMinor, e.currency)}
        </span>
      ), },
    { key: 'status', header: 'Status', render: (e) => <StatusBadge status={e.status} /> },
    { key: 'createdAt', header: 'Date', render: (e) => formatDateTime(e.createdAt) },
  ];

  const payoutCols = [
    { key: 'affiliate', header: 'Affiliate', render: (p) => p.affiliateUserId?.name || '—' },
    { key: 'gross', header: 'Gross', render: (p) => formatCurrencyMinor(p.requestedAmountMinor, p.currency) },
    { key: 'tds', header: 'TDS', render: (p) => formatCurrencyMinor(p.tdsMinor, p.currency) },
    { key: 'net', header: 'Net Payable', render: (p) => <strong>{formatCurrencyMinor(p.netPayableMinor, p.currency)}</strong> },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    { key: 'createdAt', header: 'Requested', render: (p) => formatDateTime(p.createdAt) },
    {
      key: 'action',
      header: 'Action',
      render: (p) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedPayout(p)}>
          Review
        </Button>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Commission & Payout Management</h1>
          <p className="text-xs text-slate-500">
            Configure plan-specific rules, inspect ledger entries, and settle affiliate payout requests.
          </p>
        </div>
        <Button onClick={() => setRuleOpen(true)}>
          <Plus className="h-4 w-4" /> New Commission Rule
        </Button>
      </div>

      <div className="flex gap-2 border-b border-slate-200  pb-2">
        {[
          { id: 'ledger', label: 'Commission Ledger' },
          { id: 'rules', label: 'Commission Rules & Programs' },
          { id: 'payouts', label: 'Payout Obligations' },
        ].map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? 'primary' : 'ghost'}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === 'ledger' && (
        <DataTable
          columns={ledgerCols}
          rows={commData?.items || []}
          loading={commLoading}
          pagination={commData?.pagination}
          onPageChange={setPage}
        />
      )}

      {tab === 'rules' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Custom Commission Rules</h3>
            {(commData?.rules || []).length === 0 ? (
              <p className="text-xs text-slate-500">No custom rules defined yet.</p>
            ) : (
              commData.rules.map((r) => (
                <div key={r._id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs ">
                  <div>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-slate-500">
                      Event: {r.eventType} · Plan: {r.planId || 'All'} · Priority: {r.priority}
                    </p>
                  </div>
                  <Badge tone="indigo">{formatCommission(r.commissionType, r.commissionValue)}</Badge>
                </div>
              ))
            )}
          </Card>
          <Card className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">Base Programs</h3>
            {(commData?.programs || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-xs ">
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-slate-500">{p.description}</p>
                </div>
                <Badge tone="green">{formatCommission(p.commissionType, p.commissionValue)}</Badge>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'payouts' && (
        <DataTable
          columns={payoutCols}
          rows={payoutData?.items || []}
          loading={payoutLoading}
          pagination={payoutData?.pagination}
          onPageChange={setPage}
        />
      )}

      <Modal open={ruleOpen} onClose={() => setRuleOpen(false)} title="Create Commission Rule">
        <form onSubmit={onCreateRule} className="space-y-3">
          <Input
            label="Rule Name"
            required
            value={ruleForm.name}
            onChange={(e) => setRuleForm((s) => ({ ...s, name: e.target.value }))}
            placeholder="Yearly Plan Bonus"
          />
          <Input
            label="Plan ID (optional)"
            value={ruleForm.planId}
            onChange={(e) => setRuleForm((s) => ({ ...s, planId: e.target.value }))}
            placeholder="YEARLY"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Event Type"
              value={ruleForm.eventType}
              onChange={(e) => setRuleForm((s) => ({ ...s, eventType: e.target.value }))}
            >
              <option value="all">All Events</option>
              <option value="purchase">Purchase Only</option>
              <option value="renewal">Renewal Only</option>
            </Select>
            <Select
              label="Commission Type"
              value={ruleForm.commissionType}
              onChange={(e) => setRuleForm((s) => ({ ...s, commissionType: e.target.value }))}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount</option>
            </Select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={ruleForm.commissionType === 'percentage' ? 'Commission (%)' : 'Fixed Amount'}
              type="number"
              step="0.01"
              required
              value={ruleForm.commissionValueInput}
              onChange={(e) => setRuleForm((s) => ({ ...s, commissionValueInput: e.target.value }))}
            />
            <Input
              label="Priority (higher wins)"
              type="number"
              required
              value={ruleForm.priority}
              onChange={(e) => setRuleForm((s) => ({ ...s, priority: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setRuleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Rule</Button>
          </div>
        </form>
      </Modal>

      <PayoutActionModal
        payout={selectedPayout}
        apiBasePath="/api/companies/payouts"
        onClose={() => setSelectedPayout(null)}
        onUpdated={() => queryClient.invalidateQueries({ queryKey: ['company', 'payouts'] })}
      />
    </div>
  );
}

export default function CompanyCommissionsPage() {
  return (
    <Suspense fallback={<div className="text-xs text-slate-500">Loading...</div>}>
      <CompanyCommissionsInner />
    </Suspense>
  );
}
