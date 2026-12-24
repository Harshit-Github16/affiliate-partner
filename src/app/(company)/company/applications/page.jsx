'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatDate } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Input, Modal, Select, StatusBadge } from '@/components/ui';

export default function CompanyApplicationsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [reviewApp, setReviewApp] = useState(null);
  const [action, setAction] = useState('approve');
  const [commissionType, setCommissionType] = useState('percentage');
  const [commissionValueInput, setCommissionValueInput] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['company', 'applications', page, status],
    queryFn: () => apiRequest(`/api/companies/applications?page=${page}&limit=15&status=${status}`), });

  async function onReviewSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload =
        action === 'approve'
          ? {
              action: 'approve',
              commissionType,
              commissionValue: Math.round(Number(commissionValueInput) * 100),
              promoCode: promoCode.toUpperCase(), }
          : {
              action: 'reject',
              rejectionReason, };
      await apiRequest(`/api/companies/applications/${reviewApp._id}/review`, {
        method: 'POST',
        body: payload, });
      toast(`Application ${action}d`);
      setReviewApp(null);
      queryClient.invalidateQueries({ queryKey: ['company', 'applications'] }); } catch (err) {
      toast(err.message, 'error'); } finally {
      setSubmitting(false); } }

  const columns = [
    {
      key: 'affiliate',
      header: 'Applicant',
      render: (a) => (
        <div>
          <p className="font-medium">{a.affiliateUserId?.name}</p>
          <p className="text-[11px] text-slate-400">{a.affiliateUserId?.email}</p>
        </div>
      ), },
    {
      key: 'category',
      header: 'Category',
      render: (a) => a.affiliateProfileId?.category || 'General', },
    {
      key: 'website',
      header: 'Website / Channels',
      render: (a) => a.affiliateProfileId?.website || a.promotionalChannels || '—', },
    { key: 'createdAt', header: 'Applied On', render: (a) => formatDate(a.createdAt) },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (a) =>
        a.status === 'pending' ? (
          <Button
            size="sm"
            onClick={() => {
              setReviewApp(a);
              setAction('approve');
              setCommissionValueInput('');
              setPromoCode('');
              setRejectionReason(''); }}
          >
            Review
          </Button>
        ) : (
          <span className="text-slate-400">Reviewed</span>
        ), },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Affiliate Applications</h1>
        <p className="text-xs text-slate-500">
          Review partner requests, assign commission terms, and generate unique promo codes.
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        statusFilter={status}
        onStatusFilterChange={(val) => {
          setStatus(val);
          setPage(1); }}
        statusOptions={[
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
      />

      <Modal
        open={Boolean(reviewApp)}
        onClose={() => setReviewApp(null)}
        title={`Review Application: ${reviewApp?.affiliateUserId?.name || ''}`}
      >
        <form onSubmit={onReviewSubmit} className="space-y-4">
          {reviewApp?.pitch && (
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 ">
              <p className="font-semibold mb-1">Applicant Pitch</p>
              <p>{reviewApp.pitch}</p>
            </div>
          )}

          <Select label="Decision" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="approve">Approve & Assign Promo Code</option>
            <option value="reject">Reject Application</option>
          </Select>

          {action === 'approve' ? (
            <>
              <Select
                label="Commission Type"
                value={commissionType}
                onChange={(e) => setCommissionType(e.target.value)}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount</option>
              </Select>
              <Input
                label={commissionType === 'percentage' ? 'Commission (%)' : 'Fixed Amount'}
                type="number"
                step="0.01"
                min="0"
                max={commissionType === 'percentage' ? '100' : undefined}
                required
                value={commissionValueInput}
                onChange={(e) => setCommissionValueInput(e.target.value)}
              />
              <Input
                label="Assign Promo Code"
                required
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="PARTNER20"
              />
            </>
          ) : (
            <Input
              label="Rejection Reason"
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain why the application was declined"
            />
          )}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReviewApp(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} variant={action === 'reject' ? 'danger' : 'primary'}>
              {action === 'approve' ? 'Approve & Activate' : 'Reject Application'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
