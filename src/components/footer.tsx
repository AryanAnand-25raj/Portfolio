'use client';

import {useState} from 'react';
import {Github,Linkedin,Instagram} from 'lucide-react';
import {PORTFOLIO_DATA} from '@/data/portfolio-data';

const {name,socials}=PORTFOLIO_DATA.personal;
const faq=[
  ['What are you studying?','I’m studying Computer Science and Engineering at Galgotias College of Engineering and Technology. My B.Tech runs from 2025 to 2029.'],
  ['What do you build?','I build web apps with React and Next.js. Laundry Wallah lets customers compare garment care prices and schedule a pickup.'],
  ['Where can I explore the code?','Choose a project and follow its GitHub link. You can also browse my public repositories from the footer.'],
  ['What are you learning now?','I’m exploring Docker, Linux and AWS permissions, and practising algorithms in Java and JavaScript.'],
  ['How can we work together?','I’m open to internships and collaborations. Use the fingerprint button to find my contact details or draft an email.'],
];
const groups=[
  ['Portfolio',['Home','#home'],['About','#about'],['Projects','#projects']],
  ['Learning',['Skills','#stack'],['Journey','#journey'],['Education','#achievements']],
  ['Explore',['Selected work','#selected'],['Backend walkthrough','#backend'],['FAQs','#faq']],
  ['Connect',['GitHub',socials.github],['LinkedIn',socials.linkedin],['Instagram',socials.instagram],['Threads',socials.threads],['X',socials.x]],
] as const;

export function Footer(){
  const [active,setActive]=useState(0);
  return <footer className="mx-auto max-w-6xl px-5 py-12">
    <section id="faq" className="scroll-mt-24 text-center">
      <p className="eyebrow">FAQs</p>
      <h2 className="font-serif text-5xl md:text-7xl mt-3 mb-8">You might <em>be wondering.</em></h2>
      <div className="faq-box">
        <div><h3>Questions</h3>
          {faq.map(([q],i)=><button key={q} aria-pressed={active===i} onClick={()=>setActive(i)}>{q}</button>)}
        </div>
        <div aria-live="polite"><h3>Answer</h3><p key={active}>{faq[active][1]}</p></div>
      </div>
    </section>
    <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-hairline mt-12 pt-8 text-sm">
      {groups.map(([heading,...links])=><div key={heading}>
        <h3 className="text-ink-secondary tracking-widest uppercase text-xs mb-4">{heading}</h3>
        {links.map(([label,url])=><a className="block py-1 hover:underline" key={label} href={url}>{label}</a>)}
      </div>)}
    </nav>
    <div aria-hidden="true" className="text-center text-[min(15vw,11rem)] font-bold tracking-[-.07em] leading-tight my-10">{name}</div>
    <div className="flex flex-wrap items-center justify-end gap-4 text-sm">
      <span className="mr-auto">© {name} {new Date().getFullYear()}</span>
      <a href="/assets/residence/credits.txt" target="_blank" rel="noopener noreferrer">Photo credits</a>
      <a href="#home">Back to top ↑</a>
      <a href={socials.github} aria-label="GitHub"><Github/></a>
      <a href={socials.linkedin} aria-label="LinkedIn"><Linkedin/></a>
      <a href={socials.instagram} aria-label="Instagram"><Instagram/></a>
    </div>
  </footer>;
}
