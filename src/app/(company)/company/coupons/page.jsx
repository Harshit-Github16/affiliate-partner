'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatCommission, formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Badge, Button, Input, Modal, Select, StatusBadge } from '@/components/ui';

export default function CompanyCouponsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValueInput: '15',
    usageLimit: '',
    expiresAt: '', });

  const { data, isLoading } = useQuery({
    queryKey: ['company', 'coupons', page],
    queryFn: () => apiRequest(`/api/companies/coupons?page=${page}&limit=20`), });

  async function onCreate(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/companies/coupons', {
        method: 'POST',
        body: {
          code: form.code.toUpperCase(),
          description: form.description,
          discountType: form.discountType,
          discountValue: Math.round(Number(form.discountValueInput) * 100),
          usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null, }, });
      toast('Customer discount coupon created');
      setOpen(false);
      setForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValueInput: '15',
        usageLimit: '',
        expiresAt: '', });
      queryClient.invalidateQueries({ queryKey: ['company', 'coupons'] }); } catch (err) {
      toast(err.message, 'error'); } }

  async function toggleActive(coupon) {
    try {
      await apiRequest(`/api/companies/coupons/${coupon._id}`, {
        method: 'PATCH',
        body: { isActive: !coupon.isActive }, });
      queryClient.invalidateQueries({ queryKey: ['company', 'coupons'] });
      toast('Coupon status updated'); } catch (err) {
      toast(err.message, 'error'); } }

  const columns = [
    { key: 'code', header: 'Coupon Code', render: (c) => <Badge tone="indigo">{c.code}</Badge> },
    { key: 'discount', header: 'Discount', render: (c) => formatCommission(c.discountType, c.discountValue) },
    { key: 'usage', header: 'Usage', render: (c) => `${c.usageCount} / ${c.usageLimit || '∞'}` },
    { key: 'expiresAt', header: 'Expires', render: (c) => formatDate(c.expiresAt) },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.isActive ? 'active' : 'inactive'} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <Button size="sm" variant="secondary" onClick={() => toggleActive(c)}>
          {c.isActive ? 'Disable' : 'Enable'}
        </Button>
      ), },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Customer Discount Coupons</h1>
          <p className="text-xs text-slate-500">
            Manage customer-facing checkout discount coupons separately from affiliate tracking codes.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Create Coupon
        </Button>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Create Discount Coupon">
        <form onSubmit={onCreate} className="space-y-3">
          <Input
            label="Coupon Code"
            required
            value={form.code}
            onChange={(e) => setForm((s) => ({ ...s, code: e.target.value.toUpperCase() }))}
            placeholder="SAVE15"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
            placeholder="15% off first year"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Discount Type"
              value={form.discountType}
              onChange={(e) => setForm((s) => ({ ...s, discountType: e.target.value }))}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Discount</option>
            </Select>
            <Input
              label={form.discountType === 'percentage' ? 'Discount (%)' : 'Fixed Discount'}
              type="number"
              step="0.01"
              required
              value={form.discountValueInput}
              onChange={(e) => setForm((s) => ({ ...s, discountValueInput: e.target.value }))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Usage Limit (optional)"
              type="number"
              value={form.usageLimit}
              onChange={(e) => setForm((s) => ({ ...s, usageLimit: e.target.value }))}
            />
            <Input
              label="Expiration Date (optional)"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm((s) => ({ ...s, expiresAt: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Coupon</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
