'use client';

import { useEffect, useRef } from 'react';
import { usePortfolioTheme } from '@/context/theme-context';

export function Water({siteWide=false}:{siteWide?:boolean} = {}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const {mode} = usePortfolioTheme();

  useEffect(() => {
    const surface = canvas.current;
    const ctx = surface?.getContext('2d', {alpha:false});
    const host = surface?.parentElement;
    const buffer = document.createElement('canvas');
    const lake = buffer.getContext('2d',{willReadFrequently:true});
    if (!surface || !host || !ctx || !lake) return;

    const dark = mode === 'dark';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let w=0,h=0;
    let height:Float32Array, previous:Float32Array, frame:ImageData;
    let visible=false, raf=0, last=0, time=0, lastDrop=0,scroll=0;
    const clamp=(x:number,max:number)=>Math.max(0,Math.min(x,max));
    const sine=Float32Array.from({length:1024},(_,i)=>Math.sin(i*Math.PI/512));
    const wave=(x:number)=>sine[(x*163)&1023];

    function drop(x:number,y:number,power:number) {
      for(let j=-6;j<=6;j++) for(let i=-6;i<=6;i++){
        const px=x+i,py=y+j;
        if(px<=0||px>=w-1||py<=0||py>=h-1) continue;
        height[py*w+px]+=power*Math.max(0,1-(i*i+j*j)/36);
      }
    }
    const interact=(event:PointerEvent)=>{
      if(!visible || !w || reduced.matches) return;
      const rect=surface.getBoundingClientRect();
      const x=Math.floor((event.clientX-rect.left)*w/rect.width);
      const y=(event.clientY-rect.top)/rect.height;
      drop(x,Math.floor(clamp(y,.95)*h), event.type==='pointerdown' ? 3 : .55);
    };

    const draw=()=>{
      const pixels=frame.data;
      for(let y=1;y<h-1;y++){
        const depth=y/h;
        const phase=depth*21+time*.65+scroll*3.4;
        const drift=wave(phase*.38)*2+time*.6;
        const row=y*w;
        for(let x=1;x<w-1;x++){
          const i=row+x;
          // Damped two-dimensional wave equation with a second height buffer.
          previous[i]=((height[i-1]+height[i+1]+height[i-w]+height[i+w])*.5-previous[i])*.979;
          const dx=height[i-1]-height[i+1],dy=height[i-w]-height[i+w];
          const k=i*4;
          const u=x/w;
          const a=wave(u*11+drift+wave(phase*.4))+wave(phase*.57+u*7-time*.74);
          const b=wave(phase+a*2+u*13-time)+wave(u*24+phase*.82+a*3+time);
          const glint=1/(1+100*(b+dy*4)*(b+dy*4));
          const tint=Math.max(0,.4+a*.21+b*.13+glint*.48+dx*2+dy*2);
          pixels[k]=dark?14+tint*44:255-tint*80;
          pixels[k+1]=dark?23+tint*87:255-tint*42;
          pixels[k+2]=dark?24+tint*80:235-tint*33;
          pixels[k+3]=255;
        }
      }
      [height,previous]=[previous,height];
      lake.putImageData(frame,0,0);
      ctx.drawImage(buffer,1,1,w-2,h-2,0,0,surface.width,surface.height);
    };

    const animate=(now:number)=>{
      raf=requestAnimationFrame(animate);
      if(now-last<32||!w) return;
      const elapsed=Math.min(64,now-last);
      scroll+=(window.scrollY/window.innerHeight-scroll)*(1-Math.exp(-elapsed/115));
      time+=elapsed/1000;
      last=now;
      if(time-lastDrop>2.8){
        lastDrop=time;
        drop(Math.floor(w*(.5+.4*Math.sin(time))),Math.floor(h*.65),1.65);
      }
      draw();
    };
    const sync=()=>{
      cancelAnimationFrame(raf);
      if(visible&&!reduced.matches) raf=requestAnimationFrame(animate);
    };
    const fit=()=>{
      const {clientWidth:width,clientHeight:total}=surface;
      if(!width||!total) return;
      const ratio=Math.min(1.5,devicePixelRatio,1600/width);
      if(w&&surface.width===Math.round(width*ratio)&&surface.height===Math.round(total*ratio))return;
      surface.width=Math.round(width*ratio);
      surface.height=Math.round(total*ratio);
      w=buffer.width=Math.round(clamp(width*.5,460));
      h=buffer.height=Math.round(clamp(total*.46,300));
      height=new Float32Array(w*h);
      previous=new Float32Array(w*h);
      frame=lake.createImageData(w,h);
      draw();
    };
    fit();
    const resize=new ResizeObserver(fit);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(surface);
    resize.observe(surface);
    reduced.addEventListener('change',sync);
    host.addEventListener('pointermove',interact);
    host.addEventListener('pointerdown',interact);
    return ()=>{
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      reduced.removeEventListener('change',sync);
      host.removeEventListener('pointermove',interact);
      host.removeEventListener('pointerdown',interact);
    };
  },[mode]);

  return <canvas aria-hidden="true" ref={canvas} className={siteWide ? "site-water is-global" : "site-water"}/>;
}
