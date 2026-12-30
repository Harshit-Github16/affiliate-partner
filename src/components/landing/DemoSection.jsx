'use client';

import { useState } from 'react';
import { ArrowRight, CalendarDays, MessageCircle, Video } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { Button, Input, Modal, Select } from '@/components/ui';
import { useToast } from '@/components/providers/AppProviders';

export default function DemoSection() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', mobile: '', audience: 'company', companyName: '', message: '' });
  const { toast } = useToast();
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await apiRequest('/api/public/demo-requests', { method: 'POST', body: form });
      toast('Demo request received. Our team will contact you.');
      setForm({ name: '', email: '', mobile: '', audience: 'company', companyName: '', message: '' });
      setOpen(false);
    } catch (error) { toast(error.message, 'error'); }
    finally { setLoading(false); }
  }

  return <>
    <section id="book-demo" className="relative overflow-hidden bg-white py-20 text-[#16241f] sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span className="w-full whitespace-nowrap text-center text-[13vw] font-bold leading-none tracking-[-0.03em] text-[#1c3025]/[0.04]">
          PARTNERZEE
        </span>
      </div>
      <div className="gp-section-container relative z-10 mx-auto max-w-[1440px]">
        <div data-reveal className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]"><CalendarDays className="h-4 w-4" /> Let's talk</p>
          <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-[1.07] tracking-[-0.045em] sm:text-5xl lg:text-6xl">See how better partnerships begin.</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#5e7061]">Whether you're a company or a partner, we'll walk you through PartnerZee and answer your questions.</p>
          <button type="button" onClick={() => setOpen(true)} className="gp-landing-cta mt-8">Request a demo <ArrowRight className="h-4 w-4" /></button>
          <div className="mx-auto mt-14 grid max-w-2xl gap-6 border-t border-[#e1e9de] pt-8 text-left sm:grid-cols-2 sm:gap-12">
            <div className="flex gap-3"><Video className="mt-0.5 h-5 w-5 shrink-0 text-[#64845c]" /><div><h3 className="text-sm font-semibold">A personal walkthrough</h3><p className="mt-1 text-sm leading-6 text-[#687b6c]">Explore the tools that matter to your goals.</p></div></div>
            <div className="flex gap-3"><MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#64845c]" /><div><h3 className="text-sm font-semibold">Bring your questions</h3><p className="mt-1 text-sm leading-6 text-[#687b6c]">Talk through setup, tracking and partnerships.</p></div></div>
          </div>
        </div>
      </div>
    </section>
    <Modal open={open} onClose={() => setOpen(false)} title="Request a demo" description="Tell us a little about yourself and our team will contact you to arrange a demo.">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" value={form.name} onChange={update('name')} required minLength={2} maxLength={120} autoComplete="name" />
        <Input label="Email address" type="email" value={form.email} onChange={update('email')} required maxLength={254} autoComplete="email" />
        <Input label="Mobile number" type="tel" value={form.mobile} onChange={update('mobile')} required minLength={7} maxLength={24} autoComplete="tel" placeholder="+91 98765 43210" />
        <Select label="I am a" value={form.audience} onChange={update('audience')}><option value="company">Company</option><option value="partner">Affiliate, influencer or creator</option></Select>
        {form.audience === 'company' && <Input label="Company name (optional)" value={form.companyName} onChange={update('companyName')} maxLength={140} />}
        <div><label htmlFor="demo-message" className="mb-1.5 block text-xs font-medium text-[#405346]">What would you like to discuss? (optional)</label><textarea id="demo-message" rows={3} maxLength={2000} value={form.message} onChange={update('message')} className="w-full rounded-lg border border-[#d6e0d2] bg-[#fbfcfa] px-3.5 py-2.5 text-sm text-[#16241f] outline-none focus:border-[#668c4b]" /></div>
        <div className="flex justify-end gap-2 border-t border-[#e3eae0] pt-4"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" variant="primary" loading={loading}>Send request</Button></div>
      </form>
    </Modal>
  </>;
}
