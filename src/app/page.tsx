'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RepositoryStory } from '@/components/sections/repository-story';
import { ProjectDeck } from '@/components/projects/project-deck';
import { Fingerprint, X, ArrowUpRight } from 'lucide-react';
import { MagneticWrapper } from '@/components/ui/magnetic-button';
import Image from 'next/image';
import { IosNavbar } from '@/components/navbar/ios-navbar';
import { Water } from '@/components/intro/water';
import { Welcome, type TourStage } from '@/components/intro/welcome';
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
    if (dialog.current) dialog.current.scrollTop=0;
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
      <div className="relative">
        <div className="sticky top-0 z-10 h-0">
        <button className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-md" type="button" aria-label="Close contact" onClick={()=>dialog.current?.close()}><X size={20}/></button>
        </div>
        {opened && <ContactSection/>}
      </div>
    </dialog>
  </>;
}

function EditorialHome({water}:{water:boolean}) {
  const { personal } = PORTFOLIO_DATA;
  const reduced = useReducedMotion();
  const enter = (delay: number) => ({
    initial: reduced ? false as const : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: .5, delay, ease: [.22, 1, .36, 1] as const },
  });
  return <section className="portfolio-intro">
    {water && <Water/>}
    <div className="relative mx-auto max-w-xl px-5">
      <h1 className="font-serif" aria-label={'Hi, I’m '+personal.name+'.'}>
        <WordMaskReveal baseDelay={.1} segments={[{text:"Hi, I’m"}]}/>{' '}
        <em className="block"><WordMaskReveal baseDelay={.23} segments={[{text:personal.name+'.'}]}/></em>
      </h1>
      <motion.p {...enter(.34)} className="hero-lead">{personal.headline}</motion.p>
      <motion.div {...enter(.44)}>
        <MagneticWrapper><a href="#selected" className="hero-action">Explore Projects <ArrowUpRight size={18} aria-hidden="true"/></a></MagneticWrapper>
      </motion.div>
      <motion.figure {...enter(.52)} className="hero-status">
        <Image src={personal.avatarCutout} alt={personal.name} width={896} height={1096} sizes="50px" priority draggable={false}/>
        <figcaption>{personal.status}</figcaption>
      </motion.figure>
    </div>
  </section>
}

const WATER_KEY = 'aryan-portfolio-site-water';

export default function HomePage() {
  const [stage,setStage] = useState<TourStage>('welcome');
  const open=stage==='home'||stage==='skipped';
  const preview=stage==='lake';
  const [siteWater,setSiteWater] = useState(false);
  useEffect(()=>{
    if (location.hash === '#contact') setStage('skipped');
    try {setSiteWater(localStorage.getItem(WATER_KEY)==='true');} catch { /* Private browsing */ }
  },[]);
  useEffect(()=>{
    if (!open) return;
    if(stage==='home'){
      // Finishing the tour always lands at Home, even after a reload on #about.
      if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
      window.scrollTo({top:0,behavior:'instant'});
    }
    if (location.hash !== '#contact') document.getElementById('home')?.focus({preventScroll:true});
    const target=document.getElementById(location.hash.slice(1));
    if (target && location.hash !== '#contact') target.scrollIntoView({behavior:'instant'});
  },[open,stage]);
  function toggleWater() {
    setSiteWater(!siteWater);
    try {localStorage.setItem(WATER_KEY,String(!siteWater));} catch { /* Keep the session setting. */ }
  }

  return <div className="editorial-home min-h-screen overflow-x-clip bg-canvas text-ink">
    {!open && <Welcome setStage={setStage}/>}
    <div className="portfolio-pages" data-stage={stage} hidden={stage==='welcome'} inert={!open}>
      <a href="#home" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-surface focus:p-4">Skip to content</a>
      {(open||preview) && siteWater && <Water siteWide/>}
      {open && <IosNavbar siteWater={siteWater} toggleWater={toggleWater}/>}
      <main tabIndex={-1} id="home" className="pt-20">
        <EditorialHome water={(open||preview) && !siteWater}/>
        <AboutSection/>
        <ProjectDeck/>
        <ProjectsSection/>
        <RepositoryStory/>
        <ExpertiseSection/>
        <LearningJourney/>
        <AchievementsSection/>
      </main>
      {open && <ContactLauncher/>}
      <Footer/>
    </div>
  </div>
}
