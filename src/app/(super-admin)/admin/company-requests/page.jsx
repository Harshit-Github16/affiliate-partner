'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, ExternalLink, Eye, Mail, Phone } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import DataTable from '@/components/tables/DataTable';
import { Button, EmptyState, Modal, Select, StatusBadge } from '@/components/ui';
import { formatDateTime } from '@/utils/format';

export default function AdminCompanyRequestsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('reviewing');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'company-registration-requests', page, search, status],
    queryFn: () =>
      apiRequest(
        `/api/admin/company-registration-requests?page=${page}&limit=20&search=${encodeURIComponent(search)}&status=${status}`
      ),
  });

  function openReview(item) {
    setSelected(item);
    setReviewStatus(item.status === 'new' ? 'reviewing' : item.status);
    setAdminNotes(item.adminNotes || '');
  }

  async function saveReview(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest(`/api/admin/company-registration-requests/${selected._id}`, {
        method: 'PATCH',
        body: { status: reviewStatus, adminNotes },
      });
      toast('Company request updated');
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'company-registration-requests'] });
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    {
      key: 'companyName',
      header: 'Company',
      render: (item) => (
        <div>
          <p className="font-semibold text-slate-900">{item.companyName}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{item.category}</p>
        </div>
      ),
    },
    {
      key: 'contactPerson',
      header: 'Contact',
      render: (item) => (
        <div>
          <p>{item.contactPerson}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{item.businessEmail}</p>
        </div>
      ),
    },
    { key: 'expectedPartners', header: 'Expected Partners', render: (item) => item.expectedPartners || '—' },
    { key: 'status', header: 'Status', render: (item) => <StatusBadge status={item.status} /> },
    { key: 'createdAt', header: 'Received', render: (item) => formatDateTime(item.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <button type="button" className="gp-icon-action" aria-label={`Review ${item.companyName}`} title="Review request" onClick={() => openReview(item)}><Eye className="h-4 w-4" /></button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-950">Company requests</h1>
        <p className="mt-1 text-xs text-slate-500">
          Review companies that want to launch a partner program on GrowPartner.
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items || []}
        loading={isLoading}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search company, contact, or category..."
        statusFilter={status}
        onStatusFilterChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        statusOptions={[
          { value: 'new', label: 'New' },
          { value: 'reviewing', label: 'Reviewing' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
        pagination={data?.pagination}
        onPageChange={setPage}
        emptyTitle="No company requests"
        emptyDescription="New registration requests will appear here."
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.companyName || 'Company request'}
        description="Review the submitted business details before onboarding."
        size="lg"
      >
        {selected ? (
          <form onSubmit={saveReview} className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Business</p>
                <p className="mt-2 font-semibold text-slate-900">{selected.companyName}</p>
                <p className="mt-1 text-xs text-slate-500">{selected.category}</p>
                <a
                  href={selected.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-white hover:underline"
                >
                  Visit website <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Contact</p>
                <p className="mt-2 font-semibold text-slate-900">{selected.contactPerson}</p>
                <a href={`mailto:${selected.businessEmail}`} className="mt-2 flex items-center gap-2 text-xs text-slate-600 hover:text-slate-950">
                  <Mail className="h-3.5 w-3.5" /> {selected.businessEmail}
                </a>
                <a href={`tel:${selected.mobile}`} className="mt-2 flex items-center gap-2 text-xs text-slate-600 hover:text-slate-950">
                  <Phone className="h-3.5 w-3.5" /> {selected.mobile}
                </a>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4 text-xs">
                <p className="font-medium text-slate-500">Expected partner network</p>
                <p className="mt-1 font-semibold text-slate-900">{selected.expectedPartners || 'Not specified'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-xs">
                <p className="font-medium text-slate-500">Submitted</p>
                <p className="mt-1 font-semibold text-slate-900">{formatDateTime(selected.createdAt)}</p>
              </div>
            </div>

            {selected.message && (
              <div>
                <p className="text-xs font-medium text-slate-700">Company message</p>
                <p className="mt-1.5 rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-600">
                  {selected.message}
                </p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Review status" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
                <option value="new">New</option>
                <option value="reviewing">Reviewing</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </Select>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700">Internal notes</label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add onboarding or review notes..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
              <Button type="submit" loading={saving}>Save review</Button>
            </div>
          </form>
        ) : (
          <EmptyState icon={Building2} title="Request not found" />
        )}
      </Modal>
    </div>
  );
}
