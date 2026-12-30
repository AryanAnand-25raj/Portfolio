'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDown, Moon, Sun, Mail } from 'lucide-react';
import { faGithub } from '@fortawesome/free-brands-svg-icons/faGithub';
import { faLinkedin } from '@fortawesome/free-brands-svg-icons/faLinkedin';
import { faInstagram } from '@fortawesome/free-brands-svg-icons/faInstagram';
import { faThreads } from '@fortawesome/free-brands-svg-icons/faThreads';
import { faXTwitter } from '@fortawesome/free-brands-svg-icons/faXTwitter';
import { usePortfolioTheme } from '@/context/theme-context';
import { PORTFOLIO_DATA } from '@/data/portfolio-data';
import { advanceCamera, plate, ease, stops, roomIndex, roomStop } from './camera-path';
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

function Lake({dark,progress,attention,room}:{dark:boolean;room:number;attention:{current:number};progress:{current:number}}){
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
    const image=new window.Image();
    const initial=theme.current;
    image.src=plate(initial);
    let rendered=-1,warmup=0;
    let disposed=false,raf=0,last=0,time=0;
    let scene:ReturnType<typeof import('./landscape').lakeScene>;
    function frame(now:number){
      raf=0;
      if(!scene?.ready||disposed||document.hidden)return;
      if(progress.current!==rendered||now-last>=32||reduce.matches){
        rendered=progress.current;
        const dt=Math.min(70,now-last);
        if(!reduce.matches)time+=dt/1000;
        last=now;
        scene.draw(rendered,time,attention.current,dt,reduce.matches);
        if(canvas.style.opacity!=='1'){
          canvas.style.opacity='1';
          setReady(true);
          // Warm up materials before the camera reaches the house.
          warmup=requestAnimationFrame(()=>{if(!disposed)scene?.prepareRoom();});
        }
      }
      if(!reduce.matches)schedule();
    }
    function schedule(){if(!raf&&scene&&!disposed)raf=requestAnimationFrame(frame);}
    function interact(e:PointerEvent){
      if(!reduce.matches)scene?.ripple(e.clientX/canvas.clientWidth,e.clientY/canvas.clientHeight);
    }
    const observer=new ResizeObserver(()=>{scene?.resize();schedule();});
    function lost(){
      if(!disposed)setReady(false);
      if(setTheme.current===scene?.setTheme)setTheme.current=null;
      canvas.style.opacity='0';
      cancelAnimationFrame(raf);
      raf=0;
      scene?.dispose();
      scene=undefined;
    }
    Promise.all([import('./landscape'),image.decode()]).then(([{lakeScene}])=>{
      if(disposed)return;
      scene=lakeScene(canvas,image,initial,schedule);
      if(!scene)return;
      setTheme.current=scene.setTheme;
      scene.setTheme(theme.current);
      scene.resize();
      observer.observe(canvas);
      schedule();
    }).catch(lost);
    canvas.addEventListener('webglcontextlost',lost);
    viewport.addEventListener('scroll',schedule,{passive:true});
    stage.addEventListener('pointermove',interact);
    stage.addEventListener('pointerdown',interact);
    document.addEventListener('visibilitychange',schedule);
    reduce.addEventListener('change',schedule);
    return ()=>{
      disposed=true;
      cancelAnimationFrame(warmup);
      canvas.removeEventListener('webglcontextlost',lost);
      viewport.removeEventListener('scroll',schedule);
      stage.removeEventListener('pointermove',interact);
      stage.removeEventListener('pointerdown',interact);
      document.removeEventListener('visibilitychange',schedule);
      reduce.removeEventListener('change',schedule);
      observer.disconnect();
      lost();
    };
  },[progress,attention]);
  return <>
    {!ready&&<LakeFallback dark={dark} room={room}/>}
    <canvas ref={ref} aria-hidden="true" className="lake-view"/>
  </>;
}

