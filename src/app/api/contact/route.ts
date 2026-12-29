import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { inquiryEmail } from '@/lib/inquiry-email';
import { EMAIL_PATTERN, INQUIRY_TYPES } from '@/lib/inquiries';

// Bound the number of sends on each instance. The recipient is never client-controlled.
const recent:number[]=[];
export async function POST(request:Request){
  const fail=(status:number)=>Response.json({ok:false},{status});
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json') return fail(415);
  if(request.headers.get('sec-fetch-site')==='cross-site') return fail(403);
  if(Number(request.headers.get('content-length'))>16000) return fail(413);
  const input=await request.json().catch(()=>null);
  if(!input || typeof input!=='object') return fail(400);
  const {name,email,message,inquiry,id}=input;
  if(typeof name!=='string'||name.trim().length<2||name.length>120||/[\r\n]/.test(name)||
    typeof email!=='string'||email.length>160||!EMAIL_PATTERN.test(email)||
    typeof message!=='string'||message.trim().length<15||message.length>2000||
    !INQUIRY_TYPES.includes(inquiry)||typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) return fail(400);

  const key=process.env.RESEND_API_KEY;
  const from=process.env.CONTACT_FROM;
  if(!key||!from) return Response.json({ok:false,mode:'draft'});

  const now=Date.now();
  while(recent.length && recent[0]<now-60000) recent.shift();
  if(recent.length>=10) return fail(429);
  recent.push(now);
  const {subject,text,html,reference}=inquiryEmail({name,email,message,inquiry,id});
  try {
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'portfolio/'+id},
      body:JSON.stringify({from,to:[PORTFOLIO_DATA.personal.email],reply_to:email,subject,text,html}),
      signal:AbortSignal.timeout(10000)
    });
    if(!response.ok || !(await response.json()).id) return fail(502);
    return Response.json({ok:true,reference});
  } catch {
    return fail(502);
  }
}
