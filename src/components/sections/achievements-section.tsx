import Image from 'next/image';
import {PORTFOLIO_DATA} from '@/data/portfolio-data';

const images=['profile-casual.jpg','analysis.svg','laundry-preview.png','rescue.svg','aws-preview.png','server.svg'];

export function AchievementsSection(){
  return <section id="achievements" className="mx-auto text-center rounded-[2rem] bg-surface-alt scroll-mt-20">
    <h2>Education &amp; <em>community</em></h2>
    <p className="my-4 text-ink-secondary">My degree, certificates, hackathon projects and contributions to campus communities.</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10 mt-8">
      {PORTFOLIO_DATA.achievements.map((item,i)=><article key={item.id} className="group">
        <div className="relative aspect-video overflow-clip rounded-xl bg-surface">
          <Image fill alt="" src={'/assets/'+images[i]} sizes="(min-width:1024px) 350px, 90vw" className="object-cover motion-safe:transition-transform duration-500 group-hover:scale-105"/>
        </div>
        <p className="my-4 inline-block bg-canvas rounded px-2 py-1 text-xs uppercase tracking-wider">{item.type} · {item.year}</p>
        <h3 className="font-serif text-3xl leading-tight">{item.title}</h3>
        <details className="mt-3 text-sm leading-relaxed">
          <summary className="cursor-pointer text-brand">Details</summary>
          <p className="my-2">{item.organization} · {item.badge}{item.verified && ' · Verified'}</p>
          <p>{item.description}</p>
          {item.link && <a className="underline" href={item.link}>View {item.type} ↗</a>}
        </details>
      </article>)}
    </div>
  </section>;
}