export function Welcome({open,enter}:{open:boolean;enter:()=>void}){
  const {mode,setMode}=usePortfolioTheme();
  const reduce=useReducedMotion();
  const viewport=useRef<HTMLElement>(null);
  const progress=useRef(0);
  const target=useRef(0);
  const glide=useRef(0);
  const range=useRef(0);
  const velocityRef=useRef(0);
  const attention=useRef(1);
  const last=useRef(0);
  const [index,setIndex]=useState(0);
  const [done,setDone]=useState(false);
  const [room,setRoom]=useState(0);
  const chapter=chapters[index];
  useEffect(()=>{
    viewport.current?.focus({preventScroll:true});
    const node=viewport.current;
    if(!node)return;
    function restorePosition(){
      if(!node)return;
      const distance=node.scrollHeight-node.clientHeight;
      if(distance===range.current)return;
      range.current=distance;
      node.scrollTop=target.current*distance;
    }
    restorePosition();
    const size=new ResizeObserver(restorePosition);
    size.observe(node);
    window.addEventListener('resize',restorePosition);
    return ()=>{
      window.removeEventListener('resize',restorePosition);
      size.disconnect();
      cancelAnimationFrame(glide.current);
    };
  },[]);

  // Native scrolling owns the target. A time-based damper absorbs wheel steps
  // and short touch flings without introducing different paths at 60 and 120 Hz.
  function follow(now:number){
    const el=viewport.current;
    glide.current=0;
    if(!el)return;
    // Account for dropped frames. Capping every long frame at 50 ms makes
    // the tour drift far behind a touch fling on slow renderers.
    const dt=Math.min(250,Math.max(1,now-last.current));
    last.current=now;
    const {p,velocity,settled}=advanceCamera(progress.current,velocityRef.current,target.current,dt,!!reduce);
    velocityRef.current=velocity;
    // For a multi-room swipe, keep looking along the passage. Ease back
    // into the alcove turn for the last bay instead of whipping side to side.
    const focus=1-ease(Math.abs(target.current-p),.066,.168);
    attention.current=settled?1:focus+(attention.current-focus)*Math.exp(-dt/92);
    progress.current=p;
    el.style.setProperty('--journey',String(p));
    el.style.setProperty('--story',String(1-ease(p,.314,.358)+ease(p,.398,.441)));
    setIndex(p>=.387?4:p>=.235?3:p>=.135?2:p>=.045?1:0);
    setRoom(roomIndex(p));
    setDone(p>=.998);
    if(!settled)glide.current=requestAnimationFrame(follow);
  }

  function go(to:number){
    const el=viewport.current;
    if(!el)return;
    // Set the native destination once. The same camera damper handles both
    // direct selection and wheel input, so a gesture can take over immediately.
    el.scrollTo({top:(el.scrollHeight-el.clientHeight)*to,behavior:'instant'});
  }
  function finish(){enter();}
  return <AnimatePresence>
    {!open&&<motion.section ref={viewport} className="lake-welcome" tabIndex={0}
      aria-label="Welcome to Aryan’s portfolio"
      onScroll={e=>{
        const el=e.currentTarget;
        // Resize can emit scroll before ResizeObserver restores the old fraction.
        if(!range.current||el.scrollHeight-el.clientHeight!==range.current)return;
        const p=Math.max(0,Math.min(1,el.scrollTop/range.current));
        target.current=p;
        if(!glide.current){
          last.current=performance.now()-16;
          if(reduce)follow(performance.now());
          else glide.current=requestAnimationFrame(follow);
        }
      }}
      exit={reduce?{opacity:0}:{opacity:0,scale:1.045}} transition={{duration:reduce?0:.5}}>
      <div className="lake-stage" data-chapter={chapter.label}>
        <Lake room={index===4?room:-1} dark={mode==='dark'} progress={progress} attention={attention}/>
        <div className="lake-header">
          <div className="lake-brand"><Image src="/favicon.svg" alt="" width={34} height={34}/>Aryan Anand</div>
          <button type="button" className="lake-theme" onClick={()=>setMode(mode==='dark'?'light':'dark','scene')} aria-label={'Switch to '+(mode==='dark'?'light':'dark')+' mode'}>
            {mode==='dark'?<Sun/>:<Moon/>}
          </button>
          <button className="lake-skip" type="button" onClick={finish}>Skip to portfolio <ArrowUpRight/></button>
        </div>
        <div className="lake-story" aria-live="polite" aria-atomic="true">
          {index===4?<ContactRoom room={room} go={go}/>:<div key={chapter.label}>
            <p className="lake-kicker">{chapter.kicker}</p>
            <h1><span><b>{chapter.first}</b></span>{' '}<span><b>{chapter.second}<i>.</i></b></span></h1>
            <p className="lake-copy">{chapter.copy}</p>
          </div>}
        </div>
        <div className="lake-controls">
          <nav aria-label="Welcome chapters">
            {chapters.map(({label},i)=><button key={label} type="button"
              aria-current={index===i?'step':undefined} onClick={()=>go(stops[i])}>
              <span>0{i+1}</span>{label}
            </button>)}
          </nav>
          <div className="lake-next">
            {done?<button className="glow-action" type="button" onClick={finish}>
              Open portfolio <ArrowUpRight/>
            </button>:<span>Scroll to explore <ArrowDown/></span>}
          </div>
        </div>
        <div className="lake-progress" aria-hidden="true"/>
      </div>
    </motion.section>}
  </AnimatePresence>;
}
