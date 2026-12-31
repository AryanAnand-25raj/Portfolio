import {claimInquiry,finishInquiry} from '@/lib/inquiry-store';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { inquiryEmail } from '@/lib/inquiry-email';
import { EMAIL_PATTERN, INQUIRY_TYPES } from '@/lib/inquiries';

// Bound the number of sends on each instance. The recipient is never client-controlled.
export const runtime='nodejs';
const recent:number[]=[];
export async function POST(request:Request){
  const fail=(status:number)=>Response.json({ok:false},{status});
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json') return fail(415);
  if(request.headers.get('sec-fetch-site')==='cross-site') return fail(403);
  if(Number(request.headers.get('content-length'))>16000) return fail(413);
  const raw=await request.text();
  if(Buffer.byteLength(raw)>16000)return fail(413);
  let input;
  try {input=JSON.parse(raw);} catch {return fail(400);}
  if(!input || typeof input!=='object') return fail(400);
  const {name,email,message,inquiry,id}=input;
  if(typeof name!=='string'||name.trim().length<2||name.length>120||/[\r\n]/.test(name)||
    typeof email!=='string'||email.length>160||!EMAIL_PATTERN.test(email)||
    typeof message!=='string'||message.trim().length<15||message.length>2000||
    !INQUIRY_TYPES.includes(inquiry)||typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) return fail(400);

  const now=Date.now();
  while(recent.length && recent[0]<now-60000) recent.shift();
  if(recent.length>=10) return fail(429);
  recent.push(now);

  const entry={name,email,message,inquiry,id:id.toLowerCase()};
  const {subject,text,html,reference}=inquiryEmail(entry);
  const accepted=()=>Response.json({ok:true,reference});
  let saved=false;
  try {
    const claim=claimInquiry(entry);
    if(claim==='conflict')return fail(409);
    if(claim==='busy')return Response.json({ok:false,mode:'sending',reference},{status:409});
    if(claim==='accepted')return accepted();
    saved=true;
  } catch {
    // An unavailable disk must not prevent sending an otherwise valid message.
    console.error('Contact database unavailable',reference);
  }

  const key=process.env.RESEND_API_KEY?.trim();
  const from=process.env.CONTACT_FROM?.trim();
  let providerId:string|null=null;
  let failure='missing_configuration';
  if(key && from){
    try {
      const response=await fetch('https://api.resend.com/emails',{
        method:'POST',
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'portfolio/'+entry.id},
        body:JSON.stringify({from,to:[PORTFOLIO_DATA.personal.email],reply_to:email,subject,text,html}),
        signal:AbortSignal.timeout(10000)
      });
      const result=await response.json().catch(()=>null);
      if(response.ok && typeof result?.id==='string' && result.id)providerId=result.id;
      else failure='resend_'+response.status;
    } catch {failure='network_or_timeout';}
  }
  if(saved){
    try {finishInquiry(entry.id,providerId,providerId?null:failure);}
    catch {console.error('Contact status update failed',reference);}
  }
  if(providerId)return accepted();
  console.warn('Contact notification pending',reference,failure);
  return Response.json({ok:false,mode:saved?'saved':'draft',reference},{status:502});
}
