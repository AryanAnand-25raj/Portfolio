import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, TubeGeometry, CatmullRomCurve3,
  ExtrudeGeometry, HemisphereLight, Mesh, MeshStandardMaterial, Vector3, PointLight,
  Scene, Shape, SphereGeometry, type BufferGeometry, Sprite, SpriteMaterial, AdditiveBlending
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function buildGate(scene:Scene){
  const grain=document.createElement('canvas');
  grain.width=grain.height=256;
  const ctx=grain.getContext('2d')!;
  const grainData=ctx.createImageData(256,256);
  for(let i=0;i<256*256;i++){
    const u=i%256, v=i>>8;
    const vein=Math.sin(u*.72+Math.sin(v*.042+u*.02)*1.7);
    const value=111+vein*37+Math.random()*74+Math.sin(u*.27)*24+Math.sin(u*.16+v*.03)*19;
    grainData.data.set([value,value,value,255],4*i);
  }
  ctx.putImageData(grainData,0,0);
  const texture=new CanvasTexture(grain);
  const wood=new MeshStandardMaterial({color:0xbb2914,roughness:.98,roughnessMap:texture,bumpMap:texture,bumpScale:.55,map:texture});
  const stone=document.createElement('canvas');
  stone.width=stone.height=256;
  const stoneCtx=stone.getContext('2d')!;
  const mineral=stoneCtx.createImageData(256,256);
  for(let i=0;i<256*256;i++){
    const value=72+Math.random()*165+Math.sin(i*.024)*24;
    mineral.data.set([value,value,value,255],4*i);
  }
  stoneCtx.putImageData(mineral,0,0);
  const rock=new CanvasTexture(stone);
  const slate=new MeshStandardMaterial({color:0x283039,roughness:.87,metalness:.18,map:rock,bumpMap:rock,bumpScale:.32});
  const brass=new MeshStandardMaterial({color:0xe3a04d,metalness:.64,roughness:.3});
  const paper=new MeshStandardMaterial({color:0xff9d47,emissive:0xff6712});
  function part(geometry:BufferGeometry,mat:MeshStandardMaterial,x:number,y:number,z=0){
    const mesh=new Mesh(geometry,mat);
    mesh.position.set(x,y,z);
    scene.add(mesh);
    return mesh;
  }
  for(const s of [-1,1]){
    const post=(y:number,r:number,h:number,mat=slate)=>{
      part(new CylinderGeometry(r,r+(h>50?1:0),h,48),mat,s*(44-y*.052),y).rotation.z=s*.052;
    };
    post(54,5.1,108,wood);
    post(10,6.4,22);
    post(3,7.8,6);
    post(20,6.7,1.25,brass);
    post(100,7,5);
    post(97,6,.95,brass);
    post(16.7,6.6,.42,brass);
    post(6.8,6.9,.75,brass);
    post(94,5.6,.48,brass);
    for(const y of [12,100]){
      for(let i=0;i<10;i++){
        const angle=i*Math.PI/5;
        part(new SphereGeometry(.54,8,6),brass,s*(44-y*.052)+6.55*Math.cos(angle),y,6.55*Math.sin(angle));
      }
    }
    const x=s*28;
    part(new CylinderGeometry(.48,.48,11),slate,x,73,4);
    part(new SphereGeometry(3.3,32,20),paper,x,64,4).scale.y=1.38;
    for(const y of [60,68])part(new CylinderGeometry(2.5,2.5,1.4),slate,x,y,4);
    for(const y of [62,64,66])part(new CylinderGeometry(3.35,3.35,.21),brass,x,y,4);
    part(new BoxGeometry(3,11,9),slate,s*52,82,0);
  }
  part(new BoxGeometry(126,6,9),wood,0,81,2);
  part(new BoxGeometry(115,6,11),wood,0,105);
  part(new BoxGeometry(12,18,6),wood,0,93);
  part(new BoxGeometry(10,16,2),brass,0,93,5);
  part(new BoxGeometry(8,14,2),slate,0,93,6);
  for(const side of [-1,1]){
    part(new BoxGeometry(.82,8,.65),brass,side*1.27,93,7).rotation.z=side*.31;
    part(new BoxGeometry(2.8,6.3,10),brass,side*61.7,81,2);
    part(new BoxGeometry(3.3,6.6,10.3),slate,side*60.2,81,2);
  }
  part(new BoxGeometry(3,.65,.8),brass,0,92,7);
  const roof=new Shape();
  roof.moveTo(-78,121);roof.quadraticCurveTo(0,104,78,121);
  roof.lineTo(68,111);roof.quadraticCurveTo(0,102,-68,111);roof.closePath();
  part(new ExtrudeGeometry(roof,{depth:14,bevelSize:.8,bevelThickness:.75,bevelSegments:4}),slate,0,0,-7);
  const lip=new CatmullRomCurve3(Array.from({length:39},(_,i)=>{
    const x=(i-19)*4;
    return new Vector3(x,111+x*x*.00139,7.8);
  }));
  part(new TubeGeometry(lip,76,.44,6,false),brass,0,0);
  // Braided rope, brass fittings and suspended folded paper ornaments.
  const rope=(x:number)=>new Vector3(x,69+x*x*.0055,6);
  const curve=new CatmullRomCurve3(Array.from({length:19},(_,i)=>rope(i*4-36)));
  part(new TubeGeometry(curve,80,.64,8,false),brass,0,0);
  const silk=new MeshStandardMaterial({color:0xffe4bb});
  for(let x=-21;x<=21;x+=7){
    for(let j=0;j<4;j++){
      part(new BoxGeometry(1.3,1.8,.16),silk,x+(j%2)*.65,rope(x).y-1.3-j*1.45,6).rotation.z=j%2?-.38:.38;
    }
  }

  const glow=document.createElement('canvas');
  glow.width=glow.height=128;
  const light=glow.getContext('2d')!;
  const gradient=light.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.18,.52],[.43,.13],[1,0]])gradient.addColorStop(p,'rgba(255,143,55,'+a+')');
  light.fillStyle=gradient;light.fillRect(0,0,128,128);
  const halo=new CanvasTexture(glow);
  const bloom=new SpriteMaterial({map:halo,transparent:true,blending:AdditiveBlending,depthWrite:false});
  const lamp=(x:number,y:number,z:number)=>{
    const sprite=new Sprite(bloom);
    sprite.position.set(x,y,z+5);
    sprite.scale.setScalar(42);
    scene.add(sprite);
  };
  for(const side of [-1,1]){
    lamp(side*28,64,4);
    const warm=new PointLight(0xff8033,440,53);
    warm.position.set(side*28,64,7);
    scene.add(warm);
    // Stone lanterns on either side of the path beyond the gate.
    for(let i=0;i<4;i++){
      const x=side*57,z=-65-i*92;
      part(new CylinderGeometry(4,7,20,8),slate,x,10,z);
      for(const y of [3,17,21,31])part(new BoxGeometry(14,2,14),slate,x,y,z);
      part(new BoxGeometry(9,9,9),paper,x,26,z);
      for(const a of [-5,5])for(const b of [-5,5])part(new BoxGeometry(1.5,10,1.5),slate,x+a,26,z+b);
      for(const j of [-2,0,2]){
        part(new BoxGeometry(.22,9,.22),slate,x+j,26,z+4.6);
        part(new BoxGeometry(9,.24,.24),slate,x,26+j,z+4.6);
      }
      // Tapered cap, stepped eaves and bronze finial.
      part(new CylinderGeometry(11.4,14,1.2,4),slate,x,32.4,z).rotation.y=Math.PI/4;
      part(new CylinderGeometry(8,11.4,1.25,4),slate,x,33.6,z).rotation.y=Math.PI/4;
      part(new CylinderGeometry(2,8,5.2,4),slate,x,36.8,z).rotation.y=Math.PI/4;
      part(new CylinderGeometry(2.1,2.4,.8,8),brass,x,39.6,z);
      part(new SphereGeometry(1.48,12,8),brass,x,41.2,z);
      part(new CylinderGeometry(.15,.62,2.4,8),brass,x,43.2,z);
      part(new BoxGeometry(14.25,.4,14.25),brass,x,20.5,z);
      lamp(x,26,z+1);
    }
  }
  const sky=new HemisphereLight(0xfff4dd,0x7c8394);
  const dusk=new Color(0xfadccf);
  scene.add(sky);
  const rim=new DirectionalLight(0xffb485,3.6);
  rim.position.set(90,65,-35);
  const key=new DirectionalLight(0xffd9bf);
  key.position.set(-65,100,65);
  scene.add(key,rim);
  // Batch fixed architectural details by finish, including the reflected pass.
  for(const material of [wood,brass,slate,paper,silk]){
    const meshes=scene.children.filter((node):node is Mesh=>node instanceof Mesh && node.material===material);
    const shapes=meshes.map(mesh=>{
      mesh.updateMatrix();
      const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry;
      return geometry.applyMatrix4(mesh.matrix);
    });
    const merged=mergeGeometries(shapes);
    scene.remove(...meshes);
    for(const mesh of meshes)mesh.geometry.dispose();
    for(const shape of shapes)shape.dispose();
    scene.add(new Mesh(merged,material));
  }
  return {
    light(night:number,indoors:number){
      const daylight=1-indoors*(.72+.12*night);
      sky.color.setHex(0xfff4dd).lerp(dusk,night);
      sky.intensity=(2.1-.95*night)*daylight;
      key.intensity=(2.05-.7*night)*daylight;
      rim.intensity=3.6*daylight;
      paper.emissiveIntensity=1.4+1.6*night;
      bloom.opacity=.5+.35*night;
    },
    dispose(){texture.dispose();rock.dispose();halo.dispose();}
  };
}
