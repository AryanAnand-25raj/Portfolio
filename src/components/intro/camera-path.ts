// World units. The torii stands at z=0. Every sliding doorway is 152 units
// farther down the same hall. The perspective lens stays fixed for the tour.
export const entrance=-430;
export const bay=152;
export const firstRoom=.45;
export const spacing=.10;
export const stops=[0,.083,.181,.288,firstRoom];
export const roomStop=(i:number)=>firstRoom+i*spacing;
export const roomIndex=(p:number)=>Math.min(5,Math.max(0,Math.round((p-firstRoom)/spacing)));
export const ease=(p:number,start:number,end:number)=>{
  const t=Math.max(0,Math.min(1,(p-start)/(end-start)));
  return t*t*(3-2*t);
};
export const plate=(dark:boolean)=>'/assets/valley-'+(dark?'dusk':'dawn')+'-4k.webp';

// Frame-rate-independent, critically damped scroll response. A travel limit
// bounds the displacement after delayed frames without accumulating momentum.
export function advanceCamera(p:number,velocity:number,target:number,dt:number,reduced:boolean){
  const distance=target-p;
  if(reduced||Math.abs(distance)<.00015)return {p:target,velocity:0,settled:true};
  const indoors=ease(p,.31,.43);
  const omega=1/(57+22*indoors);
  const decay=Math.exp(-dt*omega);
  const impulse=velocity-omega*distance;
  const delta=distance+(impulse*dt-distance)*decay;
  const limit=.000178-.000074*indoors+.00046*ease(Math.abs(distance),.072,.47);
  const speed=(velocity-omega*impulse*dt)*decay;
  const step=Math.min(limit*dt,Math.abs(delta),Math.abs(distance),.072-.037*indoors);
  return {
    p:p+(distance*delta>0?Math.sign(distance)*step:0),
    velocity:Math.max(-limit,Math.min(limit,speed)),
    settled:false
  };
}

export function cameraPath(p:number,aspect:number,attention=1){
  const phone=1-ease(aspect,.58,1.28);
  const start=Math.max(335,210/aspect);
  // Hermite tangents keep velocity continuous through the gate and vestibule.
  const travel=(a:number,b:number,from:number,to:number,v0:number,v1:number)=>{
    const t=(p-a)/(b-a);
    return from+(to-from)*t*t*(3-2*t)+(b-a)*t*(1-t)*(v0*(1-t)-v1*t);
  };
  // On tall screens leave room above the helmet and below the plinth for controls.
  const arrival=entrance-34+24*phone;
  // Most wheel steps and short swipes finish a little past the marked stop.
  // Keep tracking the subject there, reserving the middle of each bay for
  // the turn through the doorway. Keep a small continuous drift at the stops.
  const raw=Math.max(0,Math.min(5,(p-firstRoom)/spacing));
  const fraction=raw-Math.floor(raw);
  const phase=Math.floor(raw)+.16*fraction+.84*ease(fraction,.20,.80);
  // A continuous periodic station weight keeps both angular velocity and
  // acceleration continuous at the room boundaries, even in reverse.
  const cycle=Math.PI*2*Math.max(0,Math.min(5,phase));
  const station=.5+.5*Math.cos(cycle);
  // Keep a gentle tracking arc across the subject, then turn toward the
  // next door. Both derivatives vanish at the middle of the passage.
  const look=attention*(p<firstRoom?ease(p,.363,.427):station**1.35);
  const arc=attention*Math.sin(cycle)*station;
  let z:number;
  if(p<.18)z=travel(0,.18,start,-45,-1600,-2420);
  else if(p<.32)z=travel(.18,.32,-45,entrance+105,-2420,-1330);
  else if(p<firstRoom)z=travel(.32,firstRoom,entrance+105,arrival,-1330,-152);
  else if(p<.95)z=arrival-bay*(phase-.375*Math.sin(cycle)/(2*Math.PI));
  else z=travel(.95,1,arrival-5*bay,arrival-5*bay-5,-152,0);

  const align=ease(p,.255,.377);
  const x=11*Math.sin(p*22)*(1-align)+look*9+arc*5.5;
  const y=27+5*Math.sin(p*16)*(1-align)+look*4+.46*arc;
  // Lens shift keeps the display clear of the text without leaning the room
  // or changing focal length. Turn back to the aisle before each threshold.
  const shift=.5+(.155-.125*phone)*(1-align)+look*.194*(1-phone);
  const horizon=.605+.09*phone-align*(.09+.065*phone)+look*(.003+.070*phone);
  const subjectZ=entrance-116-Math.round(phase)*bay;
  const yaw=look*Math.atan2(55-x,z-subjectZ);
  // On very tall phones the screen width, rather than its height, limits
  // the lens. Reserve room on both sides during the tracking arc.
  const roomZoom=Math.min(1-.164*phone,1.64*aspect);
  const zoom=1-(1-roomZoom)*ease(p,.284,.394);
  return {x,y,z,shift,horizon,yaw,look,phone,zoom};
}
