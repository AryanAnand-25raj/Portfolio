import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, Group,
  Points, ShaderMaterial, type MeshStandardMaterial
} from 'three';
import {type Build, cedar, ink} from './joinery';
import {sculpt,position,type Tools} from './sculpt';
import {armor} from './armor';
import {maple,tea} from './garden';
import {crane,desk,flights,moon,silk} from './atelier';

export const palettes=[
  [0x804731,0xffb573],[0x484a3f,0xffdfa8],[0x844732,0xffb27b],
  [0x503438,0xffcd9a],[0x303843,0xa7cfff],[0x73452b,0xffbf82]
];

// A sparse shaft of dust catching light from the side screens. Particle
// positions use room space so they also have parallax in the mirrored view.
function dust(parent:Group,index:number){
  const geometry=new BufferGeometry();
  const positions=[];
  for(let i=0;i<72;i++){
    positions.push(68*Math.sin(i*24.18+index),29*Math.sin(i*2.78),10+(i*17)%41);
  }
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  const clock={value:0};
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{clock,tint:{value:new Color(palettes[index][1])}},
    vertexShader:`
      uniform float clock;
      varying float glow;
      void main(){
        vec3 p=position;
        p.x+=2.*sin(clock*.25+p.y);
        p.y+=4.*sin(clock*.21+p.z);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        glow=.24*smoothstep(8.,40.,-eye.z)*pow(.5+.5*sin(clock*.83+p.x),3.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(145./max(-eye.z,1.),1.5,5.);
      }`,
    fragmentShader:`
      uniform vec3 tint;
      varying float glow;
      void main(){
        gl_FragColor=vec4(tint,glow*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));
      }`
  });
  parent.add(new Points(geometry,material));
  return (t:number)=>{clock.value=t;};
}

// Two translucent convection plumes rise from the tetsubin. Their points
// are in the same space as the kettle so they also appear in the floor.
function steam(parent:Group){
  const clock={value:0};
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(
    Array.from({length:36},(_,i)=>[i/36,Math.sin(i*3.27),Math.cos(i*1.71)]).flat(),3));
  const material=new ShaderMaterial({
    transparent:true,blending:AdditiveBlending,depthWrite:false,uniforms:{clock},
    vertexShader:`
      uniform float clock;
      varying float fog;
      void main(){
        float t=fract(position.x+clock*.19);
        vec3 p=vec3(-3.83,25.,1.33);
        p.y+=t*13.;
        p.x+=t*(sin(t*9.-clock*1.5)+position.y*1.4);
        p.z+=position.z*t;
        vec4 view=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp((1300.+t*2900.)/max(1.,-view.z),2.,72.);
        fog=.061*sin(t*3.14159)*(1.-smoothstep(.62,1.,t));
      }`,
    fragmentShader:`
      varying float fog;
      void main(){
        vec2 r=gl_PointCoord-.5;
        gl_FragColor=vec4(.78,.85,.92,fog*exp(-dot(r,r)*19.));
      }`
  });
  const plume=new Points(geometry,material);
  plume.frustumCulled=false;
  parent.add(plume);
  return (t:number)=>{clock.value=t;};
}

// Return walls, folding screens and window reveals. The lamp housing projects
// in front of the art, so the glow and grille move independently of the wall.
function surround(a:Tools,index:number){
  const {sheet,panel}=a;
  const floor=[1051,872,1068,1075,1135,1170][index];
  const window=index===1||index===4;
  const folded=index===0||index===5;
  sheet(window?'sky':'screen',120,96,(u,v)=>{
    const x=u*1254,y=v*floor;
    const fold=folded?29*Math.abs(2*((u*(index?4:6))%1)-1):0;
    const edge=Math.max(0,Math.abs(x-627)-527);
    const radius=Math.hypot(x-620,y-(index===1?432:594));
    const ring=window?Math.exp(-(((radius-(index===1?364:483))/23)**2))*55:0;
    // Keep the lining close behind fine silhouettes, while leaving the
    // outer recess deep. This reduces edge separation on oblique views.
    const inside=(cx:number,cy:number,w:number,h:number)=>
      1-Math.min(1,Math.max(0,(Math.hypot((x-cx)/w,(y-cy)/h)-.86)*3));
    let relief=0;
    if(index===0)relief=136*inside(628,469,241,547);
    if(index===1)relief=174*inside(690,727,228,256);
    if(index===2)relief=155*inside(604,470,628,446);
    if(index===3)relief=139*inside(620,550,503,510);
    if(index===5)relief=94*inside(1054,524,126,280);
    return [x,y,-224+fold+edge*2+ring+relief];
  });
  sheet('lacquer',72,20,(u,v)=>[1254*u,floor+(1254-floor)*v,-225+514*v]);
  const [l,t,r,b]=[[94,78,182,202],[104,36,248,245],[100,20,217,178],
    [58,50,207,212],[83,117,206,260],[34,278,266,732]][index];
  const z=index===5?-2:98;
  if(index!==5)a.rod('steel',[(l+r)/2,0,z-34],[(l+r)/2,t,z-34],2);
  panel('lamp',l,t,r,b,z,Math.min(126,r-l),4);
}

export function exhibit(build:Build,parent:Group,index:number,material:MeshStandardMaterial){
  const {root,part:p,bake}=build(parent,55,32,-116);
  root.rotation.y=-.46;
  const art=sculpt(root,material);
  art.group.scale.y=.94;
  art.group.position.y=-27.6;
  surround(art,index);
  if(index===0)armor(art);
  if(index===1)tea(art);
  if(index===2)maple(art);
  if(index===3)silk(art);
  if(index===4)moon(art);
  if(index===5)desk(art);
  art.bake();
  const mobile=index===4?flights.map(([x,y,z],i)=>{
    const fold=sculpt(art.group,material,position(x,y,z));
    crane(fold,i);
    return fold.bake();
  }):[];
  p('box','wood',ink,0,0,-14,62,61,1.3);
  for(const s of [-1,1]){
    p('box','wood',0x50352a,30*s,0,0,2.6,64,23);
    p('box','wood',cedar,30.4*s,0,11.4,2.4,64,.9);
    p('box','wood',ink,28.95*s,0,10.6,.42,63,1.1);
    for(const y of [-29,28])p('box','metal',0x675340,s*30.4,y,11.93,2.5,.67,.28);
  }
  for(const y of [30,-30]){
    p('box','wood',0x4d3226,0,y,0,62,2.4,26);
    p('box','wood',cedar,0,y+.7,12.6,63,.57,1.1);
  }
  p('box','wood',ink,0,-31,2,65,2,31);
  p('box','wood',0x644331,0,-28.55,3,61,1.09,34);
  p('box','wood',ink,0,31,9,65,2,11);
  p('box','wood',ink,0,-26.6,0,57,4.7,26);
  p('box','metal',0x957143,0,-24.7,13.1,56,.15,.18);
  bake();
  const drift=dust(root,index);
  const rise=index===1?steam(art.group):null;
  return (t:number,phone:number,night:number)=>{
    // The two aspect-ratio paths stand at different distances. Register
    // the art to that viewing axis once per layout, never to the live eye.
    root.rotation.y=-Math.atan2(46,82+24*phone);
    art.group.scale.z=Math.hypot(46,82+24*phone)/96;
    drift(t);
    rise?.(t);
    if(index===2)art.group.rotation.y=(.006-.002*night)*Math.sin(t*.64);
    mobile.forEach((bird,i)=>{
      bird.rotation.y=.095*Math.sin(t*.45+i);
      bird.rotation.z=.036*Math.cos(t*.67+2*i);
    });
  };
}
