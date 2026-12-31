import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh,
  Color, MeshStandardMaterial, PointLight, SpotLight, type Scene, TextureLoader, LoadingManager
} from 'three';
import { bay, ease, entrance, rearDoor, type cameraPath } from './camera-path';
import { exhibit, palettes } from './exhibits';
import { type Build, cedar, gold, ink, red, workshop } from './joinery';

import {craftMaterials} from './sculpt';

const sides=[-1,1];
const slate=0x343945;

// Curved tile courses over a hipped roof. Each course narrows towards
// the ridge, while the outer corners sweep upwards.
function roof(build:Build,parent:Group,w:number,d:number,h:number,y:number,z:number){
  const {root,beam,part,bake}=build(parent,0,y,z);
  const positions:number[]=[],indices:number[]=[];
  const steps=12;
  const tile=new MeshStandardMaterial({color:slate,roughness:.68,metalness:.23,side:DoubleSide});
  const point=(side:number,u:number,t:number):[number,number,number]=>{
    const a=w*(1-.52*t),b=d*(1-.98*t);
    const lift=h*(t*t*.65+.35*t)+Math.pow(Math.abs(u),5)*h*.27*(1-t);
    return side%2?[side===1?a:-a,lift,b*u]:[a*u,lift,side===0?b:-b];
  };
  for(let side=0;side<4;side++){
    const n=side%2?24:54;
    for(let i=0;i<=n;i++){
      const u=i*2/n-1;
      for(let j=0;j<=steps;j++){
        const t=j/steps,k=positions.length/3;
        const here=point(side,u,t);
        positions.push(...here);
        if(i&&j)indices.push(k,k-1,k-steps-1,k-steps-1,k-1,k-steps-2);
        if(j%3===0&&j>0)beam(i===0?gold:0x565767,...point(side,u,t-3/steps),...here,i===0?1.2:.58,'metal');
        if(i&&j===0){
          const prev=point(side,u-2/n,0);
          beam(ink,...prev,...here,3.3,'wood',true);
          beam(gold,prev[0],prev[1]+1,prev[2]*1.021,here[0],here[1]+1,here[2]*1.021,.48,'metal');
          if(side===0)part('post','wood',cedar,here[0],here[1]-2,here[2]-9,.86,18,.86,0,0,Math.PI/2);
        }
      }
    }
  }
  const surface=new BufferGeometry();
  surface.setAttribute('position',new Float32BufferAttribute(positions,3));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  root.add(new Mesh(surface,tile));
  beam(slate,-w*.51,h,0,w*.51,h,0,2.4);
  for(const s of sides){
    part('ball','metal',gold,w*.5*s,h+2,0,2.4,2.4,2.4);
    part('cone','metal',gold,w*.5*s,h+6,0,1.35,6,1.35);
  }
  bake();
}

function facade(build:Build,parent:Group){
  const {part:p,root,bake}=build(parent,0,0,entrance);
  roof(build,root,151,87,32,74,-45);
  roof(build,root,107,66,38,121,-47);
  p('box','wood',cedar,0,94,-50,158,52,84);
  p('box','wood',ink,0,102,-3,171,3,17);
  p('box','wood',ink,0,71,-49,245,5,152);
  for(let i=-4;i<4;i++){
    const x=i*19+9.5;
    p('box','screen',0xb98965,x,111,-7,17,15,1);
    for(let j=-2;j<=2;j++)p('box','wood',ink,x+j*3,111,-6,.57,16,1);
    for(let j=-1;j<=1;j++)p('box','wood',ink,x,111+j*4,-5.8,18,.56,1);
    p('post','wood',red,i*19,111,-4,1.15,18,1.15);
  }
  for(const s of sides){
    for(const x of [32,64,99]){
      p('post','wood',red,s*x,35,24,2.4,70,2.4);
      for(const y of [3,62,68])p('post','metal',gold,s*x,y,24,2.76,1,2.76);
      for(let i=0;i<3;i++)p('box','wood',cedar,s*x,64+i*2,24,7+i*4,2.1,8+5*i);
    }
    p('box','wood',cedar,s*79,35,-6,106,70,6);
    p('box','screen',0xbe8658,s*68,34,-1,68,45,1);
    for(let i=0;i<21;i++)p('box','wood',ink,s*(34+i*3.4),34,0,.89,46,1.2);
    for(let i=0;i<9;i++)p('box','wood',ink,s*68,12+5.5*i,0,69,.85,1.2);
    for(let i=0;i<8;i++){
      p('post','wood',red,s*(30+11*i),7,56,1.07,14,1.07);
      p('ball','metal',gold,s*(30+11*i),14,56,1.29,1.6,1.29);
    }
    for(const y of [5,12])p('box','wood',red,68*s,y,56,82,1.4,1.7);
    p('box','wood',ink,110*s,32,-61,18,66,122);
  }
  p('box','wood',ink,0,66,23,218,4,6);
  p('box','metal',gold,0,64,26,214,.55,.5);
  p('box','wood',cedar,0,65,0,256,12,5);
  return bake();
}

