// World units. The torii stands at z=0. Every sliding doorway is 152 units
// farther down the same hall.
export const entrance=-430;
export const bay=152;
export const firstRoom=.45;
export const spacing=.08;
export const rearDoor=entrance-6*bay;
export const originals=['armory','tea','maple','silk','moon','desk'];
export const lakeEnd=308;
export const lakeHeight=38;
export const lakeDrift=-22;

// Native travel ends beyond the overlook. Complete the last part of the
// dissolve automatically so an almost invisible tour never covers Home.
export const scrollEnd=1.055;
export const homeArrival=1.092;
export function tourTarget(fraction:number){
  return fraction>=1 ? homeArrival : Math.max(0,fraction)*scrollEnd;
}
export function homeBlend(p:number){
  return ease(p,1.007,homeArrival);
}

function glide(t:number){
  const u=Math.min(1,Math.max(0,t));
  return u*u*u*(10+u*(-15+6*u));
}
export const roomStop=(i:number)=>firstRoom+i*spacing;
export const roomIndex=(p:number)=>Math.min(5,Math.max(0,Math.floor((p-firstRoom)/spacing+.34)));
export const ease=(p:number,start:number,end:number)=>{
  const t=Math.max(0,Math.min(1,(p-start)/(end-start)));
  return t*t*(3-2*t);
};
export const plate=(dark:boolean)=>'/assets/valley-'+(dark?'dusk':'dawn')+'-4k.webp';

// Frame-rate-independent, critically damped scroll response. A travel limit
// bounds the displacement after delayed frames without accumulating momentum.
export function advanceCamera(p:number,velocity:number,target:number,dt:number,reduced:boolean){
  const distance=target-p;
  if(reduced||Math.abs(distance)<.000018)return {p:target,velocity:0,settled:true};
  const indoors=ease(p,.31,.43);
  const exit=ease(p,.81,.86);
  const landing=ease(p,.965,1.035);
  const omega=1/(57+33*indoors+24*exit-38*landing);
  const decay=Math.exp(-dt*omega);
  const impulse=velocity-omega*distance;
  const delta=distance+(impulse*dt-distance)*decay;
  // A long fling should still show the opening doors and the lake. Allow
  // quicker catch-up on reverse jumps back into the gallery.
  const catchUp=.00034*ease(Math.abs(distance),.075,.46);
  const limit=.000178-.000096*indoors-.000018*exit+.000035*landing+
    catchUp*(distance>0?1-.72*exit:1);
  const speed=(velocity-omega*impulse*dt)*decay;
  const step=Math.min(limit*dt,Math.abs(delta),Math.abs(distance),.072-.037*indoors);
  return {
    p:p+(distance*delta>0?Math.sign(distance)*step:0),
    velocity:Math.max(-limit,Math.min(limit,speed)),
    settled:false
  };
}

export function cameraPath(p:number,aspect:number){
  const phone=1-ease(aspect,.58,1.28);
  const start=Math.max(335,210/aspect);
  // Hermite tangents keep velocity continuous through the gate and vestibule.
  const travel=(a:number,b:number,from:number,to:number,v0:number,v1:number)=>{
    const t=(p-a)/(b-a);
    return from+(to-from)*t*t*(3-2*t)+(b-a)*t*(1-t)*(v0*(1-t)-v1*t);
  };

  // The centre aisle is clear between x=-26 and x=26. Turn back to it
  // before passing a case, then turn to the next exhibit after the doors.
  const room=roomIndex(p);
  const step=Math.min(5,Math.max(0,Math.floor((p-firstRoom)/spacing)));
  const t=Math.max(0,(p-roomStop(step))/spacing);
  const walking=ease(t,.07,.93);
  const departing=step===5;
  const departure=(p-roomStop(5))/(1-roomStop(5));
  const approach=glide((p-.956)/(homeArrival-.956));
  const outside=glide((departure-.26)/.47);
  const arrival=entrance-34+24*phone;
  let z:number;
  if(p<.18)z=travel(0,.18,start,-45,-1600,-2420);
  else if(p<.32)z=travel(.18,.32,-45,entrance+105,-2420,-1330);
  else if(p<firstRoom)z=travel(.32,firstRoom,entrance+105,arrival,-1330,0);
  else if(!departing)z=arrival-bay*(step+walking);
  else {
    // Start and finish with zero speed and acceleration. A single curve
    // carries the eye over the threshold, with no handoff at the landing.
    const from=arrival-5*bay;
    z=from+(rearDoor-lakeEnd-from)*glide(departure)-34*approach;
  }

  const align=ease(p,.255,.377);
  const attention=departing?1-glide(departure/.31):1-ease(t,.12,.49)+ease(t,.68,.92);
  const look=ease(p,.349,.407)*attention;
  const flight=glide((departure-.45)/.55);
  const x=11*Math.sin(p*22)*(1-align)+9*look+lakeDrift*flight;
  const y=27+5*Math.sin(p*16)*(1-align)+4*align+
    (departing?0:.84*Math.sin(Math.PI*walking))+(lakeHeight-31)*flight-3*approach;
  const subjectZ=entrance-116-room*bay;
  // Lock the departing sightline to the initial viewing angle. Tracking
  // the case while walking past it would pull the camera back to the right.
  const yaw=look*(departing?Math.atan2(46,82+24*phone):Math.atan2(55-x,z-subjectZ));
  const portrait=aspect<=.95;
  const center=portrait?.5:.723;
  const height=portrait?.634:.518;
  const passage=ease(p,.36,.424)*(1-look)*(1-outside);
  const shift=.5+(.155-.125*phone)*(1-align)+look*(center-.5)+passage*(portrait?0:.135);
  const horizon=.605+.09*phone+align*(.515-.605-.09*phone)+look*(height-.515)
    +passage*(portrait?.085:0)+outside*.045-.046*approach;
  const distance=departing?Math.hypot(46,82+24*phone):Math.hypot(55-x,z-subjectZ);
  const width=portrait?.91:.495;
  const maxHeight=portrait?.435:.755;
  const fit=Math.min(width*aspect,maxHeight)*.975465*(distance-18)/68;
  const aisleZoom=portrait?.73:1;
  const zoom=1+((aisleZoom-1)*(1-look)+(Math.min(fit,1)-1)*look)*ease(p,.284,.394)*(1-outside);
  return {x,y,z,shift,horizon,yaw,look,phone,zoom,room,outside,flight};
}
