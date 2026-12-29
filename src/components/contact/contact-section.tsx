'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Check,
  Copy,
  Linkedin,
  Github,
  Instagram,
  Share2,
  Trash2,
  Clock,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { XLogoIcon, ThreadsLogoIcon } from '@/components/ui/social-icons';
import { EASE_OUT_EXPO, TIMINGS } from '@/lib/animations';
import {
  copyTextSafe,
  shareContent,
  sanitizeText,
  supportsPopoverApi,
} from '@/lib/web-platform';
import { useToast } from '@/components/providers/toast-provider';

import { INQUIRY_TYPES, EMAIL_PATTERN, formatInquiry } from '@/lib/inquiries';

const DRAFT_STORAGE_KEY = 'aryan-portfolio-contact-draft';

interface FieldTouched {
  name: boolean;
  email: boolean;
  message: boolean;
}

export function ContactSection() {
  const [message,setMessage] = useState(false);
  const { showToast } = useToast();

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState(INQUIRY_TYPES[0]);
  const [sending, setSending] = useState(false);
  const [notice,setNotice]=useState<{text:string;link?:string} | null>(null);
  const lastAttempt=useRef({payload:'',id:''});
  const [draftRestored, setDraftRestored] = useState(false);
  const [availabilityFallbackOpen, setAvailabilityFallbackOpen] = useState(false);
  const [touched, setTouched] = useState<FieldTouched>({
    name: false,
    email: false,
    message: false,
  });

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });

  const availabilityPopoverRef = useRef<HTMLDivElement | null>(null);
  const isHydratedRef = useRef(false);

  // Restore saved contact draft from localStorage on mount
  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as Partial<{
          name: string;
          email: string;
          message: string;
          inquiry: string;
        }>;
        const name = sanitizeText(parsed.name || '', 120);
        const email = sanitizeText(parsed.email || '', 160);
        const message = sanitizeText(parsed.message || '', 2000);
        if (name || email || message) {
          setFormState({ name, email, message });
          setDraftRestored(true);
        }
        if (parsed.inquiry && INQUIRY_TYPES.includes(parsed.inquiry)) {
          setSelectedInquiry(parsed.inquiry);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  // Persist contact draft automatically as user types
  useEffect(() => {
    if (!isHydratedRef.current) return;
    try {
      if (!formState.name && !formState.email && !formState.message) {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        return;
      }
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          name: sanitizeText(formState.name, 120),
          email: sanitizeText(formState.email, 160),
          message: sanitizeText(formState.message, 2000),
          inquiry: selectedInquiry,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [formState, selectedInquiry]);

  // Real-time field validation
  const fieldErrors = useMemo(() => {
    const cleanName = formState.name.trim();
    const cleanEmail = formState.email.trim();
    const cleanMessage = formState.message.trim();

    return {
      name:
        cleanName.length === 0
          ? 'Please enter your name.'
          : cleanName.length < 2
          ? 'Name must be at least 2 characters.'
          : '',
      email:
        cleanEmail.length === 0
          ? 'Please enter your email address.'
          : !EMAIL_PATTERN.test(cleanEmail)
          ? 'Enter a valid email address (e.g. name@domain.com).'
          : '',
      message:
        cleanMessage.length === 0
          ? 'Please write a brief message.'
          : cleanMessage.length < 15
          ? `Add at least ${15 - cleanMessage.length} more characters for context.`
          : '',
    };
  }, [formState]);

  const isFormValid = !fieldErrors.name && !fieldErrors.email && !fieldErrors.message;

  const handleCopy = async (text: string, field: string, label: string) => {
    const ok = await copyTextSafe(text);
    if (ok) {
      setCopiedField(field);
      showToast(`${label} copied to clipboard.`, 'success');
      window.setTimeout(() => setCopiedField(null), 2000);
    } else {
      showToast(`Unable to copy ${label.toLowerCase()}.`, 'warning');
    }
  };

  const handleSharePortfolio = async () => {
    const result = await shareContent({
      title: `${PORTFOLIO_DATA.personal.name} — Software Developer`,
      text: PORTFOLIO_DATA.personal.headline,
      url: window.location.origin,
    });
    if (result === 'shared') {
      showToast('Portfolio shared successfully.', 'success');
    } else if (result === 'copied') {
      showToast('Portfolio link copied to clipboard.', 'success');
    }
  };

  const handleClearDraft = () => {
    setFormState({ name: '', email: '', message: '' });
    setTouched({ name: false, email: false, message: false });
    setDraftRestored(false);
    setNotice(null);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Saved contact draft cleared.', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });

    if (!isFormValid || sending) {
      showToast('Please resolve highlighted fields before continuing.', 'warning');
      return;
    }

    const fields={name:formState.name.trim(),email:formState.email.trim(),message:formState.message.trim(),inquiry:selectedInquiry};
    const payload=JSON.stringify(fields);
    if(lastAttempt.current.payload!==payload){
      lastAttempt.current={payload,id:crypto.randomUUID()};
    }
    const entry={...fields,id:lastAttempt.current.id};
    const {subject,text}=formatInquiry(entry);
    const link='mailto:'+PORTFOLIO_DATA.personal.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
    setSending(true);
    setNotice(null);
    try {
      const response=await fetch('/api/contact',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry),
        signal:AbortSignal.timeout(15000)
      });
      const result=await response.json();
      if(response.ok && result.ok && result.reference){
        lastAttempt.current={payload:'',id:''};
        setFormState({name:'',email:'',message:''});
        setTouched({name:false,email:false,message:false});
        setDraftRestored(false);
        setNotice({text:selectedInquiry+' accepted for delivery. Reference '+result.reference+'.'});
      } else if(result.mode==='draft'){
        setNotice({text:'Open your email app and press Send to finish sending to '+PORTFOLIO_DATA.personal.email+'.',link});
      } else if(response.status===429){
        setNotice({text:'Please retry in a minute or send from your email app.',link});
      } else {
        throw new Error('Unconfirmed submission');
      }
    } catch {
      setNotice({text:'We couldn’t confirm sending. Your draft is saved. Retry or use your email app.',link});
    } finally {
      setSending(false);
    }
  };

  const toggleAvailabilityPopover = () => {
    if (!supportsPopoverApi()) {
      setAvailabilityFallbackOpen((prev) => !prev);
    }
  };

  return (
    <section id="contact" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24 pb-32 md:pb-24">
      <header className="sheet-intro">
        <h2>Contact Aryan</h2>
        <p>I’m open to internships and collaborative projects. Choose a way to reach me or start a message here.</p>
        <div className="flex flex-wrap gap-5 text-sm text-brand">
          <a href={PORTFOLIO_DATA.personal.socials.github}>GitHub ↗</a>
          <a href={PORTFOLIO_DATA.personal.socials.linkedin}>LinkedIn ↗</a>
        </div>
      </header>
      <div className="sheet-tabs">
        <button type="button" aria-pressed={!message} onClick={()=>setMessage(false)}>Contact details</button>
        <button type="button" aria-pressed={message} onClick={()=>setMessage(true)}>Write a message</button>
      </div>
      <div className="sheet-content">
        <div hidden={message} className="space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: TIMINGS.section, ease: EASE_OUT_EXPO, delay: 0 * TIMINGS.stagger }}
            className="rounded-3xl border border-hairline bg-surface p-5 shadow-surface-sm flex items-center justify-between transition-colors hover:border-brand/40">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl border border-brand/25 bg-brand/10 text-brand">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-ink-secondary">Direct Email</p>
                <a
                  href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                  className="text-xs sm:text-sm font-semibold text-ink hover:text-brand transition-colors"
                >
                  {PORTFOLIO_DATA.personal.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(PORTFOLIO_DATA.personal.email, 'email', 'Email')}
              aria-label="Copy email address"
              className="p-2.5 rounded-xl border border-hairline bg-surface-alt text-ink-secondary hover:text-ink"
            >
              {copiedField === 'email' ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: TIMINGS.section, ease: EASE_OUT_EXPO, delay: 1 * TIMINGS.stagger }}
            className="rounded-3xl border border-hairline bg-surface p-5 shadow-surface-sm flex items-center justify-between transition-colors hover:border-brand/40">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl border border-success/25 bg-success/10 text-success">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-ink-secondary">Call / WhatsApp</p>
                <a
                  href={`tel:${PORTFOLIO_DATA.personal.phone.replace(/\s+/g, '')}`}
                  className="text-xs sm:text-sm font-semibold text-ink hover:text-success transition-colors"
                >
                  {PORTFOLIO_DATA.personal.phone}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(PORTFOLIO_DATA.personal.phone, 'phone', 'Phone number')}
              aria-label="Copy phone number"
              className="p-2.5 rounded-xl border border-hairline bg-surface-alt text-ink-secondary hover:text-ink"
            >
              {copiedField === 'phone' ? (
                <Check className="w-4 h-4 text-success" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: TIMINGS.section, ease: EASE_OUT_EXPO, delay: 2 * TIMINGS.stagger }}
            className="rounded-3xl border border-hairline bg-surface p-5 shadow-surface-sm flex items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl border border-hairline bg-surface-alt text-brand">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] text-ink-secondary">Location &amp; Timezone</p>
                <p className="text-xs sm:text-sm font-semibold text-ink">
                  {PORTFOLIO_DATA.personal.location}
                </p>
                <p className="font-mono text-[10px] text-ink-secondary">
                  {PORTFOLIO_DATA.personal.timezone}
                </p>
              </div>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={toggleAvailabilityPopover}
                popoverTarget="availability-hint-popover"
                {...({
                  commandfor: 'availability-hint-popover',
                  command: 'toggle-popover',
                } as Record<string, string>)}
                aria-label="Response window details"
                className="rounded-xl border border-hairline bg-surface-alt p-2 text-ink-secondary hover:border-brand/50 hover:text-ink"
              >
                <Clock className="h-4 w-4 text-brand" />
              </button>

              <div
                id="availability-hint-popover"
                ref={availabilityPopoverRef}
                popover="hint"
                className={`native-popover rounded-2xl border border-hairline bg-surface p-4 text-xs text-ink shadow-surface-md max-w-xs ${
                  availabilityFallbackOpen
                    ? 'block absolute right-0 top-11 z-40'
                    : 'm-auto'
                }`}
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand mb-1">
                  Response Window (IST)
                </p>
                <p className="text-ink-secondary leading-relaxed">
                  Your draft stays in this browser until you submit the form or clear it.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: TIMINGS.section, ease: EASE_OUT_EXPO, delay: 3 * TIMINGS.stagger }}
            className="rounded-3xl border border-hairline bg-surface p-5 shadow-surface-sm">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary mb-3">
              Verified Profiles
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <a
                href={PORTFOLIO_DATA.personal.socials.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface-alt py-2.5 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                <Github className="w-4 h-4 text-brand" />
                <span>GitHub</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface-alt py-2.5 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                <Linkedin className="w-4 h-4 text-brand" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface-alt py-2.5 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                <Instagram className="w-4 h-4 text-brand" />
                <span>Instagram</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.x}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface-alt py-2.5 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                <XLogoIcon className="w-3.5 h-3.5 text-brand" />
                <span>X</span>
              </a>
              <a
                href={PORTFOLIO_DATA.personal.socials.threads}
                target="_blank"
                rel="noreferrer"
                className="col-span-2 sm:col-span-2 flex items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface-alt py-2.5 text-xs font-medium text-ink transition-colors hover:border-brand/50"
              >
                <ThreadsLogoIcon className="w-4 h-4 text-brand" />
                <span>Threads</span>
              </a>
            </div>
          </motion.div>
        </div>

        <div hidden={!message} className="sheet-form">
          <div className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8 shadow-surface-sm">
            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
                  Select Inquiry Type
                </label>
                {(draftRestored || formState.name || formState.email || formState.message) && (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-success">
                      ● Draft saved locally
                    </span>
                    <button
                      type="button"
                      disabled={sending} onClick={handleClearDraft}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted hover:text-danger transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {INQUIRY_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    disabled={sending} aria-pressed={selectedInquiry===type} onClick={() => setSelectedInquiry(type)}
                    className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-all ${
                      selectedInquiry === type
                        ? 'bg-brand text-brand-fg font-semibold shadow-brand-glow'
                        : 'border border-hairline bg-surface-alt text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] text-ink-secondary mb-1.5"
                  >
                    YOUR NAME
                  </label>
                  <input
                    id="contact-name" disabled={sending} maxLength={120}
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => {
                      setFormState({ ...formState, name: e.target.value });
                      if (!touched.name) setTouched((prev) => ({ ...prev, name: true }));
                    }}
                    onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                    aria-invalid={Boolean(touched.name && fieldErrors.name)}
                    aria-describedby="contact-name-error"
                    placeholder="Alex Morgan"
                    className="w-full rounded-2xl border border-hairline bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-muted transition-[border-color,box-shadow] duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
                  />
                  {touched.name && fieldErrors.name && (
                    <motion.p initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }}
                      id="contact-name-error"
                      aria-live="polite"
                      className="mt-1 font-mono text-[11px] text-danger"
                    >
                      {fieldErrors.name}
                    </motion.p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] text-ink-secondary mb-1.5"
                  >
                    YOUR EMAIL ADDRESS
                  </label>
                  <input
                    id="contact-email" disabled={sending} maxLength={160}
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => {
                      setFormState({ ...formState, email: e.target.value });
                      if (!touched.email) setTouched((prev) => ({ ...prev, email: true }));
                    }}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    aria-invalid={Boolean(touched.email && fieldErrors.email)}
                    aria-describedby="contact-email-error"
                    placeholder="alex@company.com"
                    className="w-full rounded-2xl border border-hairline bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-muted transition-[border-color,box-shadow] duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
                  />
                  {touched.email && fieldErrors.email && (
                    <motion.p initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }}
                      id="contact-email-error"
                      aria-live="polite"
                      className="mt-1 font-mono text-[11px] text-danger"
                    >
                      {fieldErrors.email}
                    </motion.p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] text-ink-secondary"
                  >
                    MESSAGE
                  </label>
                  <span className="font-mono text-[10px] text-ink-muted">
                    {formState.message.trim().length} chars
                  </span>
                </div>
                <textarea
                  id="contact-message" disabled={sending} maxLength={2000}
                  required
                  rows={4}
                  value={formState.message}
                  onChange={(e) => {
                    setFormState({ ...formState, message: e.target.value });
                    if (!touched.message) setTouched((prev) => ({ ...prev, message: true }));
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, message: true }))}
                  aria-invalid={Boolean(touched.message && fieldErrors.message)}
                  aria-describedby="contact-message-error"
                  placeholder="Share details about your internship role, project, or collaboration..."
                  className="w-full rounded-2xl border border-hairline bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-muted transition-[border-color,box-shadow] duration-200 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none resize-none"
                />
                {touched.message && fieldErrors.message && (
                  <motion.p initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }}
                    id="contact-message-error"
                    aria-live="polite"
                    className="mt-1 font-mono text-[11px] text-danger"
                  >
                    {fieldErrors.message}
                  </motion.p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-fg shadow-brand-glow transition-all hover:bg-brand-hover disabled:opacity-60 active:scale-[0.98]"
                >
                  {sending ? (
                    <span>Sending…</span>
                  ) : (
                    <>
                      <span>Send inquiry</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>


              </div>
            </form>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {notice && <motion.div role="status" className="inquiry-notice"
          initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
          <p>{notice.text}</p>
          <div className="mt-3 flex justify-between gap-2">
            {notice.link && <a href={notice.link} className="underline">Open preferred email</a>}
            <button type="button" onClick={()=>setNotice(null)}>Dismiss</button>
          </div>
        </motion.div>}
      </AnimatePresence>
      <div className="sheet-actions">
        <button type="button" onClick={handleSharePortfolio}><Share2 size={16}/> Share</button>
        <button type="button" onClick={()=>handleCopy(PORTFOLIO_DATA.personal.email,'email','Email')}>Copy email</button>
        <button type="button" onClick={()=>setMessage(!message)}>{message?'Details':'Message'}</button>
      </div>
    </section>
  );
}
