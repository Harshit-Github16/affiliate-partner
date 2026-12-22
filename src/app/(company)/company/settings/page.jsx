'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { COMPANY_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { Button, Card, Input, Select } from '@/components/ui';
import CompanyPaymentTerms from '@/components/CompanyPaymentTerms';

export default function CompanySettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['company', 'settings'],
    queryFn: () => apiRequest('/api/companies/settings'), });

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.company && !form) {
      setForm({
        name: data.company.name || '',
        website: data.company.website || '',
        category: data.company.category || '',
        description: data.company.description || '',
        attributionWindowDays: data.company.settings?.attributionWindowDays ?? 30,
        attributionModel: data.company.settings?.attributionModel || 'last_click',
        codePriority: data.company.settings?.codePriority || 'manual_over_link',
        defaultCurrency: data.company.settings?.defaultCurrency || 'INR',
        minPayoutMajor: (data.company.settings?.minPayoutMinor ?? 50000) / 100,
        commissionHoldDays: data.company.settings?.commissionHoldDays ?? 0,
        taxTdsEnabled: Boolean(data.company.settings?.taxTdsEnabled),
        taxTdsRatePct: (data.company.settings?.taxTdsRateBps ?? 0) / 100, }); } }, [data, form]);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/companies/settings', {
        method: 'PATCH',
        body: {
          name: form.name,
          website: form.website,
          category: form.category,
          description: form.description,
          settings: {
            attributionWindowDays: Number(form.attributionWindowDays),
            attributionModel: form.attributionModel,
            codePriority: form.codePriority,
            defaultCurrency: form.defaultCurrency.toUpperCase(),
            minPayoutMinor: Math.round(Number(form.minPayoutMajor) * 100),
            commissionHoldDays: Number(form.commissionHoldDays),
            taxTdsEnabled: form.taxTdsEnabled,
            taxTdsRateBps: Math.round(Number(form.taxTdsRatePct) * 100), }, }, });
      queryClient.invalidateQueries({ queryKey: ['company', 'settings'] });
      toast('Company settings saved'); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSaving(false); } }

  if (!form) return <div className="text-xs text-slate-500">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Company Settings</h1>
        <p className="text-xs text-slate-500">
          Configure attribution windows, code priority, payout thresholds, and tax/TDS rules.
        </p>
      </div>

      <CompanyPaymentTerms />
      <Card className="p-5">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Company Name"
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            />
            <Input
              label="Website"
              value={form.website}
              onChange={(e) => setForm((s) => ({ ...s, website: e.target.value }))}
            />
            <Select
              label="Business Category"
              value={form.category}
              onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
            >
              {!COMPANY_CATEGORIES.includes(form.category) && form.category && (
                <option value={form.category}>{form.category}</option>
              )}
              {COMPANY_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
            <Input
              label="Default Currency"
              value={form.defaultCurrency}
              onChange={(e) => setForm((s) => ({ ...s, defaultCurrency: e.target.value }))}
            />
            <Select
              label="Attribution Model"
              value={form.attributionModel}
              onChange={(e) => setForm((s) => ({ ...s, attributionModel: e.target.value }))}
            >
              <option value="last_click">Last Click</option>
              <option value="first_click">First Click</option>
            </Select>
            <Select
              label="Link vs Manual Promo Priority"
              value={form.codePriority}
              onChange={(e) => setForm((s) => ({ ...s, codePriority: e.target.value }))}
            >
              <option value="manual_over_link">Manual Promo Code Wins</option>
              <option value="link_over_manual">Referral Link Wins</option>
            </Select>
            <Input
              label="Attribution Window (days)"
              type="number"
              value={form.attributionWindowDays}
              onChange={(e) => setForm((s) => ({ ...s, attributionWindowDays: e.target.value }))}
            />
            <Input
              label="Commission Hold Period (days)"
              type="number"
              value={form.commissionHoldDays}
              onChange={(e) => setForm((s) => ({ ...s, commissionHoldDays: e.target.value }))}
            />
            <Input
              label="Minimum Payout Threshold"
              type="number"
              step="0.01"
              value={form.minPayoutMajor}
              onChange={(e) => setForm((s) => ({ ...s, minPayoutMajor: e.target.value }))}
            />
            <Input
              label="TDS Rate (%)"
              type="number"
              step="0.01"
              value={form.taxTdsRatePct}
              onChange={(e) => setForm((s) => ({ ...s, taxTdsRatePct: e.target.value }))}
            />
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.taxTdsEnabled}
              onChange={(e) => setForm((s) => ({ ...s, taxTdsEnabled: e.target.checked }))}
            />
            Enable configurable TDS deduction on payouts
          </label>

          <Button type="submit" loading={saving}>
            Save Settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
