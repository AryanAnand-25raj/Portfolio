'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDown, ArrowLeft, Moon, Sun, Mail } from 'lucide-react';
import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { faLinkedin } from '@fortawesome/free-brands-svg-icons/faLinkedin';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faThreads } from '@fortawesome/free-brands-svg-icons/faThreads';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { usePortfolioTheme } from '@/context/theme-context';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { advanceCamera, plate, ease, roomIndex, roomStop, scrollEnd, tourTarget, homeArrival, homeBlend } from './camera-path';
import { LakeFallback } from './lake-fallback';
import './welcome.css';

const chapters=[
  {label:'Intro', kicker:'Welcome to my portfolio', first:'Aryan', second:'Anand',
    copy:'I’m a computer science student and backend developer. I build web apps and the APIs behind them.'},
  {label:'About', kicker:'About me', first:'Beyond', second:'the page',
    copy:'I study Computer Science and Engineering at Galgotias College. I like tracing a click from the browser to the database and back.'},
  {label:'Skills', kicker:'Technical skills', first:'My', second:'toolkit',
    copy:'I build interfaces with React and Next.js, write APIs with TypeScript and NestJS, and work with MySQL and MongoDB.'},
  {label:'Journey', kicker:'My learning journey', first:'Code to', second:'cloud',
    copy:'I started with Java and JavaScript. Now I’m learning to run my apps on Linux, package them with Docker and deploy them on AWS.'},
  {label:'Contact',kicker:'Contact',first:'Let’s',second:'talk',copy:''}
];

const {email,socials,location}=PORTFOLIO_DATA.personal;
const rooms=[
  {name:'The armory',label:'GitHub',href:socials.github,logo:faGithub,
    text:'Explore my projects, read the source and see what I’m building.',link:'@AryanAnand-25raj'},
  {name:'Tea house',label:'LinkedIn',href:socials.linkedin,logo:faLinkedin,
    text:'I’m open to internships and collaborative projects.',link:'Connect with Aryan'},
  {name:'Maple garden',label:'Instagram',href:socials.instagram,logo:faInstagram,
    text:'A glimpse of life away from the keyboard.',link:'@Anand_Aryan25'},
  {name:'Silk atelier',label:'Threads',href:socials.threads,logo:faThreads,
    text:'Join the conversation about learning and building for the web.',link:'@anand_aryan_25'},
  {name:'Moon pavilion',label:'X',href:socials.x,
    logo:faXTwitter,
    text:'Follow along or send me a direct message on X.',link:'@Anand_Aryan25'},
  {name:'Writing room',label:'Email',href:'mailto:'+email,logo:null,
    text:'Based in '+location+'. Write to me about a role or a project.',link:email}
];

