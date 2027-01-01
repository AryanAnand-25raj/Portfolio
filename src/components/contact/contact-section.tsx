'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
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
  ArrowUpRight,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { XLogoIcon, ThreadsLogoIcon } from '@/components/ui/social-icons';
import { TopicPicker } from './topic-picker';
import { LetterArt } from './letter-art';
import './contact.css';
import {
  copyTextSafe,
  shareContent,
  sanitizeText,
} from '@/lib/web-platform';
import { useToast } from '@/components/providers/toast-provider';

import { INQUIRY_TYPES, EMAIL_PATTERN, formatInquiry } from '@/lib/inquiries';

// randomUUID is only available in secure contexts. Support local phone previews too.
function inquiryId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes=crypto.getRandomValues(new Uint8Array(16));
  bytes[6]=(bytes[6]&15)|64;
  bytes[8]=(bytes[8]&63)|128;
  const hex=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

const DRAFT_STORAGE_KEY = 'aryan-portfolio-contact-draft';

interface FieldTouched {
  name: boolean;
  email: boolean;
  message: boolean;
}

export function ContactSection() {
  const reduced = useReducedMotion();
  const { showToast } = useToast();

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedInquiry, setSelectedInquiry] = useState('General Inquiry');
  const [sending, setSending] = useState(false);
  const [notice,setNotice]=useState<{text:string;link?:string} | null>(null);
  const lastAttempt=useRef({payload:'',id:''});
  const [draftRestored, setDraftRestored] = useState(false);
  const [receipt,setReceipt]=useState('');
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

  const [hydrated,setHydrated]=useState(false);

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
          attempt: {payload:string;id:string};
        }>;
        if(parsed.attempt && typeof parsed.attempt.id==='string' && typeof parsed.attempt.payload==='string') lastAttempt.current=parsed.attempt;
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
      setHydrated(true);
    }
  }, []);

  // Persist contact draft automatically as user types
  useEffect(() => {
    if (!hydrated) return;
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
          attempt:lastAttempt.current,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [formState, selectedInquiry, hydrated]);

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
    lastAttempt.current={id:'',payload:''};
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
      lastAttempt.current={payload,id:inquiryId()};
    }
    const entry={...fields,id:lastAttempt.current.id};
    try {localStorage.setItem(DRAFT_STORAGE_KEY,JSON.stringify({...fields,attempt:lastAttempt.current}));} catch { /* optional draft */ }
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
        setReceipt(result.reference);
      } else if(result.mode==='saved'){
        setNotice({text:'Inquiry '+result.reference+' was saved, but email delivery is unconfirmed. Retry here or email me directly.',link});
      } else if(result.mode==='sending'){
        setNotice({text:'This message is still being sent. Check again in a minute.'});
      } else if(result.mode==='draft'){
        setNotice({text:'Open your email app and press Send to finish sending to '+PORTFOLIO_DATA.personal.email+'.',link});
      } else if(response.status===429){
        setNotice({text:'Please retry in a minute or send from your email app.',link});
      } else {
        throw new Error('Unconfirmed submission');
      }
    } catch {
      setNotice({text:'We couldn’t confirm sending. Your text is still here. Retry or use your email app.',link});
    } finally {
      setSending(false);
    }
  };

  const {email,phone,location,socials}=PORTFOLIO_DATA.personal;
  const profiles=[
    ['GitHub',socials.github,Github],['LinkedIn',socials.linkedin,Linkedin],
    ['Instagram',socials.instagram,Instagram],['Threads',socials.threads,ThreadsLogoIcon],
    ['X',socials.x,XLogoIcon],
  ] as const;
  const rise=reduced ? false as const : {opacity:0,y:12};
  return <section id="contact" aria-label="Contact Aryan">
    <header className="letter-head">

      <p className="letter-eyebrow"><i/>Available for work</p>
      <motion.h2 initial={rise} animate={{opacity:1,y:0}} transition={{duration:.48}}>Let’s <em>talk.</em></motion.h2>
      <p>I’m open to internships and projects in backend development, cloud and DevOps.</p>
      <LetterArt topic={receipt || selectedInquiry}/>
      <address>
        <div><Mail/><a href={'mailto:'+email}>{email}</a>
          <button type="button" aria-label="Copy email" onClick={()=>handleCopy(email,'email','Email')}>{copiedField==='email'?<Check/>:<Copy/>}</button>
        </div>
        <div><Phone/><a href={'tel:'+phone.replaceAll(' ','')}>{phone}</a>
          <button type="button" aria-label="Copy phone" onClick={()=>handleCopy(phone,'phone','Phone')}>{copiedField==='phone'?<Check/>:<Copy/>}</button>
        </div>
        <div><MapPin/>{location}</div>
      </address>
      <div className="letter-social">
        {profiles.map(([title,url,Icon])=><a key={title} aria-label={title} href={url} target="_blank" rel="noreferrer"><Icon/></a>)}
        <button aria-label="Share portfolio" onClick={handleSharePortfolio}><Share2/></button>
      </div>
    </header>
    <AnimatePresence mode="wait" initial={false}>
    {receipt?<motion.div key="sent" className="letter-receipt" role="status" initial={rise} animate={{opacity:1,y:0}}>
      <Check size={38}/><h3>Thank you.</h3><p>Your message is on its way to {email}.</p><code>{receipt}</code>
      <button type="button" onClick={()=>setReceipt('')}>Write another message <ArrowUpRight/></button>
    </motion.div>:<motion.form key="form" onSubmit={handleSubmit} aria-busy={sending} noValidate
      initial={rise} animate={{opacity:1,y:0}} exit={reduced?{}:{opacity:0,y:-10}} transition={{duration:.24}}
      onChange={()=>setNotice(null)}>
      <h3>Send an <em>inquiry</em></h3>
      <TopicPicker value={selectedInquiry} disabled={sending} onChange={topic=>{setNotice(null);setSelectedInquiry(topic);}}/>
      {(['name','email','message'] as const).map(field=>{
        const error=touched[field]&&fieldErrors[field];
        const props={name:field,value:formState[field],required:true,disabled:sending,
          'aria-invalid':!!error,'aria-describedby':error?'error-'+field:undefined,
          onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>setFormState({...formState,[field]:e.target.value}),
          onBlur:()=>setTouched(prev=>({...prev,[field]:true}))};
        return <label key={field}>{field==='name'?'Your name':field==='email'?'Your email':'Message'}
          {field==='message'?<textarea {...props} rows={4} maxLength={2000} placeholder="What would you like to work on?"/>:
            <input {...props} autoComplete={field} type={field==='email'?'email':'text'} maxLength={field==='name'?120:160}
              placeholder={field==='name'?'Full name':'you@example.com'}/>}
          {error&&<small role="alert" id={'error-'+field}>{error}</small>}
        </label>;
      })}
      <div className="letter-actions">
        <div>{(draftRestored||Object.values(formState).some(Boolean))&&
          <button type="button" disabled={sending} onClick={handleClearDraft}><Trash2 size={15}/> Clear draft</button>}</div>
        <button className="letter-send" disabled={sending} type="submit">{sending?'Sending…':'Send inquiry'} <Send size={17}/></button>
      </div>
      {notice&&<p role="status" className="letter-notice">{notice.text} {notice.link&&<a href={notice.link}>Open email app ↗</a>}</p>}
    </motion.form>}
    </AnimatePresence>
  </section>;
}
