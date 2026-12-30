'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle, RefreshCw, Send, X } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';

export default function ChatPreview() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [emailStep, setEmailStep] = useState('email');
  const [emailMessage, setEmailMessage] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [guide, setGuide] = useState(null);
  const quickGuides = [
    { label: 'Partner signup', answer: 'Register as a partner, verify your email and apply to a company. The company reviews each application.', href: '/docs#partners' },
    { label: 'Company setup', answer: 'Submit a company registration request and verify your email. A Super Admin reviews the request and completes workspace setup.', href: '/docs#companies' },
    { label: 'Commissions', answer: 'Open Earnings to review commission entries. An approved commission can still be waiting for payment.', href: '/docs#transactions' },
  ];

  const loadConversation = async () => {
    setRefreshing(true);
    try {
      const data = await apiRequest('/api/public/support-chat');
      setConversation(data.conversation);
      setError('');
    } catch {
      setError('Could not load messages. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    let active = true;
    apiRequest('/api/public/support-chat')
      .then((data) => { if (active) { setConversation(data.conversation); setError(''); } })
      .catch(() => { if (active) setError('Could not load messages. Please try again.'); });
    return () => { active = false; };
  }, [open]);

  async function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true); setError('');
    try {
      const data = await apiRequest('/api/public/support-chat', { method: 'POST', body: { text } });
      setConversation(data.conversation); setDraft('');
    } catch (err) { setError(err.message || 'Message could not be sent.'); }
    finally { setSending(false); }
  }

  async function handleEmail(event) {
    event.preventDefault();
    setEmailBusy(true); setEmailMessage('');
    try {
      const body = emailStep === 'email' ? { action: 'send', email } : { action: 'verify', code: emailCode };
      await apiRequest('/api/public/support-chat/email', { method: 'POST', body });
      if (emailStep === 'email') { setEmailStep('code'); setEmailMessage('Check your email for a six-digit code.'); }
      else { setConversation((current) => ({ ...current, emailVerified: true })); setEmailMessage('Email verified. You can receive reply notifications.'); setEmailCode(''); }
    } catch (err) { setEmailMessage(err.message || 'Please try again.'); }
    finally { setEmailBusy(false); }
  }

  async function removeEmail() {
    setEmailBusy(true); setEmailMessage('');
    try {
      await apiRequest('/api/public/support-chat/email', { method: 'POST', body: { action: 'remove' } });
      setConversation((current) => ({ ...current, emailVerified: false })); setEmailStep('email'); setEmail(''); setEmailMessage('Email notifications disabled.');
    } catch (err) { setEmailMessage(err.message || 'Please try again.'); }
    finally { setEmailBusy(false); }
  }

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
    {open && <section id="chat-preview" aria-label="Support chat" className="gp-chat-preview w-[min(360px,calc(100vw-2.5rem))] overflow-hidden rounded-xl border border-[#dce6d8] bg-white text-[#16241f] shadow-[0_18px_60px_rgba(25,45,30,.18)]">
      <div className="flex items-center justify-between gap-3 bg-[#1c3025] px-5 py-4 text-white"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dceacb] text-xs font-bold text-[#1c3025]">PZ</span><div><p className="text-sm font-semibold">PartnerZee Support</p><p className="mt-0.5 text-[11px] text-white/70">Messages are answered by our team</p></div></div>{conversation && <button type="button" onClick={loadConversation} disabled={refreshing} aria-label="Refresh messages" title="Refresh messages" className="rounded-lg p-1.5 text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /></button>}</div>
      <div className="h-[260px] space-y-3 overflow-y-auto bg-[#f8faf7] p-4" aria-live="polite" aria-relevant="additions text">
        <div className="w-fit max-w-[90%] rounded-xl rounded-tl-sm border border-[#e1eae0] bg-white px-4 py-3 text-sm leading-6 text-[#405346]">Hi! Welcome to PartnerZee. How can we help you today?</div>
        {!conversation && <div className="flex flex-wrap gap-2" aria-label="Quick help topics">{quickGuides.map((item) => <button type="button" key={item.label} onClick={() => setGuide(item)} className="rounded-full bg-[#e8f0e2] px-3 py-2 text-xs font-medium text-[#405d3a]">{item.label}</button>)}</div>}
        {guide && !conversation && <div className="rounded-xl border border-[#e1eae0] bg-white px-4 py-3 text-xs leading-5 text-[#405346]"><p className="mb-1 font-semibold">Quick guide · {guide.label}</p><p>{guide.answer}</p><a href={guide.href} className="mt-2 inline-block font-semibold text-[#496a3f] underline">Read the guide</a><p className="mt-2">Need more help? Send our team a message below.</p></div>}
        {(conversation?.messages || []).map((message) => <div key={message.id} className={`max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm leading-5 ${message.sender === 'visitor' ? 'ml-auto bg-[#e8f0e2] text-[#304b32]' : 'border border-[#e1eae0] bg-white text-[#405346]'}`}>{message.text}</div>)}
      </div>
      {error && <p role="alert" className="px-4 pt-2 text-xs text-red-700">{error}</p>}
      <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-[#e8eee5] p-3"><label htmlFor="support-message" className="sr-only">Your message</label><input id="support-message" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="Write a message..." className="min-w-0 flex-1 rounded-lg border border-[#dce6d8] bg-white px-3 py-2 text-sm text-[#16241f] outline-none focus:ring-2 focus:ring-[#98b98c]" /><button type="submit" aria-label="Send message" disabled={sending || !draft.trim()} className="rounded-lg bg-[#496a3f] p-2.5 text-white disabled:opacity-50"><Send className="h-4 w-4" /></button></form>
      <div className="px-4 pb-3 text-[11px] leading-4 text-[#78877b]">
        <p>Replies appear in this browser. Please don’t share passwords or payment details.</p>
        {conversation && <button type="button" onClick={() => setEmailOpen((value) => !value)} aria-expanded={emailOpen} className="mt-2 font-semibold text-[#496a3f] underline">{conversation.emailVerified ? 'Email notifications enabled' : 'Get notified by email'}</button>}
        {emailOpen && conversation && <div className="mt-2 rounded-lg border border-[#e1eae0] p-3">
          <p className="mb-2">Verify your email to receive a notice when support replies. The message stays in this browser.</p>
          {conversation.emailVerified ? <button type="button" disabled={emailBusy} onClick={removeEmail} className="font-semibold text-[#496a3f] underline">Turn off email notifications</button> : <form onSubmit={handleEmail} className="flex gap-2">
            {emailStep === 'email' ? <><label htmlFor="support-email" className="sr-only">Email for reply notifications</label><input id="support-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email" className="min-w-0 flex-1 rounded border border-[#dce6d8] px-2 py-1.5 text-xs text-[#16241f]" /></> : <><label htmlFor="support-email-code" className="sr-only">Email verification code</label><input id="support-email-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={emailCode} onChange={(event) => setEmailCode(event.target.value)} placeholder="6-digit code" className="min-w-0 flex-1 rounded border border-[#dce6d8] px-2 py-1.5 text-xs text-[#16241f]" /></>}
            <button type="submit" disabled={emailBusy} className="rounded bg-[#496a3f] px-3 py-1.5 font-semibold text-white disabled:opacity-50">{emailStep === 'email' ? 'Send code' : 'Verify'}</button>
          </form>}
          {!conversation.emailVerified && emailStep === 'code' && <button type="button" onClick={() => { setEmailStep('email'); setEmailMessage(''); }} className="mt-2 font-semibold text-[#496a3f] underline">Change email or request a new code</button>}
          {emailMessage && <p role="status" className="mt-2 text-[#405346]">{emailMessage}</p>}
        </div>}
      </div>
    </section>}
    <button type="button" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocus={() => setInteracting(true)} onBlur={() => setInteracting(false)} onClick={() => { if (showTop && !open) { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); setShowTop(false); } else setOpen((value) => !value); }} aria-label={open ? 'Close support chat' : showTop ? 'Back to top' : 'Open support chat'} aria-expanded={open} aria-controls="chat-preview" title={open ? 'Close chat' : showTop ? 'Back to top' : 'Open chat'} className="flex h-14 w-14 items-center justify-center rounded-full bg-[#496a3f] text-white shadow-[0_8px_24px_rgba(28,48,37,.25)] transition-colors hover:bg-[#36553a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#668c4b]">
      <span className={`transition-transform duration-300 motion-reduce:transition-none ${open || showTop ? 'rotate-90' : 'rotate-0'}`}>{open ? <X className="h-6 w-6" /> : showTop ? <ArrowUp className="h-6 w-6 -rotate-90" /> : <MessageCircle className="h-6 w-6" />}</span>
    </button>
  </div>;
}