function lantern(build:Build,parent:Group,x:number,z:number){
  const lamp=build(parent,x,65,z);
  const p=lamp.part;
  p('post','metal',ink,0,-4,0,.12,8,.12);
  p('box','paper',0xe89752,0,-13,0,6.4,10,6.4);
  for(const y of [-8,-18]){
    p('box','wood',ink,0,y,0,7.7,.66,7.7);
    p('box','wood',cedar,0,y+.4,0,7.2,.21,7.2);
  }
  for(const s of sides){
    for(const k of [-3.26,-1.42,1.42,3.26]){
      const width=Math.abs(k)>2?.36:.11;
      p('box','wood',ink,k,-13,s*3.25,width,10,width);
      p('box','wood',ink,s*3.25,-13,k,width,10,width);
    }
    for(const y of [-9,-10,-15.7,-17]){
      p('box','wood',ink,0,y,s*3.3,6.6,.13,.17);
      p('box','wood',ink,s*3.3,y,0,.17,.13,6.6);
    }
  }
  return lamp.bake();
}

function doorway(build:Build,parent:Group,accent:number,index:number){
  return sides.map(s=>{
    const door=build(parent);
    const p=door.part;
    p('box','wood',accent,0,32,0,26,64,1.5);
    p('box','screen',0xb57b58,0,36,1,23,47,.45);
    const columns=[8,6,4,8,6,5,4][index],rows=[10,4,8,5,6,9,4][index];
    for(let i=0;i<=columns;i++)p('box','wood',ink,22.6*(i/columns-.5),36,1.4,.45,48,.4);
    for(let i=0;i<=rows;i++)p('box','wood',ink,0,12.5+i*47/rows,1.5,24,.49,.48);
    if(index===2||index===3||index===6){
      for(let j=0;j<rows;j++)for(let k=0;k<columns;k++){
        const x=22.6*(k/columns-.5),y=12.5+j*47/rows;
        const up=(j+k)%2===0;
        door.beam(accent,x,up?y:y+47/rows,1.58,x+22.6/columns,up?y+47/rows:y,1.58,.21,'wood',true);
      }
    }
    for(const edge of sides)p('box','metal',gold,edge*12.35,32,1,.22,63,.4);
    for(const y of [5,11,61])p('box','metal',gold,0,y,1,25,.42,.4);
    p('box','wood',ink,-s*10,27,2,3,12,.8);
    p('post','metal',gold,-s*10,27,2.9,.57,9,.57);
    return door.bake();
  });
}

