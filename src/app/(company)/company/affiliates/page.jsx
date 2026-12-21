'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pause, Play, Trash2, UserPlus } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCommission, formatCurrencyMinor } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, Button, Input, Modal, Select, StatusBadge } from '@/components/ui';

const addSchema = z.object({
  fullName: z.string().min(2, 'Full name required'),
  email: z.string().email('Valid email required'),
  mobile: z.string().optional(),
  password: z
    .string()
    .refine(
      (val) => !val || (val.length >= 8 && /[A-Z]/.test(val) && /[0-9]/.test(val)),
      'Min 8 chars, 1 uppercase, 1 number'
    )
    .optional(),
  affiliateType: z.enum(['affiliate', 'influencer', 'creator']),
  commissionType: z.enum(['percentage', 'fixed']),
  commissionValueInput: z.coerce.number().positive('Must be greater than 0'),
  promoCode: z
    .string()
    .min(3, 'At least 3 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'Letters, numbers, - and _ only'),
  notes: z.string().optional(),
});

function CompanyAffiliatesInner() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [inviteResult, setInviteResult] = useState(null);
  const [activateTarget, setActivateTarget] = useState(null);
  const [activatePassword, setActivatePassword] = useState('');
  const [activating, setActivating] = useState(false);
  const [setupTarget, setSetupTarget] = useState(null);
  const [setupForm, setSetupForm] = useState({
    commissionType: 'percentage',
    commissionValueInput: 20,
    promoCode: '', });

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setInviteResult(null);
      setAddOpen(true); } }, [searchParams]);

  const { data, isLoading } = useQuery({
    queryKey: ['company', 'affiliates', page, search, status],
    queryFn: () =>
      apiRequest( `/api/companies/affiliates?page=${page}&limit=15&search=${encodeURIComponent(search)}&status=${status}`
      ), });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }, } = useForm({
    resolver: zodResolver(addSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      password: '',
      affiliateType: 'affiliate',
      commissionType: 'percentage',
      commissionValueInput: 20,
      promoCode: '',
      notes: '', }, });

  const commType = watch('commissionType');

  async function onAddSubmit(values) {
    try {
      const commissionValue =
        values.commissionType === 'percentage'
          ? Math.round(values.commissionValueInput * 100)
          : Math.round(values.commissionValueInput * 100);

      const res = await apiRequest('/api/companies/affiliates', {
        method: 'POST',
        body: {
          fullName: values.fullName,
          email: values.email,
          mobile: values.mobile,
          ...(values.password ? { password: values.password } : {}),
          affiliateType: values.affiliateType,
          commissionType: values.commissionType,
          commissionValue,
          promoCode: values.promoCode.toUpperCase(),
          notes: values.notes, }, });
      setInviteResult(res);
      queryClient.invalidateQueries({ queryKey: ['company', 'affiliates'] });
      toast(
        res.caseType === 'invited_new_affiliate'
          ? 'Affiliate invitation created'
          : 'Affiliate added and activated'
      );
      reset(); } catch (err) {
      toast(err.message, 'error'); } }

  async function onSetupSubmit(e) {
    e.preventDefault();
    try {
      const commissionValue = Math.round(Number(setupForm.commissionValueInput) * 100);
      await apiRequest(`/api/companies/partnerships/${setupTarget._id}`, {
        method: 'PATCH',
        body: {
          commissionType: setupForm.commissionType,
          commissionValue,
          promoCode: setupForm.promoCode.toUpperCase(), }, });
      toast('Partnership configured and activated');
      setSetupTarget(null);
      queryClient.invalidateQueries({ queryKey: ['company', 'affiliates'] }); } catch (err) {
      toast(err.message, 'error'); } }

  async function handleCopyClaimLink(p) {
    try {
      const res = await apiRequest(`/api/companies/partnerships/${p._id}`, {
        method: 'PATCH',
        body: { action: 'reissue_invite' }, });
      if (!res.claimRequired) {
        toast(res.message);
        return; }
      const fullUrl =
        typeof window !== 'undefined' ? `${window.location.origin}${res.inviteUrl}` : res.inviteUrl;
      await navigator.clipboard?.writeText(fullUrl).catch(() => null);
      setInviteResult({
        caseType: 'invited_new_affiliate',
        affiliate: { email: res.email },
        referralCode: { code: p.codes?.[0]?.code || '—' },
        devInviteUrl: res.inviteUrl, });
      setAddOpen(true);
      toast('Claim link copied! Share it with the affiliate to activate.'); } catch (err) {
      toast(err.message, 'error'); } }

  async function onActivateDirect(e) {
    e.preventDefault();
    if (!activateTarget) return;
    setActivating(true);
    try {
      await apiRequest(`/api/companies/partnerships/${activateTarget._id}`, {
        method: 'PATCH',
        body: {
          action: 'activate_direct',
          ...(activatePassword ? { password: activatePassword } : {}),
        },
      });
      toast('Affiliate account & partnership activated');
      setActivateTarget(null);
      setActivatePassword('');
      queryClient.invalidateQueries({ queryKey: ['company', 'affiliates'] });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setActivating(false);
    }
  }

  async function togglePartnership(p, nextStatus) {
    try {
      await apiRequest(`/api/companies/partnerships/${p._id}`, {
        method: 'PATCH',
        body: { status: nextStatus }, });
      queryClient.invalidateQueries({ queryKey: ['company', 'affiliates'] });
      toast(`Partnership ${nextStatus}`); } catch (err) {
      toast(err.message, 'error'); } }

  async function deletePartnership(partnership) {
    const name = partnership.affiliateUserId?.name || 'this affiliate';
    if (!window.confirm(`Remove ${name} from your company? Their promo codes and associated tracking data will be removed. Their account and other company partnerships will remain. Partnerships with financial records cannot be deleted.`)) return;
    try {
      await apiRequest(`/api/companies/partnerships/${partnership._id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['company'] });
      toast('Affiliate partnership deleted');
    } catch (err) { toast(err.message, 'error'); }
  }

  const columns = [
    {
      key: 'affiliate',
      header: 'Partner',
      render: (p) => (
        <div>
          <p className="font-medium">{p.affiliateUserId?.name || 'Affiliate'}</p>
          <p className="text-[11px] text-slate-400">{p.affiliateUserId?.email}</p>
        </div>
      ), },
    {
      key: 'type',
      header: 'Type',
      render: (p) => (
        <span className="capitalize">{p.affiliateProfileId?.affiliateType || 'affiliate'}</span>
      ), },
    {
      key: 'codes',
      header: 'Promo Code',
      render: (p) =>
        p.codes?.length > 0 ? (
          <Badge tone="indigo">{p.codes.map((c) => c.code).join(', ')}</Badge>
        ) : (
          <span className="text-slate-400">Not assigned</span>
        ), },
    {
      key: 'commission',
      header: 'Commission',
      render: (p) =>
        formatCommission(
          p.commissionOverride?.commissionType,
          p.commissionOverride?.commissionValue
        ), },
    { key: 'customersCount', header: 'Customers' },
    { key: 'conversionsCount', header: 'Conversions' },
    {
      key: 'revenueMinor',
      header: 'Revenue',
      render: (p) => formatCurrencyMinor(p.revenueMinor), },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <StatusBadge status={p.status} />, },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1.5">
          {p.status === 'pending_setup' ? (
            <Button
              size="sm"
              onClick={() => {
                setSetupTarget(p);
                setSetupForm({
                  commissionType: 'percentage',
                  commissionValueInput: 20,
                  promoCode: '', }); }}
            >
              Configure
            </Button>
          ) : p.status === 'pending_acceptance' ? (
            <>
              <Button
                size="sm"
                onClick={() => {
                  setActivatePassword('');
                  setActivateTarget(p);
                }}
              >
                Activate
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleCopyClaimLink(p)}>
                Claim Link
              </Button>
            </>
          ) : p.status === 'active' ? (
            <button type="button" className="gp-icon-action" aria-label={`Pause ${p.affiliateUserId?.name || 'affiliate'}`} title="Pause partnership" onClick={() => togglePartnership(p, 'paused')}><Pause className="h-4 w-4" /></button>
          ) : p.status === 'paused' ? (
            <button type="button" className="gp-icon-action" aria-label={`Activate ${p.affiliateUserId?.name || 'affiliate'}`} title="Activate partnership" onClick={() => togglePartnership(p, 'active')}><Play className="h-4 w-4" /></button>
          ) : null}
          <button type="button" className="gp-icon-action gp-icon-action-danger" aria-label={`Delete ${p.affiliateUserId?.name || 'affiliate'}`} title="Remove partnership" onClick={() => deletePartnership(p)}><Trash2 className="h-4 w-4" /></button>
        </div>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Affiliate Partners</h1>
          <p className="text-xs text-slate-500">
            Manage partnerships, assign unique promo codes, and invite new influencers directly.
          </p>
        </div>
        <Button
          onClick={() => {
            setInviteResult(null);
            setAddOpen(true); }}
        >
          <UserPlus className="h-4 w-4" /> Add / Invite Affiliate
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1); }}
        searchPlaceholder="Search partners..."
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'active', label: 'Active' },
          { value: 'pending_acceptance', label: 'Pending Acceptance' },
          { value: 'pending_setup', label: 'Pending Setup' },
          { value: 'paused', label: 'Paused' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add or Invite Affiliate Partner"
        description="Existing GrowPartner affiliates are linked immediately; new partners receive a secure claim link."
        size="lg"
      >
        {inviteResult ? (
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5 rounded-xl border border-[#3a4241] bg-[#142423] p-4 text-white">
              <p className="font-semibold">
                {inviteResult.caseType === 'linked_existing_affiliate'
                  ? 'Existing GrowPartner Affiliate Linked!'
                  : inviteResult.caseType === 'created_active_affiliate'
                    ? 'Affiliate Created & Activated!'
                    : 'Secure Invitation Created!'}
              </p>
              <p>Partner: {inviteResult.affiliate.email}</p>
              <p>Promo Code: {inviteResult.referralCode.code}</p>
              {inviteResult.devInviteUrl && (
                <p>
                  Claim Link:{' '}
                  <a href={inviteResult.devInviteUrl} className="underline font-semibold">
                    {inviteResult.devInviteUrl}
                  </a>
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setAddOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onAddSubmit)} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Full Name" error={errors.fullName?.message} {...register('fullName')} />
              <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
              <Input label="Mobile Number" error={errors.mobile?.message} {...register('mobile')} />
              <Select label="Affiliate Type" {...register('affiliateType')}>
                <option value="affiliate">Affiliate</option>
                <option value="influencer">Influencer</option>
                <option value="creator">Creator</option>
              </Select>
              <Select label="Commission Type" {...register('commissionType')}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount</option>
              </Select>
              <Input
                label={commType === 'percentage' ? 'Commission (%)' : 'Fixed Commission Amount'}
                type="number"
                step="0.01"
                error={errors.commissionValueInput?.message}
                {...register('commissionValueInput')}
              />
              <Input
                label="Unique Promo Code"
                placeholder="RAHUL20"
                error={errors.promoCode?.message}
                {...register('promoCode')}
              />
              <Input
                label="Account Password (Direct Activation)"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                hint="Set a password to activate directly; leave blank for a claim link."
                error={errors.password?.message}
                {...register('password')}
              />
              <div className="sm:col-span-2">
                <Input label="Optional Notes" error={errors.notes?.message} {...register('notes')} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Add Affiliate
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(setupTarget)}
        onClose={() => setSetupTarget(null)}
        title="Configure Partnership Commission & Code"
      >
        <form onSubmit={onSetupSubmit} className="space-y-4">
          <Select
            label="Commission Type"
            value={setupForm.commissionType}
            onChange={(e) => setSetupForm((s) => ({ ...s, commissionType: e.target.value }))}
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount</option>
          </Select>
          <Input
            label={setupForm.commissionType === 'percentage' ? 'Commission (%)' : 'Fixed Amount'}
            type="number"
            step="0.01"
            required
            value={setupForm.commissionValueInput}
            onChange={(e) => setSetupForm((s) => ({ ...s, commissionValueInput: e.target.value }))}
          />
          <Input
            label="Promo Code"
            required
            value={setupForm.promoCode}
            onChange={(e) => setSetupForm((s) => ({ ...s, promoCode: e.target.value.toUpperCase() }))}
            placeholder="PARTNER20"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSetupTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Activate Partnership</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(activateTarget)}
        onClose={() => setActivateTarget(null)}
        title="Activate Affiliate Directly"
        description={`Activate ${activateTarget?.affiliateUserId?.email || 'partner'} immediately without waiting for invite acceptance.`}
        size="sm"
      >
        <form onSubmit={onActivateDirect} className="space-y-4">
          {activateTarget?.affiliateUserId?.status !== 'active' && (
            <Input
              label="Set Login Password"
              type="password"
              required
              value={activatePassword}
              onChange={(e) => setActivatePassword(e.target.value)}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setActivateTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={activating}>
              Activate Now
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function CompanyAffiliatesPage() {
  return (
    <Suspense fallback={<div className="text-xs text-slate-500">Loading...</div>}>
      <CompanyAffiliatesInner />
    </Suspense>
  );
}
