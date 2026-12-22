'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useToast } from '@/components/providers/AppProviders';
import { formatDateTime } from '@/utils/format';
import DataTable from '@/components/tables/DataTable';
import { Button, Modal, Select } from '@/components/ui';

export default function DemoRequestsPage() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('new');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'demo-requests', page], queryFn: () => apiRequest(`/api/admin/demo-requests?page=${page}&limit=20`) });

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/demo-requests', { method: 'PATCH', body: { id: selected._id, status } });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'demo-requests'] });
      setSelected(null);
      toast('Demo request updated');
    } catch (error) { toast(error.message, 'error'); }
    finally { setSaving(false); }
  }

  const columns = [
    { key: 'name', header: 'Name', render: (item) => item.name },
    { key: 'email', header: 'Email', render: (item) => item.email },
    { key: 'mobile', header: 'Mobile', render: (item) => item.mobile || '—' },
    { key: 'audience', header: 'Type', render: (item) => item.audience === 'company' ? 'Company' : 'Partner' },
    { key: 'companyName', header: 'Company', render: (item) => item.companyName || '—' },
    { key: 'status', header: 'Status', render: (item) => <span className="capitalize">{item.status}</span> },
    { key: 'createdAt', header: 'Received', render: (item) => formatDateTime(item.createdAt) },
    { key: 'action', header: 'Action', render: (item) => <Button size="sm" variant="secondary" onClick={() => { setSelected(item); setStatus(item.status); }}>Review</Button> },
  ];

  return <div className="space-y-6">
    <div><h1 className="text-xl font-semibold tracking-tight">Demo requests</h1><p className="mt-1 text-xs text-slate-500">Review requests and contact people to arrange a demo.</p></div>
    <DataTable columns={columns} rows={data?.items || []} loading={isLoading} pagination={data?.pagination} onPageChange={setPage} emptyTitle="No demo requests yet" emptyDescription="Requests from companies and partners will appear here." />
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Demo request" description="Contact the requester to arrange a suitable time.">
      {selected && <form onSubmit={save} className="space-y-4">
        <div className="space-y-2 text-sm text-[#405346]"><p><strong>Name:</strong> {selected.name}</p><p><strong>Email:</strong> <a className="underline" href={`mailto:${selected.email}`}>{selected.email}</a></p><p><strong>Mobile:</strong> {selected.mobile ? <a className="underline" href={`tel:${selected.mobile}`}>{selected.mobile}</a> : 'Not provided'}</p><p><strong>Type:</strong> {selected.audience === 'company' ? 'Company' : 'Partner'}</p>{selected.companyName && <p><strong>Company:</strong> {selected.companyName}</p>}<p><strong>Message:</strong> {selected.message || 'No message provided.'}</p></div>
        <Select label="Status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option></Select>
        <div className="flex justify-end gap-2 border-t border-[#e3eae0] pt-4"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Cancel</Button><Button type="submit" loading={saving}>Save</Button></div>
      </form>}
    </Modal>
  </div>;
}
