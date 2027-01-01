'use client';

import { useEffect, useRef } from 'react';
import { Mail } from 'lucide-react';

export function LetterArt({topic}:{topic:string}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const scene=useRef<ReturnType<typeof import('./letter-scene').mountLetter> | null>(null);
  useEffect(()=>{
    let active=true;
    const surface=canvas.current!;
    import('./letter-scene').then(({mountLetter})=>{
      if(active) scene.current=mountLetter(surface);
    }).catch(()=>{surface.style.opacity='0';});
    return ()=>{
      active=false;
      scene.current?.dispose();
      scene.current=null;
    };
  },[]);
  useEffect(()=>{scene.current?.replay();},[topic]);
  return <div className="letter-art" aria-hidden="true">
    <div className="letter-fallback"><Mail/></div>
    <canvas ref={canvas}/>
  </div>;
}
