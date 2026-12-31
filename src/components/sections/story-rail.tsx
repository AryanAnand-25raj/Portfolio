'use client';

import Image from 'next/image';
import { FlowBackdrop } from '../intro/flow-backdrop';
import type {ProjectItem} from '@/data/portfolio-data';
import { useState,useRef,useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const [{index,previous},setSelection] = useState({index:0,previous:-1});
  function select(next:number){
    setSelection(state=>state.index===next ? state : {index:next,previous:state.index});
  }
  const reduced = useReducedMotion();
  const root=useRef<HTMLElement>(null);
  const modal=useRef<HTMLDialogElement>(null);
  const [study,setStudy]=useState<ProjectItem>();
  const count=items.length;
  const nav=useRef<HTMLDivElement>(null);
  const geometry=useRef({top:0,run:0});

  useEffect(()=>{
    const node=root.current!;
    const pin=node.firstElementChild as HTMLElement;
    let last=-1;
    let frame=0;
    function update(){
      frame=0;
      const {top,run}=geometry.current;
      if(!run) return;
      const fraction=(top-node.getBoundingClientRect().top)/run;
      const next=Math.max(0,Math.min(1,fraction))*(count-1);
      if(next===last)return;
      if(Math.round(last)!==Math.round(next)||last<0)select(Math.round(next));
      last=next;
    }
    function schedule(){
      if(!frame) frame=requestAnimationFrame(update);
    }
    function measure(){
      geometry.current={
        top:parseFloat(getComputedStyle(pin).top)||0,
        run:reduced?0:Math.max(0,node.clientHeight-pin.offsetHeight)
      };
      schedule();
    }
    const observer=new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(pin);
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',schedule,{passive:true});
    measure();
    return ()=>{
      observer.disconnect();
      window.removeEventListener('resize',measure);
      window.removeEventListener('scroll',schedule);
      cancelAnimationFrame(frame);
    };
  },[count,reduced]);

  useEffect(()=>{
    const strip=nav.current!;
    const tab=strip.children[index] as HTMLElement;
    // A competing smooth scroll on a nested strip can interrupt the page's
    // native scroll to a distant chapter. Only reveal tabs outside the strip.
    if(tab.offsetLeft<strip.scrollLeft || tab.offsetLeft+tab.offsetWidth>strip.scrollLeft+strip.clientWidth){
      strip.scrollTo({left:tab.offsetLeft+(tab.offsetWidth-strip.clientWidth)/2,behavior:'instant'});
    }
  },[index]);

  function choose(i:number){
    const {top,run}=geometry.current;
    if(!run || reduced){
      select(i);
      return;
    }
    window.scrollBy({top:root.current!.getBoundingClientRect().top-top+run*i/(count-1),behavior:'smooth'});
  }
  return <section id={id} ref={root} className="story-section mx-auto scroll-mt-24" style={{"--run":(count-1)*34+"svh"} as React.CSSProperties}>
    <div className="rail-pin">
    {id==='about' && <FlowBackdrop/>}
    <h2 className="mb-6">{title}</h2>
    <div className="story-rail">
      <div ref={nav} className="rail-options" role="group" aria-label={title}>
        {items.map((entry,i)=><button type="button" key={entry.label} aria-pressed={i===index}  onClick={()=>choose(i)}>
          {index===i && <motion.span layoutId={id+'-marker'} transition={reduced?{duration:0}:{type:'spring',stiffness:300,damping:32}}/>}
          {entry.label}
        </button>)}
      </div>
      {items.map((item,i)=><ChapterPanel key={item.label} item={item} index={i}
        active={index===i} leaving={previous===i} direction={index<previous?-1:1} open={()=>{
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

function ChapterPanel({item,index,active,leaving,direction,open}:{
  item:Chapter;index:number;active:boolean;leaving:boolean;direction:number;open:()=>void;
}){
  const Icon=[Braces,PanelsTopLeft,Layers,Database,Cloud,ChartSpline][index] ?? Braces;
  const reduced=useReducedMotion();
  // Scroll chooses a chapter. The reveal completes on its own clock so a
  // stationary finger can never leave two half-transparent panels onscreen.
  const state=active?'current':leaving?'outgoing':'hidden';
  return <>
      <figure className="chapter-art" data-state={state} data-direction={direction}
        data-portrait={item.image?.endsWith('profile-cutout.png')||undefined} aria-hidden="true">
        {item.image ? <Image src={item.image} fill alt="" sizes="(min-width:900px) 400px, (min-width:580px) 510px, 90vw" className={item.image.includes('profile')?'object-cover':'object-contain'}/> :
          <><Icon size={84} strokeWidth={1.1}/><span className="font-serif text-3xl">{item.label}</span></>}
        <figcaption>{item.caption}</figcaption>
      </figure>
      <motion.div className="rail-copy" inert={!active} initial={false} animate={{opacity:active?1:0,y:active||reduced?0:(leaving?-10:10)*direction}} transition={{duration:reduced?0:active ? .28 : .12,delay:active&&!reduced ? .1 : 0}}>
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
