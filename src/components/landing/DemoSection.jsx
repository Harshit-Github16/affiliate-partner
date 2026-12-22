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
    <section id="book-demo" className="bg-[#f7f8f4] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div className="grid overflow-hidden rounded-lg border border-[#dbe5d6] bg-[#eaf2e5] lg:grid-cols-[1.15fr_.85fr]">
          <div data-reveal className="px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]"><CalendarDays className="h-4 w-4" /> Let's talk</p>
            <h2 className="mt-6 max-w-xl text-4xl font-semibold leading-[1.07] tracking-[-0.045em] sm:text-5xl">See how better partnerships begin.</h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#5e7061]">Whether you're a company or a partner, we'll walk you through GrowPartner and answer your questions.</p>
            <button type="button" onClick={() => setOpen(true)} className="gp-landing-cta mt-8">Request a demo <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="flex flex-col justify-center gap-6 border-t border-[#d4e1ce] bg-white/50 px-6 py-10 sm:px-12 lg:border-l lg:border-t-0 lg:px-14">
            <div className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white text-[#64845c]"><Video className="h-5 w-5" /></span><div><h3 className="font-semibold">A personal walkthrough</h3><p className="mt-1 text-sm leading-6 text-[#687b6c]">Explore the tools that matter to your goals.</p></div></div>
            <div className="h-px bg-[#dbe7d7]" />
            <div className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white text-[#64845c]"><MessageCircle className="h-5 w-5" /></span><div><h3 className="font-semibold">Bring your questions</h3><p className="mt-1 text-sm leading-6 text-[#687b6c]">Talk through setup, tracking and partnerships.</p></div></div>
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
