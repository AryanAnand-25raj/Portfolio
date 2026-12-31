'use client';

import { useEffect, useRef } from 'react';
import { usePortfolioTheme } from '@/context/theme-context';

export function FlowBackdrop(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const {mode}=usePortfolioTheme();
  const night=useRef(mode==='dark');
  const refresh=useRef<()=>void>(()=>{});
  useEffect(()=>{
    night.current=mode==='dark';
    refresh.current();
  },[mode]);

  useEffect(()=>{
    const surface=canvas.current!;
    const pin=surface.parentElement!;
    const section=pin.parentElement!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,disposed=false,visible=false,loading=false,last=0;
    let current=NaN,target=0;
    let scene:ReturnType<typeof import('./ribbon').createRibbon>;

    function draw(now:number){
      frame=0;
      if(!scene||document.hidden||!visible)return;
      const dt=Math.min(80,now-last);
      last=now;
      if(reduce.matches||!Number.isFinite(current))current=target;
      else current+=(target-current)*(1-Math.exp(-dt/85));
      scene.draw(reduce.matches?0:current,night.current);
      if(Math.abs(target-current)>.0005)schedule();
    }
    function schedule(){
      if(!frame&&scene&&!disposed)frame=requestAnimationFrame(draw);
    }
    function scroll(){
      if(!visible)return;
      const top=parseFloat(getComputedStyle(pin).top)||0;
      const run=section.clientHeight-pin.offsetHeight;
      const bounds=section.getBoundingClientRect();
      // Compact layouts scroll through the viewport without a sticky pin.
      const progress=run>1 ? (top-bounds.top)/run : (innerHeight-bounds.top)/(innerHeight+bounds.height);
      target=Math.max(-.45,Math.min(1.45,progress));
      schedule();
    }
    const resize=new ResizeObserver(()=>{scene?.resize();scroll();});
    resize.observe(pin);
    resize.observe(section);
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible){current=NaN;return;}
      if(!loading){
        loading=true;
        import('./ribbon').then(({createRibbon})=>{
          if(disposed)return;
          scene=createRibbon(surface);
          scene?.resize();
          scroll();
        });
      }
      scroll();
    });
    observer.observe(pin);
    refresh.current=schedule;
    window.addEventListener('scroll',scroll,{passive:true});
    document.addEventListener('visibilitychange',scroll);
    reduce.addEventListener('change',scroll);
    return ()=>{
      disposed=true;
      observer.disconnect();
      window.removeEventListener('scroll',scroll);
      resize.disconnect();
      document.removeEventListener('visibilitychange',scroll);
      reduce.removeEventListener('change',scroll);
      cancelAnimationFrame(frame);
      scene?.dispose();
    };
  },[]);
  return <canvas className="portfolio-flow" ref={canvas} aria-hidden="true"/>;
}
