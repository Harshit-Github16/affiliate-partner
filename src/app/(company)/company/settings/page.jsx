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
        publicBenefits: (data.company.publicProfile?.benefits || []).join('\n'),
        publicPlans: (data.company.publicProfile?.plans || []).map(({ name, price, details }) => ({ name, price: price || '', details: details || '' })),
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
          publicProfile: { benefits: form.publicBenefits.split('\n').map((item) => item.trim()).filter(Boolean), plans: form.publicPlans.map(({ name, price, details }) => ({ name: name.trim(), price: price.trim(), details: details.trim() })) },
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

          <div className="space-y-4 border-t border-[#e3eae0] pt-5">
            <div><h2 className="text-sm font-semibold text-[#16241f]">Public company page</h2><p className="mt-1 text-xs leading-5 text-[#68776b]">These details appear on your company page when your company is active and public. Product prices are entered manually; keep them up to date.</p></div>
            <label htmlFor="public-description" className="block text-xs font-medium text-[#405346]">Company description</label>
            <textarea id="public-description" rows={3} maxLength={2000} value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} className="w-full rounded-lg border border-[#d6e0d2] bg-white px-3 py-2 text-sm" placeholder="Describe your company and what it offers." />
            <label htmlFor="public-benefits" className="block text-xs font-medium text-[#405346]">Product benefits — one per line</label>
            <textarea id="public-benefits" rows={4} value={form.publicBenefits} onChange={(e) => setForm((s) => ({ ...s, publicBenefits: e.target.value }))} className="w-full rounded-lg border border-[#d6e0d2] bg-white px-3 py-2 text-sm" placeholder="Add up to 12 benefits, one per line." />
            <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-[#16241f]">Product plans</h3><Button type="button" size="sm" variant="secondary" disabled={form.publicPlans.length >= 12} onClick={() => setForm((s) => ({ ...s, publicPlans: [...s.publicPlans, { name: '', price: '', details: '' }] }))}>Add plan</Button></div>
            {form.publicPlans.map((plan, index) => <div key={index} className="space-y-3 rounded-lg border border-[#dce4d8] bg-[#fafbf8] p-4"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-[#405346]">Plan {index + 1}</p><button type="button" className="text-xs font-semibold text-[#8d463f] underline" onClick={() => setForm((s) => ({ ...s, publicPlans: s.publicPlans.filter((_, i) => i !== index) }))}>Remove plan {index + 1}</button></div><Input label={`Plan ${index + 1} name`} required maxLength={100} value={plan.name} onChange={(e) => setForm((s) => ({ ...s, publicPlans: s.publicPlans.map((item, i) => i === index ? { ...item, name: e.target.value } : item) }))} /><Input label={`Plan ${index + 1} price`} maxLength={100} placeholder="e.g. ₹999 / month or Contact us" value={plan.price} onChange={(e) => setForm((s) => ({ ...s, publicPlans: s.publicPlans.map((item, i) => i === index ? { ...item, price: e.target.value } : item) }))} /><Input label={`Plan ${index + 1} details`} maxLength={500} value={plan.details} onChange={(e) => setForm((s) => ({ ...s, publicPlans: s.publicPlans.map((item, i) => i === index ? { ...item, details: e.target.value } : item) }))} /></div>)}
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
