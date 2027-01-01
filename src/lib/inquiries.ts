export const INQUIRY_TYPES = [
  'Full-Stack Internship',
  'Software Engineering Role',
  'Applied ML Collaboration',
  'Cloud & DevOps',
  'Open Source / Hackathon',
  'General Inquiry',
];

export const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

export interface Inquiry {
  name:string;
  email:string;
  message:string;
  inquiry:string;
  id:string;
}

export function formatInquiry({name,email,message,inquiry,id}:Inquiry){
  const reference='AA-'+id.slice(0,8).toUpperCase();
  return {
    reference,
    subject:`[${inquiry}] ${name} · ${reference}`,
    text:[`ARYAN ANAND  /  ${reference}`, inquiry, '', `From: ${name}`, `Reply to: ${email}`, '', message].join('\n')
  };
}
