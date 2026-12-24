'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Landmark, Plus, ShieldCheck, Wallet } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor, formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Card, Input, Modal, Select, StatusBadge, PayoutStatus } from '@/components/ui';

export default function AffiliatePayoutsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [savingBank, setSavingBank] = useState(false);
  const [bankForm, setBankForm] = useState({
    method: 'india', bankCountry: '', bankName: '', swiftCode: '', currency: '',
    accountHolderName: '',
    bankAccountNumber: '',
    ifsc: '',
    upiId: '',
    pan: '', });

  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [amountMajor, setAmountMajor] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingPayout, setSubmittingPayout] = useState(false);

  const { data: payoutsData, isLoading: payoutsLoading } = useQuery({
    queryKey: ['affiliate', 'payouts', page],
    queryFn: () => apiRequest(`/api/affiliates/payouts?page=${page}&limit=20`), });

  const { data: profileData } = useQuery({
    queryKey: ['affiliate', 'profile'],
    queryFn: () => apiRequest('/api/affiliates/profile'), });

  const { data: earningsData } = useQuery({
    queryKey: ['affiliate', 'earnings', 'payout-balances'],
    queryFn: () => apiRequest('/api/affiliates/earnings?limit=1'), });

  const availableByCompany = earningsData?.availableByCompany || [];
  const masked = profileData?.profile?.payoutDetailsMasked;
  const hasPayoutDetails = Boolean(masked?.hasPayoutDetails);

  useEffect(() => {
    if (availableByCompany.length > 0 && !selectedCompanyId) {
      const first = availableByCompany[0];
      setSelectedCompanyId(first.companyId);
      setAmountMajor((first.availableMinor / 100).toFixed(2)); } }, [availableByCompany, selectedCompanyId]);

  const activeCompany = availableByCompany.find((c) => c.companyId === selectedCompanyId) || null;

  function handleCompanyChange(companyId) {
    setSelectedCompanyId(companyId);
    const found = availableByCompany.find((c) => c.companyId === companyId);
    if (found) {
      setAmountMajor((found.availableMinor / 100).toFixed(2)); } else {
      setAmountMajor(''); } }

  async function handleSaveBankDetails(e) {
    e.preventDefault();
    setSavingBank(true);
    try {
      await apiRequest('/api/affiliates/payout-details', {
        method: 'PUT',
        body: bankForm, });
      toast('Bank & UPI details securely saved!');
      setBankModalOpen(false);
      setBankForm({
        method: 'india', bankCountry: '', bankName: '', swiftCode: '', currency: '',
        accountHolderName: '',
        bankAccountNumber: '',
        ifsc: '',
        upiId: '',
        pan: '', });
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'profile'] }); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSavingBank(false); } }

  async function handleRequestPayout(e) {
    e.preventDefault();
    if (!activeCompany) {
      toast('Select a company with available balance first', 'error');
      return; }
    const parsedMajor = Number(amountMajor);
    if (!Number.isFinite(parsedMajor) || parsedMajor <= 0) {
      toast('Enter a valid payout amount', 'error');
      return; }
    const amountMinor = Math.round(parsedMajor * 100);
    if (amountMinor > activeCompany.availableMinor) {
      toast('Requested amount exceeds available balance for this company', 'error');
      return; }
    if (amountMinor < activeCompany.minPayoutMinor) {
      toast( `Minimum payout for ${activeCompany.companyName} is ${formatCurrencyMinor(
          activeCompany.minPayoutMinor,
          activeCompany.currency
        )}`, 'error'
      );
      return; }

    setSubmittingPayout(true);
    try {
      await apiRequest('/api/affiliates/payouts', {
        method: 'POST',
        body: {
          companyId: activeCompany.companyId,
          amountMinor,
          notes, }, });
      toast(`Payout request submitted to ${activeCompany.companyName}!`);
      setNotes('');
      setSelectedCompanyId('');
      setAmountMajor('');
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'payouts'] });
      queryClient.invalidateQueries({ queryKey: ['affiliate', 'earnings'] }); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSubmittingPayout(false); } }

  const columns = [
    { key: 'company', header: 'Company', render: (p) => p.companyId?.name || '—' },
    { key: 'gross', header: 'Requested', render: (p) => formatCurrencyMinor(p.requestedAmountMinor, p.currency) },
    { key: 'tds', header: 'TDS', render: (p) => formatCurrencyMinor(p.tdsMinor, p.currency) },
    { key: 'net', header: 'Net Payable', render: (p) => <strong>{formatCurrencyMinor(p.netPayableMinor, p.currency)}</strong> },
    { key: 'status', header: 'Status', render: (p) => <PayoutStatus payout={p} /> },
    { key: 'notes', header: 'Notes', render: (p) => p.rejectionReason || p.failureReason || p.notes || '—' },
    { key: 'createdAt', header: 'Requested At', render: (p) => formatDateTime(p.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Payouts &amp; Bank / UPI Setup</h1>
          <p className="text-xs text-slate-500">
            Save your Bank or UPI details and request full or partial payouts from the companies you promote.
          </p>
        </div>
        <Button onClick={() => setBankModalOpen(true)} variant={hasPayoutDetails ? 'secondary' : 'primary'}>
          <Landmark className="h-4 w-4" />
          {hasPayoutDetails ? 'Update Bank / UPI Details' : 'Add Bank / UPI Details'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Bank & UPI Summary Card */}
        <Card className="p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-semibold">Payout account details</h2>
              </div>
              <StatusBadge status={hasPayoutDetails ? 'active' : 'pending_setup'} />
            </div>

            {hasPayoutDetails ? (
              <div className="rounded-lg border border-slate-200 bg-[#fafafa] p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Account Holder</span>
                  <span className="font-semibold text-slate-900">{masked.accountHolderName}</span>
                </div>
                {masked.bankAccountLast4 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Bank Account</span>
                    <span className="font-mono text-slate-900">
                      {masked.bankAccountLast4}{masked.ifsc ? ` (${masked.ifsc})` : ''}
                    </span>
                  </div>
                )}
                {masked.method === 'international' && <p className="text-[#65766a]">International bank · {masked.bankCountry} · {masked.currency}. International payouts are not available yet.</p>}
                {masked.upiIdMasked && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">UPI ID</span>
                    <span className="font-mono text-slate-900">{masked.upiIdMasked}</span>
                  </div>
                )}
                {masked.panMasked && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">PAN</span>
                    <span className="font-mono text-slate-900">{masked.panMasked}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
                <p className="font-semibold">No payout details added yet</p>
                <p>
                  Add your Bank Account (with IFSC) or UPI ID before submitting a payout request to
                  any company.
                </p>
              </div>
            )}
          </div>

          <Button size="sm" variant="secondary" onClick={() => setBankModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            {hasPayoutDetails ? 'Edit Saved Bank / UPI' : 'Add Bank & UPI Details'}
          </Button>
        </Card>

        {/* Request Full or Partial Payout Card */}
        <Card className="p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-white/80" />
              <div>
                <h2 className="text-sm font-semibold">Request Payout (Full or Partial Amount)</h2>
                <p className="text-[11px] text-slate-500">
                  Sent directly to the company whose product you promoted for approval &amp; settlement.
                </p>
              </div>
            </div>
          </div>

          {availableByCompany.length === 0 ? (
            <div className="rounded-lg bg-[#fafafa] p-5 text-center text-xs text-slate-500 space-y-1">
              <Building2 className="mx-auto h-5 w-5 text-slate-400" />
              <p className="font-medium text-slate-700">No withdrawable commission balance yet</p>
              <p>
                Once your promoted conversions generate available commissions, you can request a
                full or partial payout here.
              </p>
            </div>
          ) : (
            <form onSubmit={handleRequestPayout} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Promoted Company"
                  value={selectedCompanyId}
                  onChange={(e) => handleCompanyChange(e.target.value)}
                >
                  {availableByCompany.map((c) => (
                    <option key={c.companyId} value={c.companyId}>
                      {c.companyName} — Available: {formatCurrencyMinor(c.availableMinor, c.currency)}
                    </option>
                  ))}
                </Select>

                <div className="space-y-1.5">
                  <Input
                    label={`Amount (${activeCompany?.currency || 'INR'})`}
                    type="number"
                    step="0.01"
                    min={activeCompany ? (activeCompany.minPayoutMinor / 100).toFixed(2) : '1'}
                    max={activeCompany ? (activeCompany.availableMinor / 100).toFixed(2) : undefined}
                    required
                    value={amountMajor}
                    onChange={(e) => setAmountMajor(e.target.value)}
                    placeholder="Enter full or partial amount"
                  />
                  {activeCompany && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-500">Quick select:</span>
                      {[
                        { label: '50%', pct: 0.5 },
                        { label: '75%', pct: 0.75 },
                        { label: 'Full (100%)', pct: 1 },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setAmountMajor(((activeCompany.availableMinor * opt.pct) / 100).toFixed(2)) }
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-800 hover:bg-brand-50"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {activeCompany && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#fafafa] px-3.5 py-2.5 text-xs text-slate-600">
                  <span>
                    Available:{' '}
                    <strong className="text-slate-900">
                      {formatCurrencyMinor(activeCompany.availableMinor, activeCompany.currency)}
                    </strong>
                  </span>
                  <span>
                    Minimum Threshold:{' '}
                    <strong className="text-slate-900">
                      {formatCurrencyMinor(activeCompany.minPayoutMinor, activeCompany.currency)}
                    </strong>
                  </span>
                </div>
              )}

              <Input
                label="Notes for Company Admin (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Monthly settlement via UPI"
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={submittingPayout}
                  disabled={!hasPayoutDetails || !activeCompany}
                >
                  Submit Payout Request
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">Payout Request History</h2>
        <DataTable
          columns={columns}
          rows={payoutsData?.items || []}
          loading={payoutsLoading}
          pagination={payoutsData?.pagination}
          onPageChange={setPage}
        />
      </div>

      <Modal
        open={bankModalOpen}
        onClose={() => setBankModalOpen(false)}
        title="Payout details"
        description="Your financial information is encrypted at rest."
      >
        <form onSubmit={handleSaveBankDetails} className="space-y-3.5">
          <Select label="Payout method" value={bankForm.method} onChange={(e) => setBankForm((s) => ({ ...s, method: e.target.value }))}><option value="india">India · Bank / UPI</option><option value="international">International bank transfer</option></Select>
          <Input
            label="Account Holder Name"
            required
            value={bankForm.accountHolderName}
            onChange={(e) => setBankForm((s) => ({ ...s, accountHolderName: e.target.value }))}
            placeholder="Harshit Sharma"
          />
          {bankForm.method === 'international' ? <>
            <p className="text-xs leading-5 text-[#65766a]">You can save international bank details now. International payouts are not yet available.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Bank country" required maxLength={80} value={bankForm.bankCountry} onChange={(e) => setBankForm((s) => ({ ...s, bankCountry: e.target.value }))} placeholder="e.g. United Kingdom" />
              <Input label="Bank name" required maxLength={140} value={bankForm.bankName} onChange={(e) => setBankForm((s) => ({ ...s, bankName: e.target.value }))} />
              <Input label="Account number / IBAN" required maxLength={34} value={bankForm.bankAccountNumber} onChange={(e) => setBankForm((s) => ({ ...s, bankAccountNumber: e.target.value }))} />
              <Input label="SWIFT / BIC" required maxLength={11} value={bankForm.swiftCode} onChange={(e) => setBankForm((s) => ({ ...s, swiftCode: e.target.value.toUpperCase() }))} />
              <Input label="Account currency" required maxLength={3} value={bankForm.currency} onChange={(e) => setBankForm((s) => ({ ...s, currency: e.target.value.toUpperCase() }))} placeholder="e.g. USD" />
            </div>
          </> : <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Bank Account Number"
              value={bankForm.bankAccountNumber}
              onChange={(e) => setBankForm((s) => ({ ...s, bankAccountNumber: e.target.value }))}
              placeholder="Optional if providing UPI"
            />
            <Input
              label="IFSC Code"
              value={bankForm.ifsc}
              onChange={(e) => setBankForm((s) => ({ ...s, ifsc: e.target.value.toUpperCase() }))}
              placeholder="HDFC0001234"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="UPI ID"
              value={bankForm.upiId}
              onChange={(e) => setBankForm((s) => ({ ...s, upiId: e.target.value }))}
              placeholder="name@okhdfcbank"
            />
            <Input
              label="PAN (optional)"
              value={bankForm.pan}
              onChange={(e) => setBankForm((s) => ({ ...s, pan: e.target.value.toUpperCase() }))}
              placeholder="ABCDE1234F"
            />
          </div>
          </>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setBankModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingBank}>
              Save payout details
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
