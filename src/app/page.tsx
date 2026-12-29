'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RepositoryStory } from '@/components/sections/repository-story';
import { ProjectDeck } from '@/components/projects/project-deck';
import { Fingerprint, X, ArrowDown } from 'lucide-react';
import { MagneticWrapper } from '@/components/ui/magnetic-button';
import Image from 'next/image';
import { IosNavbar } from '@/components/navbar/ios-navbar';
import { WordMaskReveal } from '@/components/ui/wispr-motion';
import { AboutSection } from '@/components/sections/about-section';
import { ExpertiseSection } from '@/components/sections/expertise-section';
import { ProjectsSection } from '@/components/projects/projects-section';
import { LearningJourney } from '@/components/sections/learning-journey';
import { AchievementsSection } from '@/components/sections/achievements-section';
import { ContactSection } from '@/components/contact/contact-section';
import { Footer } from '@/components/footer';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

function ContactLauncher() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened,setOpened] = useState(false);
  function open() {
    setOpened(true);
    dialog.current?.showModal();
  }
  useEffect(()=>{
    const sync = () => { if(location.hash === '#contact') open(); else dialog.current?.close(); };
    sync();
    window.addEventListener('hashchange',sync);
    return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  return <>
    <button className="contact-launcher" type="button" aria-label="Contact Aryan" title="Contact Aryan" aria-haspopup="dialog" onClick={open}><Fingerprint size={30} strokeWidth={1.6}/></button>
    <dialog ref={dialog} className="contact-sheet bg-canvas text-ink" aria-label="Contact Aryan"
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
      onClose={()=>{if(location.hash==='#contact')history.replaceState(null,'',location.pathname+location.search)}}>
      <div>
        <button className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-md" type="button" aria-label="Close contact" onClick={()=>dialog.current?.close()}><X size={20}/></button>
        {opened && <ContactSection/>}
      </div>
    </dialog>
  </>;
}

function EditorialHome() {
  const { personal } = PORTFOLIO_DATA;
  const reduced = useReducedMotion();
  const enter = (delay: number) => ({
    initial: reduced ? false as const : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: .5, delay, ease: [.22, 1, .36, 1] as const },
  });
  return <section className="portfolio-intro mx-auto grid max-w-6xl items-center px-6">
    <div>
      <motion.p {...enter(0)} className="flex items-center gap-3 text-sm font-medium text-brand">
        <span className="font-serif text-3xl tracking-tighter">{personal.monogram}</span>
        {personal.title}
      </motion.p>
      <h1 className="my-6 font-serif text-[clamp(3.4rem,7vw,7rem)] leading-[.99] tracking-[-.035em]">
        <WordMaskReveal trigger="mount" baseDelay={reduced ? 0 : .16} segments={[{text:"Hi, I’m"},{text:personal.name+'.',accent:true}]}/>
      </h1>
      <motion.p {...enter(.32)} className="max-w-lg text-2xl tracking-tight md:text-3xl">{personal.headline}</motion.p>
      <motion.p {...enter(.43)} className="my-6 max-w-lg leading-7 text-ink-secondary">{personal.introduction}</motion.p>
      <motion.div {...enter(.54)} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
        <MagneticWrapper><a href="#selected" className="gap-2 rounded-full bg-brand px-5 py-3 text-brand-fg transition-colors hover:bg-brand-hover">Explore Projects <ArrowDown size={16}/></a></MagneticWrapper>
      </motion.div>
    </div>
    <figure className="mx-auto w-full max-w-[460px]">
      <Image src={personal.avatarCutout} alt={personal.name} width={896} height={1096} sizes="(min-width:1024px) 460px, (min-width:768px) 42vw, 90vw" priority draggable={false} className="h-auto w-full"/>
      <figcaption className="flex items-center justify-center gap-2 pt-4 text-sm"><span className="size-2 rounded-full bg-brand"/>{personal.status}</figcaption>
    </figure>
  </section>
}

export default function HomePage() {
  return <div className="editorial-home min-h-screen overflow-x-clip bg-canvas text-ink">
    <a href="#home" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-surface focus:p-4">Skip to content</a>
    <IosNavbar/>
    <main tabIndex={-1} id="home" className="pt-20">
      <EditorialHome/>
      <AboutSection/>
      <ProjectDeck/>
      <ProjectsSection/>
      <RepositoryStory/>
      <ExpertiseSection/>
      <LearningJourney/>
      <AchievementsSection/>
    </main>
    <ContactLauncher/>
    <Footer/>
  </div>
}
