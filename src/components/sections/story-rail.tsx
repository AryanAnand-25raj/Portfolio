'use client';

import Image from 'next/image';
import type {ProjectItem} from '@/data/portfolio-data';
import { useState,useRef,useEffect } from 'react';
import { motion, MotionValue, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { Braces, PanelsTopLeft, Layers, Database, Cloud, ChartSpline } from 'lucide-react';

interface Chapter {
  demo?:string;
  github?:string;
  details?:ProjectItem;
  label:string;
  title:string;
  body:string;
  caption:string;
  image?:string;
  tags:string[];
}

export function StoryRail({id,title,items}:{id:string;title:string;items:Chapter[]}) {
  const [index,setIndex] = useState(0);
  const reduced = useReducedMotion();
  const root=useRef<HTMLElement>(null);
  const modal=useRef<HTMLDialogElement>(null);
  const [study,setStudy]=useState<ProjectItem>();
  const count=items.length;
  const progress=useMotionValue(0);
  const smooth=useSpring(progress,{stiffness:340,damping:36,mass:.65});
  const nav=useRef<HTMLDivElement>(null);
  const geometry=useRef({top:0,run:0});

  useEffect(()=>{
    const node=root.current!;
    const pin=node.firstElementChild!;
    let frame=0;
    function update(){
      frame=0;
      const {top,run}=geometry.current;
      if(!run) return;
      const fraction=(top-node.getBoundingClientRect().top)/run;
      const next=Math.max(0,Math.min(1,fraction))*(count-1);
      if(next===progress.get()) return;
      progress.set(next);
      setIndex(Math.round(next));
    }
    function schedule(){
      if(!frame) frame=requestAnimationFrame(update);
    }
    function measure(){
      geometry.current={
        top:parseFloat(getComputedStyle(pin).top)||0,
        run:reduced?0:parseFloat(getComputedStyle(node,"::after").height)||0
      };
      schedule();
    }
    const observer=new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',schedule,{passive:true});
    measure();
    return ()=>{
      observer.disconnect();
      window.removeEventListener('resize',measure);
      window.removeEventListener('scroll',schedule);
      cancelAnimationFrame(frame);
    };
  },[count,reduced,progress]);

  useEffect(()=>{
    const strip=nav.current!;
    const tab=strip.children[index] as HTMLElement;
    if(strip.scrollWidth>strip.clientWidth){
      strip.scrollTo({left:tab.offsetLeft+(tab.offsetWidth-strip.clientWidth)/2,behavior:reduced?'instant':'smooth'});
    }
  },[index,reduced]);

  function choose(i:number){
    const {top,run}=geometry.current;
    if(!run || reduced){
      progress.set(i);
      setIndex(i);
      return;
    }
    window.scrollBy({top:root.current!.getBoundingClientRect().top-top+run*i/(count-1),behavior:'smooth'});
  }
  return <section id={id} ref={root} className="story-section mx-auto scroll-mt-24" style={{"--run":(count-1)*46+"svh"} as React.CSSProperties}>
    <div className="rail-pin">
    <h2 className="mb-6">{title}</h2>
    <div className="story-rail">
      <svg viewBox="0 0 1100 350" className="story-thread" aria-hidden="true">
        <path d="M-180 325 C30 65 200 590 555 172 S920 380 745 225 S960 -70 1280 160" fill="none" stroke="currentColor" strokeWidth="38"/>
      </svg>
      <div ref={nav} className="rail-options" role="group" aria-label={title}>
        {items.map((entry,i)=><button type="button" key={entry.label} aria-pressed={i===index}  onClick={()=>choose(i)}>
          {index===i && <motion.span layoutId={id+'-marker'} transition={reduced?{duration:0}:{type:'spring',stiffness:300,damping:32}}/>}
          {entry.label}
        </button>)}
      </div>
      {items.map((item,i)=><ChapterPanel key={item.label} item={item} index={i}
        progress={reduced?progress:smooth} active={index===i} open={()=>{
          setStudy(item.details);
          modal.current?.showModal();
        }}/>)}
    </div>
    </div>
    <dialog ref={modal} className="m-auto rounded-3xl bg-canvas text-ink p-6 max-w-[min(90vw,40rem)] space-y-4" aria-label="Project case study">
      <button className="float-right underline" onClick={()=>modal.current?.close()}>Close</button>
      <h3 className="font-serif text-3xl">{study?.title}</h3>
      <p>{study?.problem}</p><p>{study?.solution}</p>
      <h4>Process</h4><ol className="list-decimal pl-5">{study?.process.map(t=><li key={t}>{t}</li>)}</ol>
      <h4>Features</h4><ul className="list-disc pl-5">{study?.features.map(t=><li key={t}>{t}</li>)}</ul>
    </dialog>
  </section>;
}

function ChapterPanel({item,index,active,progress,open}:{
  item:Chapter;index:number;active:boolean;progress:MotionValue<number>;open:()=>void;
}){
  const Icon=[Braces,PanelsTopLeft,Layers,Database,Cloud,ChartSpline][index] ?? Braces;
  // Hold each story fully legible, then blend into its neighbour in either direction.
  const stops=[index-.7,index-.3,index+.3,index+.7];
  const reduced=useReducedMotion();
  const fade={opacity:active?1:0};
  const opacity=useTransform(progress,stops,[0,1,1,0]);
  const y=useTransform(progress,stops,[24,0,0,-24]);
  const scale=useTransform(progress,stops,[.96,1,1,.96]);

  return <>
      <motion.figure initial={false} style={reduced ? fade : {opacity,y,scale}} className="chapter-art" aria-hidden="true">
        {item.image ? <Image src={item.image} fill alt="" sizes="(min-width:900px) 380px, 86vw" className={item.image.includes('profile')?'object-cover':'object-contain'}/> :
          <><Icon size={84} strokeWidth={1.1}/><span className="font-serif text-3xl">{item.label}</span></>}
        <figcaption>{item.caption}</figcaption>
      </motion.figure>
      <motion.div className="rail-copy" inert={!active} initial={false} animate={{...fade,y:active||reduced?0:8}} transition={{duration:reduced?0:active ? .25 : .1,delay:active&&!reduced ? .055 : 0}}>
        <div>
          <h3 className="font-serif text-4xl tracking-tight">{item.title}</h3>
          <p className="my-4 leading-7 text-ink-secondary">{item.body}</p>
          <p className="font-mono text-xs leading-6 text-brand">{item.tags.join(' · ')}</p>
          {item.details && <div className="flex flex-wrap gap-4 mt-3 text-sm underline underline-offset-4">
            <button onClick={open}>Case study</button>
            {item.demo && <a href={item.demo}>Live demo ↗</a>}
            {item.github && <a href={item.github}>GitHub ↗</a>}
          </div>}
        </div>
      </motion.div>
  </>;
}
