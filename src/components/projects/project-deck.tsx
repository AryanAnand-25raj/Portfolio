'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FlowBackdrop } from '../intro/flow-backdrop';
import gsap from 'gsap';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';

const stories = [
  {id:'laundry-wallah',title:'Laundry Wallah',image:'laundry',color:'#efad58',copy:'I built a booking flow where customers can compare garment care prices and schedule a pickup.'},
  {id:'awssbggcet-website',title:'AWS Student Club',image:'aws',color:'#e77a58',copy:'I contributed reusable resource cards so students can find cloud workshops and learning materials in one place.'},
  {id:'top-ev-car-repository',title:'Electric cars in India',image:'ev',color:'#ddc5f7',copy:'I built a directory covering 21 brands so buyers can compare driving range, battery options and variants.'},
];

export function ProjectDeck() {
  const root = useRef<HTMLElement>(null);
  const [active,setActive] = useState(0);
  const [animated,setAnimated] = useState(false);
  useEffect(()=>{
    const section = root.current!;
    const media = gsap.matchMedia();
    media.add('(min-height: 560px) and (prefers-reduced-motion: no-preference)',()=>{
      setAnimated(true);
      const cards = section.querySelectorAll('article');
      const frame = section.querySelector<HTMLElement>('.deck-frame')!;
      let previous = -1;
      const timeline = gsap.timeline({
        paused:true,
        onUpdate(this:gsap.core.Timeline){
          const next=Math.round(this.progress()*(cards.length-1));
          if(next!==previous){previous=next;setActive(next);}
        },
      });
      cards.forEach((card,i)=>{
        const side={yPercent:()=>innerWidth<960?6:12,scale:.88,transformOrigin:'50% 50%'};
        if(i) timeline.fromTo(card,{opacity:0},{opacity:1,duration:.28},i-.87);
        if(i<cards.length-1) timeline.to(card,{opacity:0,duration:.28},i+.59);
        if(i) timeline.fromTo(card,{...side,xPercent:101,rotation:5},
          {xPercent:0,yPercent:0,rotation:0,scale:1,duration:.74,ease:'power1.inOut'},i-.87);
        if(i<cards.length-1)timeline.to(card,{...side,xPercent:-101,rotation:-5,duration:.74,ease:'power1.inOut'},i+.13);
      });
      // Include a short reading pause at each end of the scroll range.
      timeline.to({hold:0},{hold:1,duration:.1},cards.length-1.1);
      // A hidden portfolio has no scroll range. Measure the actual sticky travel
      // after entry and on resize, including phones with changing browser bars.
      let raf=0, travel=0, lastTime=0;
      function update(now:number) {
        raf=0;
        if(travel<=0) return;
        const target=gsap.utils.clamp(0,1,-section.getBoundingClientRect().top/travel);
        const delta=target-timeline.progress();
        const elapsed=Math.min(50,now-lastTime);
        lastTime=now;
        if(Math.abs(delta)<.0005) {
          timeline.progress(target);
          return;
        }
        timeline.progress(timeline.progress()+delta*(1-Math.exp(-elapsed/65)));
        schedule();
      }
      function schedule(){
        if(!raf) raf=requestAnimationFrame(update);
      }
      function measure(){
        travel=section.offsetHeight-frame.offsetHeight;
        if(travel>0){
          timeline.invalidate().progress(gsap.utils.clamp(0,1,-section.getBoundingClientRect().top/travel));
          schedule();
        }
      }
      const resize=new ResizeObserver(measure);
      resize.observe(section);
      resize.observe(frame);
      window.addEventListener('scroll',schedule,{passive:true});
      measure();
      return ()=>{
        resize.disconnect();
        window.removeEventListener('scroll',schedule);
        cancelAnimationFrame(raf);
        setAnimated(false);
      };
    });
    return ()=>media.revert();
  },[]);

  function select(i:number){
    const section=root.current!;
    const travel=section.offsetHeight-section.firstElementChild!.clientHeight;
    window.scrollTo({top:scrollY+section.getBoundingClientRect().top+travel*i/(stories.length-1),behavior:'smooth'});
  }

  return <section id="selected" ref={root} className="project-deck" aria-label="Selected projects">
    <div className="deck-frame">
      <FlowBackdrop/>
      <h2 className="text-center text-4xl tracking-tight">Selected projects</h2>
      <div className="deck-track">
        {stories.map((story,i)=>{
          const project=PORTFOLIO_DATA.projects.find(p=>p.id===story.id)!;
          return <article key={story.id} inert={animated && active!==i} style={{'--card-tint':story.color} as React.CSSProperties}>
            <div className="deck-copy">
              <h3>{story.title}</h3>
              <p className="font-serif">{story.copy}</p>
              <small>{project.tags.join(' · ')}</small>
              <div className="flex flex-wrap gap-5 text-sm font-medium">
                {project.demoUrl && <a href={project.demoUrl}>Live demo <ArrowUpRight size={16}/></a>}
                {project.githubUrl && <a href={project.githubUrl}>GitHub <ArrowUpRight size={16}/></a>}
              </div>
            </div>
            <div className="deck-art"><Image src={'/assets/'+story.image+'-preview.png'} width={1360} height={850} alt={story.title+' homepage'} sizes="(min-width:960px) 480px, 90vw"/></div>
          </article>;
        })}
      </div>
      <div className="deck-controls">
        {stories.map((s,i)=><button key={s.id} type="button" aria-label={s.title} aria-pressed={active===i} onClick={()=>select(i)}><span/></button>)}
      </div>
    </div>
  </section>;
}
