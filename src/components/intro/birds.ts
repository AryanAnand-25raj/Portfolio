import { ease, rearDoor } from './camera-path';
import {
  Color, ConeGeometry, DoubleSide, Float32BufferAttribute, InstancedMesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, Scene, Shape, ShapeGeometry, SphereGeometry,
  TubeGeometry, CatmullRomCurve3, Vector3, type BufferGeometry, type PerspectiveCamera
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// One shared crane mesh. Local -Z is forward, with the wing hinges at ±.08.
function crane(){
  const parts:BufferGeometry[]=[];
  function tint(mesh:BufferGeometry,hex:number){
    const color=new Color(hex);
    const values=new Float32Array(mesh.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)color.toArray(values,i);
    mesh.setAttribute('color',new Float32BufferAttribute(values,3));
    parts.push(mesh);
  }
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,color:number,sweep=0){
    tint(new SphereGeometry(1,10,6).scale(w,h,d).rotateY(sweep).translate(x,y,z),color);
  }
  const snow=0xdad8c8,ink=0x242735;
  oval(0,0,0,.098,.095,.30,snow);
  const neck=new CatmullRomCurve3([new Vector3(0,0,-.17),new Vector3(0,.045,-.36),new Vector3(0,.037,-.56)]);
  tint(new TubeGeometry(neck,9,.029,7),ink);
  oval(0,.042,-.56,.046,.047,.07,snow);
  oval(0,.074,-.571,.033,.021,.041,0x9d3027);
  tint(new ConeGeometry(.024,.19,7).rotateX(-Math.PI/2).translate(0,.037,-.70),0xa28b61);
  for(const side of [-1,1]){
    oval(side*.032,0,.46,.011,.013,.31,ink);
    oval(side*.03,-.01,.225,.053,.039,.16,ink);
    oval(side*.31,.022,-.022,.319,.035,.148,snow,side*.11);
    oval(side*.595,.022,-.07,.244,.023,.108,0xbabdc0,-side*.12);
    for(let j=0;j<8;j++){
      oval(side*(.135+.058*j),.004,.092-.009*j,.069,.016,.149-.006*j,0xbfc1be,side*.30);
    }
    // Slotted black primaries spread backwards from the wrist.
    for(let j=0;j<9;j++){
      oval(side*(.795-.027*j),.013,-.074+.026*j,.226-.009*j,.011,.036,ink,side*(.04-.128*j));
    }
  }
  return mergeGeometries(parts);
}

export function wildlife(scene:Scene){
  const clock={value:0};
  const feathers=new MeshStandardMaterial({vertexColors:true,roughness:.79});
  feathers.onBeforeCompile=shader=>{
    shader.uniforms.flightTime=clock;
    shader.vertexShader='uniform float flightTime;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float id=float(gl_InstanceID);
      float beat=flightTime*(9.4+.6*sin(id))+id*4.71;
      float reach=max(0.,abs(position.x)-.08);
      float flap=smoothstep(-.62,.4,sin(flightTime*1.16+id*2.1));
      float angle=.105+flap*(.53*sin(beat-reach*.94)+.15*cos(beat)*reach);
      float a=angle*sign(position.x)*smoothstep(0.,.16,reach);
      mat2 bend=mat2(cos(a),sin(a),-sin(a),cos(a));
      objectNormal.xy=bend*objectNormal.xy;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.xy=bend*vec2(sign(position.x)*reach,position.y)
        +vec2(clamp(position.x,-.08,.08),0.);
      transformed.y+=.028*flap*sin(beat-1.4);
    `);
  };
  const flock=new InstancedMesh(crane(),feathers,11);
  flock.frustumCulled=false;
  const maple=new Shape();
  maple.moveTo(0,-.5);
  for(const [x,y] of [[-.75,-.45],[-.49,-.16],[-1,.12],[-.36,.15],[-.73,.83],[-.17,.39],[0,1.18],[.2,.4],[.74,.84],[.39,.14],[1,.13],[.49,-.16],[.76,-.45],[.04,-.48],[0,-1]])maple.lineTo(x,y);
  const leaves=new InstancedMesh(new ShapeGeometry(maple),new MeshBasicMaterial({side:DoubleSide}),68);
  leaves.frustumCulled=false;
  for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,new Color([0xd93119,0xf7772d,0x912016,0xaf1918][i%4]));
  scene.add(flock,leaves);
  const pivot=new Object3D();
  const fract=(value:number)=>value-Math.floor(value);
  return (t:number,p:number,cam:PerspectiveCamera,shift:number,shore:number)=>{
    const outside=cam.position.z<rearDoor+60;
    flock.visible=leaves.visible=cam.position.z>-385||outside;
    if(!leaves.visible)return;
    const emergence=outside?ease(rearDoor+60-cam.position.z,0,95):1;
    leaves.count=outside?16:68;
    clock.value=t;
    const lens=.975465/cam.zoom;
    const compact=1-ease(cam.aspect,.54,1.32);
    // Half a circuit apart so at least one group crosses the open sky.
    const path=.665-.021*t-.054*p;
    for(let i=0;i<flock.count;i++){
      const near=i<6;
      const j=near?i:i-6;
      const rank=Math.ceil(j/2),side=j%2?1:-1;
      const z=(outside?rearDoor-557:-525)-(near?0:175)-rank*13;
      const depth=cam.position.z-z;
      const u=fract(path+(near?0:.5))*1.58-.29
        +rank*(.05+.014*compact)+.009*Math.sin(i+t*.6);
      const v=(near?.228:.185)+compact*.049+side*rank*.022
        +.017*Math.sin(t*.58+i*.24)+.023*Math.cos(4*u);
      pivot.position.set(cam.position.x+(u-shift)*depth*cam.aspect*lens,cam.position.y+(shore-v)*depth*lens,z);
      pivot.rotation.set(-.12+.06*Math.sin(t*.84+i),.75+.24*Math.sin(t*.32+i*.3),.28*Math.sin(t*.72+i*.61));
      const span=(near?.035:.019)*(1-.36*compact)*(1+.14*Math.sin(i*53));
      pivot.scale.setScalar(span*depth*emergence);
      pivot.updateMatrix();flock.setMatrixAt(i,pivot.matrix);
    }
    flock.instanceMatrix.needsUpdate=true;
    for(let i=0;i<leaves.count;i++){
      const depth=65+fract(i*.618)*525;
      const u=fract(i*.34-t*.024+p*110/depth+.11*Math.sin(t*.4+i))*1.48-.24;
      const v=fract(i*.837+t*(.03+.025*fract(i*.33))+p*.09)*1.15-.15;
      pivot.position.set(cam.position.x+(u-shift)*depth*cam.aspect*.975,cam.position.y+(shore-v)*depth*.975,cam.position.z-depth);
      pivot.rotation.set(Math.sin(i+t*1.2),i+t*2,i+t*.82);
      pivot.scale.setScalar((.47+fract(i*.49)*.73)*emergence*(outside?.57:1));
      pivot.updateMatrix();leaves.setMatrixAt(i,pivot.matrix);
    }
    leaves.instanceMatrix.needsUpdate=true;
  };
}