function hall(build:Build,house:Group,index:number,material:()=>MeshStandardMaterial){
  const z=entrance-index*bay;
  const {part:p,bake,root}=build(house,0,0,z);
  const [accent]=palettes[index];
  const last=index===palettes.length-1;
  // The closed shoji fully occludes the following hall. Keep the portal
  // separate so hidden rooms cost no draw calls in either camera pass.
  const portal=new Group();
  portal.position.z=z;
  house.add(portal);
  const doors=doorway(build,portal,accent,index);
  const lamps=sides.map(s=>lantern(build,index===0?portal:root,(index===0?35:87)*s,index===0?32:-97));
  // The entrance needs the sliding frame, but loading and sculpting the
  // exhibit can wait until after the first frame.
  let display:ReturnType<typeof exhibit>|undefined;
  const prepare=()=>display??=exhibit(build,root,index,material());
  p('box','wood',0x462a24,0,71,-76,214,3,152);
  for(let i=-10;i<=10;i++)p('box','wood',ink,i*10,68,-76,1.35,3,152);
  for(let i=0;i<6;i++)p('box','wood',cedar,0,65,-i*26,211,5,4);
  for(const s of sides){
    if(index>0)p('box','wood',accent,66*s,34,-2,80,68,2);
    p('box','wood',ink,106*s,35,-76,3,70,154);
    for(let j=0;j<4;j++){
      const a=-19-38*j;
      p('box','wood',accent,104*s,33,a,2,60,36);
      p('box','screen',0x784e38,102*s,35,a,1,42,30);
      for(let k=-3;k<=3;k++){
        p('box','wood',ink,101*s,35,a+k*4.7,1,43,.8);
        p('box','wood',ink,101*s,35+k*6.8,a,1,.7,32);
      }
      p('post','wood',cedar,97*s,33,a+17,2.5,66,2.5);
      p('post','metal',gold,97*s,5,a+17,2.8,1.25,2.8);
    }
    p('box','wood',accent,66*s,34,-149,80,68,3);
    // Different rhythms of light and dark timber in each room. The return
    // walls are visible as the camera turns from the exhibit to the doors.
    const count=[25,12,9,18,7,15][index];
    for(let j=0;j<count;j++){
      const x=s*(30+j*65/count);
      if(index===1||index===4)p('box','screen',accent,x,36,-147,48/count,39,.55);
      p('box','wood',ink,x,34,-146,.83,65,1);
      if(index===3)p('box','wood',j%2?0x4e2737:0x7c4842,x,38,-145,2.45,39,1.2);
    }
    if(index===2||index===5){
      for(let j=0;j<6;j++)p('box','wood',ink,s*62,15+j*8,-145,68,.72,1);
    }
    for(const x of [26,91]){
      p('post','wood',cedar,s*x,33,-142,2,66,2);
      for(const y of [3,59])p('post','metal',gold,s*x,y,-142,2.2,1.5,2.2);
    }
    p('post','wood',ink,s*27.5,33,2,1.7,66,1.7);
    p('box','wood',ink,66*s,6,-145,79,11,3);
    p('box','metal',gold,66*s,12,-144,79,.54,2);
  }
  p('box','wood',accent,0,65,-149,211,8,4);
  const exit=last?doorway(build,root,cedar,index+1):[];
  for(const panel of exit)panel.position.z=-bay;
  // Layered lintels, recessed ceiling coffers and bronze nail covers.
  for(let j=0;j<4;j++){
    p('box','wood',cedar,0,61+j*1.4,-145+j*1.8,210,1,2);
    p('box','wood',cedar,0,62,-25-j*34,210,1.75,3.85);
  }
  for(const s of sides)for(const x of [27,91]){
    for(let j=0;j<4;j++){
      p('box','wood',cedar,s*x,57+1.35*j,-141,6+2.1*j,1.21,5+j*1.28);
      p('ball','brass',gold,s*x,57+1.35*j,-138+j*.64,.31,.31,.2);
    }
  }
  bake();
  return {prepare,update(eye:number,t:number,phone:number,night:number){
    const distance=eye-z;
    portal.visible=(index===0||distance<bay+94)&&distance>-6;
    root.visible=distance<94&&distance>-bay-4;
    if(!root.visible&&!portal.visible)return;
    const open=ease(91-distance,0,76);
    doors.forEach((door,i)=>{door.position.x=sides[i]*(13+26*open);});
    for(let i=0;i<exit.length;i++)exit[i].position.x=sides[i]*(13+26*ease(91-distance-bay,0,76));
    if(!root.visible&&index!==0)return;
    lamps.forEach((lamp,i)=>{lamp.rotation.z=.056*Math.sin(t*1.28+index+i);});
    if(root.visible)prepare()(t,phone,night);
  }};
}