function RoomMark({logo,size=21}:{logo:typeof faGithub|null;size?:number}){
  if(!logo)return <Mail size={size} aria-hidden="true"/>;
  const [width,height,,,path]=logo.icon;
  return <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${width} ${height}`} fill="currentColor">
    {Array.isArray(path)?path.map(d=><path d={d} key={d}/>):<path d={path}/>}
  </svg>;
}

function ContactRoom({room,go}:{room:number;go:(to:number)=>void}){
  const {name,label,href,logo,text,link}=rooms[room];
  return <>
    <div key={label}>
      <p className="lake-kicker">Room 0{room+1} / 06 · {name}</p>
      <h1><span><b>{label}<i>.</i></b></span></h1>
      <p className="lake-copy">{text}</p>
      <a className="room-link" href={href} target={label==='Email'?undefined:'_blank'} rel="noopener noreferrer">
        <RoomMark logo={logo}/>{link}<ArrowUpRight size={16}/>
      </a>
    </div>
    <div className="room-select" role="group" aria-label="Contact rooms">
      {rooms.map((entry,i)=><button key={entry.label} type="button" aria-label={entry.label+' room'}
        title={entry.name+' · '+entry.label} aria-current={i===room?'step':undefined}
        onClick={()=>go(roomStop(i))}><RoomMark logo={entry.logo} size={19}/></button>)}
    </div>
  </>;
}

function Lake({dark,progress,room,outdoors}:{dark:boolean;room:number;outdoors:boolean;progress:{current:number}}){
  const ref=useRef<HTMLCanvasElement>(null);
  const theme=useRef(dark);
  const setTheme=useRef<((next:boolean)=>void)|null>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    theme.current=dark;
    setTheme.current?.(dark);
  },[dark]);
  useEffect(()=>{
    const canvas=ref.current!;
    const stage=canvas.parentElement!;
    const viewport=stage.parentElement!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let rendered=-1,warmup=0;
    let disposed=false,raf=0,last=0,time=0,restoring=false;
    let scene:ReturnType<typeof import('./landscape').lakeScene>;
    // Spread the six independent exhibits over idle periods. A room can
    // still build itself on demand when a visitor jumps ahead.
    function prepare(){
      warmup=0;
      if(disposed||!scene||document.hidden)return;
      if(scene.prepareRoom())queueRoom();
    }
    function queueRoom(){
      if(typeof window.requestIdleCallback==='function')warmup=window.requestIdleCallback(prepare,{timeout:750});
      else warmup=window.setTimeout(prepare,135);
    }
    function cancelRoom(){
      if(typeof window.cancelIdleCallback==='function')window.cancelIdleCallback(warmup);
      else window.clearTimeout(warmup);
      warmup=0;
    }
    function frame(now:number){
      raf=0;
      if(!scene||disposed||document.hidden)return;
      if(progress.current!==rendered||now-last>=32||reduce.matches){
        rendered=progress.current;
        const dt=Math.min(70,now-last);
        if(!reduce.matches)time+=dt/1000;
        last=now;
        try {scene.draw(rendered,time,dt,reduce.matches);} catch {lost();return;}
        if(canvas.style.opacity!=='1'){
          canvas.style.opacity='1';
          setReady(true);
          queueRoom();
        }
      }
      if(!reduce.matches)schedule();
    }
    function schedule(){if(!raf&&scene&&!disposed)raf=requestAnimationFrame(frame);}
    function interact(e:PointerEvent){
      if(!reduce.matches)scene?.ripple(e.clientX/canvas.clientWidth,e.clientY/canvas.clientHeight);
    }
    const observer=new ResizeObserver(()=>{scene?.resize();schedule();});
    function lost(event?:Event){
      event?.preventDefault();
      cancelRoom();
      observer.disconnect();
      if(!disposed)setReady(false);
      if(setTheme.current===scene?.setTheme)setTheme.current=null;
      canvas.style.opacity='0';
      cancelAnimationFrame(raf);
      raf=0;
      scene?.dispose();
      scene=undefined;
    }
    async function start(){
      if(restoring||scene||disposed||document.hidden)return;
      restoring=true;
      try{
        const initial=theme.current;
        const image=new window.Image();
        image.decoding='async';
        image.src=plate(initial);
        const [{lakeScene}]=await Promise.all([import('./landscape'),image.decode()]);
        if(disposed)return;
        scene=lakeScene(canvas,image,initial,schedule);
        if(!scene)return;
        setTheme.current=scene.setTheme;
        scene.setTheme(theme.current);
        scene.resize();
        observer.observe(canvas);
        schedule();
      }catch{lost();}finally{restoring=false;}
    }
    function resume(){
      if(document.hidden)return;
      if(!scene)void start();
      else {
        rendered=-1;
        if(!warmup&&canvas.style.opacity==='1')queueRoom();
        schedule();
      }
    }
    // Let the theme provider restore the saved preference before requesting
    // the 4K sky. Strict Mode may also have unmounted this effect by then.
    const startup=requestAnimationFrame(()=>void start());
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',start);
    window.addEventListener('pageshow',resume);
    viewport.addEventListener('scroll',schedule,{passive:true});
    stage.addEventListener('pointermove',interact);
    stage.addEventListener('pointerdown',interact);
    document.addEventListener('visibilitychange',resume);
    reduce.addEventListener('change',schedule);
    return ()=>{
      disposed=true;
      cancelAnimationFrame(startup);
      window.removeEventListener('pageshow',resume);
      canvas.removeEventListener('webglcontextrestored',start);
      canvas.removeEventListener('webglcontextlost',lost);
      viewport.removeEventListener('scroll',schedule);
      stage.removeEventListener('pointermove',interact);
      stage.removeEventListener('pointerdown',interact);
      document.removeEventListener('visibilitychange',resume);
      reduce.removeEventListener('change',schedule);
      observer.disconnect();
      lost();
    };
  },[progress]);
  return <>
    {!ready&&<LakeFallback dark={dark} room={room} outdoors={outdoors}/>}
    <canvas ref={ref} aria-hidden="true" className="lake-view"/>
  </>;
}

export type TourStage='welcome'|'lake'|'home'|'skipped';

export function Welcome({setStage}:{setStage:(stage:TourStage)=>void}){
  const {mode,setMode}=usePortfolioTheme();
  const reduce=useReducedMotion();
  const viewport=useRef<HTMLElement>(null);
  const progress=useRef(0);
  const target=useRef(0);
  const glide=useRef(0);
  const range=useRef(0);
  const velocityRef=useRef(0);
  const last=useRef(0);
  const [index,setIndex]=useState(0);
  const [leaving,setLeaving]=useState(false);
  const [room,setRoom]=useState(0);
  const chapter=chapters[index];
  // Native scrolling owns the target. A time-based damper absorbs wheel steps
  // and short touch flings without introducing different paths at 60 and 120 Hz.
  const follow=useCallback(function advance(now:number){
    const el=viewport.current;
    glide.current=0;
    if(!el)return;
    // Account for dropped frames. Capping every long frame at 50 ms makes
    // the tour drift far behind a touch fling on slow renderers.
    const dt=Math.min(250,Math.max(1,now-last.current));
    last.current=now;
    const {p,velocity,settled}=advanceCamera(progress.current,velocityRef.current,target.current,dt,!!reduce);
    velocityRef.current=velocity;
    progress.current=p;
    el.style.setProperty('--journey',String(Math.min(p/scrollEnd,1)));
    const blend=homeBlend(p);
    el.style.opacity=String(1-blend);
    el.style.setProperty('--mist',String(4*blend*(1-blend)));
    setStage(p>=homeArrival-.0005?'home':p>.91?'lake':'welcome');
    // Keep contact details legible even if the user stops at the threshold.
    el.style.setProperty('--story',String(p>=.4?1-ease(p,.869,.88):1-ease(p,.314,.358)));
    setIndex(p>=.4?4:p>=.235?3:p>=.135?2:p>=.045?1:0);
    setRoom(roomIndex(p));
    setLeaving(p>=.88);

    if(!settled)glide.current=requestAnimationFrame(advance);
  },[reduce,setStage]);

  const track=useCallback((to:number)=>{
    target.current=tourTarget(to);
    if(glide.current)return;
    last.current=performance.now()-16;
    if(reduce)follow(performance.now());
    else glide.current=requestAnimationFrame(follow);
  },[follow,reduce]);

  useEffect(()=>{
    viewport.current?.focus({preventScroll:true});
    const node=viewport.current;
    if(!node)return;
    function restorePosition(){
      if(!node)return;
      const distance=node.scrollHeight-node.clientHeight;
      if(distance===range.current)return;
      if(!range.current&&distance>0&&node.scrollTop>0){
        // Scroll may have started on the server-rendered poster before hydration.
        range.current=distance;
        track(node.scrollTop/distance);
        return;
      }
      range.current=distance;
      node.scrollTop=Math.min(target.current/scrollEnd,1)*distance;
    }
    restorePosition();
    if(target.current!==progress.current)track(target.current/scrollEnd);
    const size=new ResizeObserver(restorePosition);
    size.observe(node);
    // The small viewport unit can change independently of the dynamic
    // viewport when a phone rotates or the browser chrome changes.
    size.observe(node.lastElementChild!);
    window.addEventListener('resize',restorePosition);
    return ()=>{
      window.removeEventListener('resize',restorePosition);
      size.disconnect();
      cancelAnimationFrame(glide.current);
      glide.current=0;
    };
  },[track]);

  function go(to:number){
    const el=viewport.current;
    if(!el)return;
    // Set the native destination once. The same camera damper handles both
    // direct selection and wheel input, so a gesture can take over immediately.
    range.current=el.scrollHeight-el.clientHeight;
    el.scrollTo({top:range.current*to/scrollEnd,behavior:'instant'});
    track(to/scrollEnd);
  }
  return <section ref={viewport} className="lake-welcome" tabIndex={0}
      aria-label="Welcome to Aryan’s portfolio"
      onScroll={e=>{
        const el=e.currentTarget;
        // A resize may clamp scrollTop before ResizeObserver runs. Preserve
        // the logical destination until the runway has been remeasured.
        if(!range.current||range.current!==el.scrollHeight-el.clientHeight)return;
        track(el.scrollTop>=range.current-1?1:el.scrollTop/range.current);
      }}>
      <div className="lake-stage" data-chapter={leaving?'Mountains':chapter.label}>
        <Lake room={index===4?room:-1} outdoors={leaving} dark={mode==='dark'} progress={progress}/>
        <div className="lake-header">
          <div className="lake-brand"><Image src={PORTFOLIO_DATA.personal.avatarCutout} alt="" width={896} height={1096} sizes="40px" priority/>Aryan Anand</div>
          <button type="button" className="lake-theme" onClick={()=>setMode(mode==='dark'?'light':'dark','scene')} aria-label={'Switch to '+(mode==='dark'?'light':'dark')+' mode'}>
            {mode==='dark'?<Sun/>:<Moon/>}
          </button>
          <button className="lake-skip" type="button" onClick={()=>setStage('skipped')}>Skip to portfolio <ArrowUpRight/></button>
        </div>
        {!leaving&&<div className="lake-story" aria-live="polite" aria-atomic="true">
          {index===4?<ContactRoom room={room} go={go}/>:<div key={chapter.label}>
            <p className="lake-kicker">{chapter.kicker}</p>
            <h1><span><b>{chapter.first}</b></span>{' '}<span><b>{chapter.second}<i>.</i></b></span></h1>
            <p className="lake-copy">{chapter.copy}</p>
          </div>}
        </div>}
        <div className="lake-controls">
          {leaving&&<button type="button" className="lake-return" onClick={()=>go(roomStop(5))}>
            <ArrowLeft/> Back to rooms
          </button>}
          <div className="lake-next">
            {leaving?<span>Scroll to Home <ArrowDown/></span>:index===4?<button type="button" className="room-next"
              onClick={()=>go(room===5?1:roomStop(room+1))}>
              {room===5?'To the mountains':rooms[room+1].name} <ArrowDown/>
            </button>:<span>Scroll to explore <ArrowDown/></span>}
          </div>
        </div>
        <div className="lake-progress" aria-hidden="true"/>
      </div>
      <div className="lake-runway" style={{height:1250*scrollEnd+'svh'}} aria-hidden="true"/>
    </section>;
}
