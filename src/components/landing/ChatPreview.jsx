'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle, X } from 'lucide-react';

export default function ChatPreview() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 400);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    if (!scrolled || open) { setShowTop(false); return; }
    if (interacting) return;
    const interval = window.setInterval(() => setShowTop((value) => !value), 4000);
    return () => window.clearInterval(interval);
  }, [scrolled, open, interacting]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-8 sm:right-8">
    {open && <section id="chat-preview" aria-label="Chat preview" className="gp-chat-preview w-[min(360px,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-[#dce6d8] bg-white text-[#16241f] shadow-[0_18px_60px_rgba(25,45,30,.18)]">
      <div className="flex items-center gap-3 bg-[#1c3025] px-5 py-4 text-white"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dceacb] text-xs font-bold text-[#1c3025]">GP</span><div><p className="text-sm font-semibold">GrowPartner</p><p className="mt-0.5 text-[11px] text-white/70">Chat preview</p></div></div>
      <div className="min-h-[230px] space-y-5 bg-[#f8faf7] p-5"><div className="w-fit max-w-[90%] rounded-xl rounded-tl-sm border border-[#e1eae0] bg-white px-4 py-3 text-sm leading-6 text-[#405346]">Hi! Welcome to GrowPartner.<br />How can we help you today?</div><div className="flex flex-wrap justify-end gap-2" aria-label="Example chat topics"><span className="rounded-full bg-[#e8f0e2] px-3 py-2 text-xs font-medium text-[#405d3a]">Book a demo</span><span className="rounded-full bg-[#e8f0e2] px-3 py-2 text-xs font-medium text-[#405d3a]">Partner support</span><span className="rounded-full bg-[#e8f0e2] px-3 py-2 text-xs font-medium text-[#405d3a]">Company setup</span></div></div>
      <p className="border-t border-[#e8eee5] px-5 py-3 text-xs leading-5 text-[#78877b]">Chat is a preview and is not connected to support yet.</p>
    </section>}
    <button type="button" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocus={() => setInteracting(true)} onBlur={() => setInteracting(false)} onClick={() => { if (showTop && !open) { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); setShowTop(false); } else setOpen((value) => !value); }} aria-label={open ? 'Close chat preview' : showTop ? 'Back to top' : 'Open chat preview'} aria-expanded={open} aria-controls="chat-preview" title={open ? 'Close chat' : showTop ? 'Back to top' : 'Open chat'} className="flex h-14 w-14 items-center justify-center rounded-full bg-[#496a3f] text-white shadow-[0_8px_24px_rgba(28,48,37,.25)] transition-colors hover:bg-[#36553a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#668c4b]">
      <span className={`transition-transform duration-300 motion-reduce:transition-none ${open || showTop ? 'rotate-90' : 'rotate-0'}`}>{open ? <X className="h-6 w-6" /> : showTop ? <ArrowUp className="h-6 w-6 -rotate-90" /> : <MessageCircle className="h-6 w-6" />}</span>
    </button>
  </div>;
}