// The rear threshold opens onto a timber landing over the water.
function landing(build:Build,house:Group){
  const {root,part,bake}=build(house,0,0,rearDoor);
  for(const side of sides){
    for(let i=0;i<5;i++){
      const z=-12-i*23;
      part('post','wood',cedar,side*34,8,z,1.55,16,1.55);
      part('post','brass',gold,side*34,16,z,1.8,1.3,1.8);
      for(const y of [2,10])part('post','metal',ink,side*34,y,z,1.7,1,1.7);
      if(i%2===0){
        part('box','wood',ink,side*34,17,z,7,1,7);
        part('box','paper',0xffcd87,side*34,21,z,5,7,5);
        for(const dx of sides)for(const dz of sides)
          part('box','wood',ink,side*34+dx*2.55,21,z+dz*2.55,.44,7,.44);
        part('box','wood',ink,side*34,25,z,7.5,1,7.5);
        part('cone','metal',ink,side*34,27,z,5,3,5);
        part('ball','brass',gold,side*34,29,z,.78,1,.78);
      }
    }
    for(const y of [6,13])part('box','wood',red,side*34,y,-58,2,1.4,96);
    part('box','brass',gold,side*34,13.77,-58,1.9,.14,96);
  }
  bake();
  return root;
}

export function residence(scene:Scene,loader:TextureLoader,redraw:()=>void){
  const {build,dispose,oak,light}=workshop(loader);
  const house=new Group();
  scene.add(house);
  const exterior=facade(build,house);
  const deck=landing(build,house);
  let art:ReturnType<typeof craftMaterials>|undefined;
  const gallery=()=>art??=craftMaterials(new TextureLoader(new LoadingManager(redraw)));
  const halls=palettes.map((_,i)=>hall(build,house,i,()=>gallery().materials[i]));
  let pending=0;
  function prepareNext(){
    halls[pending++]?.prepare();
    return pending<halls.length;
  }
  const key=new PointLight(0xffb672,0,138);
  const fill=new PointLight(0xffb672,0,125);
  const moonlight=new Color(0x8eaad4),lantern=new Color(0xffd9ae);
  const spot=new SpotLight(0xfff3e4,0,150,.82,.75,2);
  spot.castShadow=true;
  const size=matchMedia('(max-width: 800px)').matches?512:1024;
  spot.shadow.mapSize.set(size,size);
  spot.shadow.camera.near=9;
  spot.shadow.bias=-.00028;
  spot.shadow.normalBias=.055;
  spot.shadow.radius=2;
  scene.add(key,fill,spot,spot.target);
  return {oak,prepareNext,dispose(){art?.dispose();dispose();spot.dispose();},update({z,phone}:ReturnType<typeof cameraPath>,t:number,night:number){
    if(art){art.clock.value=t;art.nightMode.value=night;}
    light(night);
    exterior.visible=z>entrance-10;
    deck.visible=z<rearDoor+94;
    for(const hall of halls)hall.update(z,t,phone,night);
    const phase=Math.max(0,Math.min(halls.length-1,(entrance-z-34+24*phone)/bay));
    const i=Math.floor(phase);
    key.color.setHex(palettes[i][1]);
    fill.color.setHex(palettes[Math.min(i+1,halls.length-1)][1]);
    key.color.lerp(fill.color,phase-i);
    fill.color.setHex(0xffe4be).lerp(moonlight,night);
    spot.color.setHex(0xfff3e4).lerp(lantern,night);
    const roomZ=entrance-phase*bay;
    key.position.set(32,47,roomZ-101);
    fill.position.set(-61,36,roomZ-96);
    key.intensity=(435+245*night)*(1+.016*Math.sin(2*t));
    fill.intensity=1900-1150*night;
    spot.position.set(34,60,roomZ-79);
    spot.target.position.set(55,23,roomZ-116);
    spot.intensity=(4750-900*night)*ease(entrance+105-z,0,116);
  }};
}
