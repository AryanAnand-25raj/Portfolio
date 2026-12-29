'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight, Moon, Sun, Wifi } from 'lucide-react';
import { usePortfolioTheme } from '@/context/theme-context';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { Water } from './water';
import './welcome.css';

function Pass() {
  const {personal} = PORTFOLIO_DATA;
  const reduce = useReducedMotion();
  const angle = useSpring(0, { stiffness: 98, damping: 8, mass: 1.4 });
  const tilt = useSpring(0, { stiffness: 125, damping: 15 });
  const drag = useRef<{x:number;id:number} | null>(null);
  const release = () => {
    drag.current=null;
    angle.set(0);
    tilt.set(0);
  };

  return <motion.div className="lanyard" style={{ rotate:angle, rotateY:tilt }}
    onPointerDown={event=>{
      if(reduce || event.button!==0) return;
      drag.current={x:event.clientX,id:event.pointerId};
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event=>{
      if(reduce) return;
      if(drag.current?.id===event.pointerId){
        angle.set(Math.max(-23,Math.min(23,(drag.current.x-event.clientX)*.086)));
      } else if(event.pointerType==='mouse') {
        const box=event.currentTarget.getBoundingClientRect();
        tilt.set(14*((event.clientX-box.left)/box.width-.5));
      }
    }}
    onLostPointerCapture={release}
    onPointerLeave={()=>{if(!drag.current) release()}}>
    <div className="pass-strap" aria-hidden="true"><i/></div>
    <div className="pass-shell">
      <div className="pass-slot" aria-hidden="true"/>
      <div className="pass-print">
        <div className="pass-top"><Image src="/favicon.svg" alt="" width={29} height={29}/>
          <span>Portfolio pass</span><Wifi aria-hidden="true" size={21}/></div>
        <div className="pass-portrait">
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({length:26},(_,i)=><path key={i} d="M-15 132 Q35 75 112 111 T239 66 T340 12" transform={'translate(0 '+(i*6-68)+')'}/>)}
          </svg>
          <Image src={personal.avatarCutout} draggable={false} alt={personal.name} width={896} height={1096} priority/>
          <span aria-hidden="true">AA—01</span>
        </div>
        <h1 className="font-serif">Aryan <em>Anand</em></h1>
        <p>Backend Developer</p>
        <div className="pass-foot"><span aria-hidden="true"/><span>IND &nbsp; / &nbsp; 01</span></div>
      </div>
    </div>
  </motion.div>;
}

export function Welcome({open, enter}:{open:boolean; enter:()=>void}) {
  const {mode,toggleMode}=usePortfolioTheme();
  const reduce=useReducedMotion();
  return <AnimatePresence>
      {!open && <motion.section className="pass-welcome" aria-label="Welcome to Aryan Anand’s portfolio"
        exit={reduce ? {opacity:0} : {opacity:0,scale:1.075,filter:'blur(6px)'}}
        transition={{duration:reduce ? 0 : .48,ease:[.65,0,.35,1]}}>
        <Water landscape/>
        <div className="pass-brand"><Image src="/favicon.svg" alt="" width={33} height={33}/>Aryan Anand</div>
        <button type="button" className="pass-theme" onClick={toggleMode} aria-label={'Switch to '+(mode==='dark'?'light':'dark')+' mode'}>
          {mode==='dark'?<Sun size={17}/>:<Moon size={17}/>}{mode==='dark'?'Light':'Dark'}
        </button>
        <div className="pass-hanger"><Pass/></div>
        <div className="pass-cta">
          <button type="button" onClick={enter}>
            Open portfolio <ArrowUpRight aria-hidden="true" size={20}/>
          </button>
        </div>
      </motion.section>}
  </AnimatePresence>;
}
