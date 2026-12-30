'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/utils/format';
import { Button } from '@/components/ui';

export default function SupportInboxPage() {
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const client = useQueryClient();
  const list = useQuery({ queryKey: ['support', 'conversations'], queryFn: () => apiRequest('/api/admin/support-chat') });
  const detail = useQuery({ queryKey: ['support', 'conversation', selected], queryFn: () => apiRequest(`/api/admin/support-chat/${selected}`), enabled: Boolean(selected) });
  const refreshing = list.isFetching || (Boolean(selected) && detail.isFetching);

  function handleRefresh() {
    list.refetch();
    if (selected) detail.refetch();
  }

  async function submit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selected || sending) return;
    setSending(true); setError('');
    try {
      const result = await apiRequest(`/api/admin/support-chat/${selected}`, { method: 'POST', body: { text } });
      if (result.emailNotice === 'unavailable') setError('Reply saved, but the email notification could not be sent.');
      setDraft('');
      await Promise.all([client.invalidateQueries({ queryKey: ['support', 'conversation', selected] }), client.invalidateQueries({ queryKey: ['support', 'conversations'] })]);
    } catch (err) { setError(err.message); } finally { setSending(false); }
  }

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold tracking-tight">Support Inbox</h1><p className="mt-1 text-sm text-slate-500">Read and reply to messages from website visitors.</p></div>
      <Button type="button" variant="secondary" size="sm" onClick={handleRefresh} disabled={refreshing}>
        <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
        Refresh
      </Button>
    </div>
    <div className="grid min-h-[520px] overflow-hidden rounded-xl border border-[#dce4d8] bg-white lg:grid-cols-[320px_1fr]">
      <aside aria-label="Conversations" className="max-h-[600px] overflow-y-auto border-b border-[#e3eae0] lg:border-b-0 lg:border-r">
        {list.isError && <p role="alert" className="p-4 text-sm text-red-700">Unable to load conversations.</p>}
        {list.isLoading && <p className="p-4 text-sm text-slate-500">Loading conversations…</p>}
        {!list.isLoading && !list.isError && !list.data?.items?.length && <p className="p-4 text-sm text-slate-500">No conversations yet.</p>}
        {(list.data?.items || []).map((item) => <button key={item._id} type="button" onClick={() => { setSelected(item._id); setError(''); }} aria-pressed={selected === item._id} className={`block w-full border-b border-[#edf1ea] p-4 text-left hover:bg-[#f4f8f1] ${selected === item._id ? 'bg-[#eef5e9]' : ''}`}><span className="block text-xs font-semibold text-[#3f5d3b]">Visitor · {item.status}</span><span className="mt-1 block truncate text-sm text-[#34483a]">{item.lastMessage}</span><span className="mt-1 block text-xs text-[#829085]">{formatDateTime(item.lastMessageAt)}</span></button>)}
      </aside>
      <div className="flex min-h-[450px] flex-col">{!selected ? <p className="m-auto p-6 text-sm text-slate-500">Select a conversation to reply.</p> : <>
        <div className="border-b border-[#e3eae0] px-5 py-4"><h2 className="font-semibold">Visitor conversation</h2><p className="text-xs text-slate-500">Replies are visible in the visitor’s browser session.</p></div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#f8faf7] p-5" aria-live="polite">{detail.isLoading && <p className="text-sm text-slate-500">Loading messages…</p>}{detail.isError && <p role="alert" className="text-sm text-red-700">Unable to load messages.</p>}{(detail.data?.conversation?.messages || []).map((message) => <div key={message._id} className={`w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm ${message.sender === 'admin' ? 'ml-auto bg-[#e5efdf]' : 'border border-[#e1eae0] bg-white'}`}><span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#6d826c]">{message.sender === 'admin' ? 'Support' : 'Visitor'}</span>{message.text}</div>)}</div>
        <form onSubmit={submit} className="space-y-2 border-t border-[#e3eae0] p-4">{error && <p role="alert" className="text-xs text-red-700">{error}</p>}<div className="flex gap-2"><label htmlFor="support-reply" className="sr-only">Reply to visitor</label><input id="support-reply" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} placeholder="Write a reply..." className="min-w-0 flex-1 rounded-lg border border-[#dce6d8] px-3 py-2 text-sm" /><Button type="submit" loading={sending} disabled={!draft.trim()}>Send reply</Button></div></form>
      </>}</div>
    </div>
  </div>;
}
