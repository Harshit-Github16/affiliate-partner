'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Copy, Eye, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { COMPANY_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/providers/AppProviders';
import { formatCurrencyMinor, formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Input, Modal, Select, StatusBadge } from '@/components/ui';

const createSchema = z.object({
  name: z.string().min(2, 'Company name required'),
  website: z.string().url('Valid URL required (https://...)'),
  businessEmail: z.string().email('Valid business email required'),
  contactPerson: z.string().min(2, 'Contact person required'),
  mobile: z.string().min(7, 'Mobile number required'),
  category: z.string().min(2, 'Category required'),
  description: z.string().optional(),
  adminName: z.string().optional(),
  adminEmail: z.string().email('Valid Company Admin email required'),
  adminPassword: z.string().optional(),
  sendInviteOnly: z.boolean().default(false),
  isPublic: z.boolean().default(false),
  attributionWindowDays: z.coerce.number().int().min(1, 'Minimum 1 day').max(365, 'Maximum 365 days').default(30),
});

export default function AdminCompaniesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [setupRequest, setSetupRequest] = useState(null);
  const [requestPage, setRequestPage] = useState(1);

  function copyValue(label, text) {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedField(label);
    toast(`${label} copied`);
    setTimeout(() => setCopiedField(''), 1800); }

  const { data, isLoading, isError: companiesError, refetch: refetchCompanies } = useQuery({
    queryKey: ['admin', 'companies', page, search, status],
    queryFn: () =>
      apiRequest( `/api/admin/companies?page=${page}&limit=15&search=${encodeURIComponent(search)}&status=${status}`
      ), });
  const { data: requestsData, isLoading: requestsLoading, isError: requestsError, refetch: refetchRequests } = useQuery({
    queryKey: ['admin', 'approved-company-requests', requestPage],
    queryFn: () => apiRequest(`/api/admin/company-registration-requests?setupPending=true&page=${requestPage}&limit=15`),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }, } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: '',
      website: 'https://',
      businessEmail: '',
      contactPerson: '',
      mobile: '',
      category: 'SaaS',
      description: '',
      adminName: '',
      adminEmail: '',
      adminPassword: '',
      sendInviteOnly: false,
      attributionWindowDays: 30,
      isPublic: false, }, });

  async function onCreate(values) {
    try {
      const payload = { ...values, sendInviteOnly: true, adminPassword: undefined };
      const res = await apiRequest(setupRequest ? `/api/admin/company-registration-requests/${setupRequest._id}/setup` : '/api/admin/companies', { method: 'POST', body: payload });
      setCreatedResult(res);
      queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'approved-company-requests'] });
      toast(res.emailDelivery === 'unavailable' ? 'Company created, but the admin email could not be sent. Check SMTP settings.' : res.emailDelivery === 'queued' ? 'Company created; admin email queued for delivery.' : 'Company created; admin email sent.');
      reset(); } catch (err) {
      if (setupRequest) queryClient.invalidateQueries({ queryKey: ['admin', 'approved-company-requests'] });
      toast(err.message, 'error'); } }

  async function toggleStatus(company, nextStatus) {
    try {
      await apiRequest(`/api/admin/companies/${company._id}`, {
        method: 'PATCH',
        body: { status: nextStatus }, });
      queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] });
      toast(`Company ${nextStatus}`); } catch (err) {
      toast(err.message, 'error'); } }

  async function deleteCompany(company) {
    if (!window.confirm(`Delete ${company.name}? Its company admins, API keys, partnerships and tracking data will be removed. Companies with financial records cannot be deleted.`)) return;
    try {
      await apiRequest(`/api/admin/companies/${company._id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      toast('Company deleted');
    } catch (err) { toast(err.message, 'error'); }
  }

  function openRequestSetup(request) {
    setSetupRequest(request);
    setCreatedResult(null);
    reset({ name: request.companyName, website: request.website, businessEmail: request.businessEmail, contactPerson: request.contactPerson, mobile: request.mobile, category: request.category, description: '', adminName: request.contactPerson, adminEmail: request.businessEmail, adminPassword: '', sendInviteOnly: true, isPublic: false, attributionWindowDays: 30 });
    setCreateOpen(true);
  }

  const columns = [
    {
      key: 'name',
      header: 'Company',
      render: (c) => (
        <div>
          <Link
            href={`/admin/companies/${c._id}`}
            className="font-semibold text-white hover:underline"
          >
            {c.name}
          </Link>
          <p className="text-[11px] text-slate-400">{c.website}</p>
        </div>
      ), },
    { key: 'category', header: 'Category' },
    {
      key: 'admins',
      header: 'Company Admin',
      render: (c) => c.admins?.[0]?.email || c.businessEmail, },
    { key: 'affiliatesCount', header: 'Affiliates' },
    { key: 'conversionsCount', header: 'Conversions' },
    {
      key: 'revenueMinor',
      header: 'Tracked Revenue',
      render: (c) => formatCurrencyMinor(c.revenueMinor, c.settings?.defaultCurrency || 'INR'), },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <StatusBadge status={c.status} />, },
    {
      key: 'visibility',
      header: 'Visibility',
      render: (c) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            c.isPublic
              ? 'border border-[#cde6d1] bg-[#e8f4e9] text-[#28643d]'
              : 'border border-[#3a4241] bg-[#142423] text-white/65'
          }`}
        >
          {c.isPublic ? 'Public' : 'Private'}
        </span>
      ), },
    {
      key: 'createdAt',
      header: 'Created',
      render: (c) => formatDate(c.createdAt), },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <Link href={`/admin/companies/${c._id}`} className="gp-icon-action" aria-label={`View ${c.name}`} title="View company"><Eye className="h-4 w-4" /></Link>
          {c.status !== 'active' ? (
            <button type="button" className="gp-icon-action" aria-label={`Activate ${c.name}`} title="Activate company" onClick={() => toggleStatus(c, 'active')}><Play className="h-4 w-4" /></button>
          ) : (
            <button type="button" className="gp-icon-action" aria-label={`Suspend ${c.name}`} title="Suspend company" onClick={() => toggleStatus(c, 'suspended')}><Pause className="h-4 w-4" /></button>
          )}
          <button type="button" className="gp-icon-action gp-icon-action-danger" aria-label={`Delete ${c.name}`} title="Delete company" onClick={() => deleteCompany(c)}><Trash2 className="h-4 w-4" /></button>
        </div>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Companies</h1>
          <p className="text-xs text-slate-500">
            Create, configure, and govern company tenants and their Company Admin accounts.
          </p>
        </div>
        <Button
          onClick={() => {
            setCreatedResult(null);
            setSetupRequest(null);
            reset({ name: '', website: 'https://', businessEmail: '', contactPerson: '', mobile: '', category: 'SaaS', description: '', adminName: '', adminEmail: '', adminPassword: '', sendInviteOnly: false, isPublic: false, attributionWindowDays: 30 });
            setCreateOpen(true); }}
        >
          <Plus className="h-4 w-4" /> Register Company
        </Button>
      </div>

      {(companiesError || requestsError) && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">Some company data could not be loaded. Check your sign-in and connection. <button type="button" className="font-semibold underline" onClick={() => { if (companiesError) refetchCompanies(); if (requestsError) refetchRequests(); }}>Try again</button></div>}
      {(requestsLoading || requestsData?.items?.length > 0) && <div className="space-y-3">
        <div><h2 className="text-base font-semibold">Approved requests awaiting setup</h2><p className="mt-1 text-xs text-slate-500">Complete the company admin details to create its workspace and login.</p></div>
        <DataTable columns={[
          { key: 'companyName', header: 'Company' },
          { key: 'businessEmail', header: 'Business email' },
          { key: 'category', header: 'Category' },
          { key: 'setup', header: 'Status', render: (item) => item.setupStartedAt ? 'Setup needs review' : 'Setup pending' },
          { key: 'action', header: 'Action', render: (item) => item.setupStartedAt ? <span className="text-xs text-slate-500">Check existing company before retrying</span> : <button type="button" className="gp-icon-action" title="Complete company setup" aria-label={`Complete setup for ${item.companyName}`} onClick={() => openRequestSetup(item)}><Pencil className="h-4 w-4" /></button> },
        ]} rows={requestsData?.items || []} loading={requestsLoading} pagination={requestsData?.pagination} onPageChange={setRequestPage} />
      </div>}

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1); }}
        searchPlaceholder="Search companies..."
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'suspended', label: 'Suspended' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={setupRequest ? 'Complete Company Setup' : 'Register New Company'}
        description="Creates company record, Company Admin user, default program, and SDK/S2S keys."
        size="lg"
      >
        {createdResult ? (
          <div className="space-y-4 text-xs">
            <div className="space-y-3 rounded-xl border border-[#3a4241] bg-[#142423] p-4 text-white">
              <div className="flex items-center justify-between gap-2 border-b border-[#3a4241] pb-2.5">
                <p className="text-sm font-semibold text-white">
                  Company Created: {createdResult.company.name}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    copyValue( 'All credentials',
                      [ `Company: ${createdResult.company.name}`, `Admin Email: ${createdResult.companyAdmin.email}`, `Publishable Key: ${createdResult.apiKey.publishableKey}`, `Secret Key: ${createdResult.rawSecretKey}`,
                        createdResult.devInviteUrl ? `Invite URL: ${window.location.origin}${createdResult.devInviteUrl}` : '',
                      ]
                        .filter(Boolean)
                        .join('\n')
                    ) }
                >
                  {copiedField === 'All credentials' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy All
                </Button>
              </div>

              {[
                { label: 'Admin Email', value: createdResult.companyAdmin.email, mono: false },
                { label: 'Admin Status', value: createdResult.companyAdmin.status === 'pending_verification' ? 'Email verification required' : createdResult.companyAdmin.status === 'pending_invite' ? 'Invitation acceptance required' : createdResult.companyAdmin.status, mono: false },
                { label: 'Publishable Key', value: createdResult.apiKey.publishableKey, mono: true },
                { label: 'Secret Key (save once)', value: createdResult.rawSecretKey, mono: true },
                ...(createdResult.devInviteUrl
                  ? [{ label: 'Invite URL', value: `${typeof window !== 'undefined' ? window.location.origin : ''}${createdResult.devInviteUrl}`, mono: true }]
                  : []),
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#3a4241] bg-[#273332] px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-white/55">{row.label}</p>
                    <p className={`${row.mono ? 'font-mono' : ''} text-xs text-white break-all`}>
                      {row.value}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyValue(row.label, row.value)}
                    aria-label={`Copy ${row.label}`}
                    className="shrink-0"
                  >
                    {copiedField === row.label ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Company Name" error={errors.name?.message} {...register('name')} />
              <Input label="Website" error={errors.website?.message} {...register('website')} />
              <Input label="Business Email" error={errors.businessEmail?.message} {...register('businessEmail')} />
              <Input label="Contact Person" error={errors.contactPerson?.message} {...register('contactPerson')} />
              <Input label="Mobile Number" error={errors.mobile?.message} {...register('mobile')} />
              <Select
                label="Business Category"
                error={errors.category?.message}
                {...register('category')}
              >
                {COMPANY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Input label="Referral cookie duration (days)" type="number" min="1" max="365" error={errors.attributionWindowDays?.message} {...register('attributionWindowDays')} />
              <p className="mt-1.5 text-xs leading-5 text-slate-500">The referral code is stored for up to this many days. Checkout must read the saved code and validate it before applying a discount.</p>
            </div>

            <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <input
                type="checkbox"
                className="mt-0.5"
                {...register('isPublic')}
              />
              <span>
                <span className="block font-medium text-slate-900">Show company publicly</span>
                <span className="mt-0.5 block text-slate-500">
                  Allow influencers and affiliate partners to discover this company and send promotion requests.
                  Keep this unchecked to make the company visible only to Super Admin.
                </span>
              </span>
            </label>

            <div className="border-t border-slate-200 pt-3  space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Company Admin Credentials
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Admin Name" error={errors.adminName?.message} {...register('adminName')} />
                <Input label="Admin Email" error={errors.adminEmail?.message} {...register('adminEmail')} />
              </div>
              <p className="text-xs text-slate-600">The admin receives one email with a setup link and verification code, and sets their own password.</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Create Company
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
