import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group,
  InstancedMesh, Matrix4, MeshStandardMaterial, Object3D, SphereGeometry,
  Vector3, Vector2, SRGBColorSpace, TextureLoader, RepeatWrapping, type Texture
} from 'three';

export function workshop(loader:TextureLoader){
  // All rooms share one set of wood scans. Keep the 4K grain on phones,
  // with lower-memory supporting maps on compact and memory-limited devices.
  const compact=matchMedia('(max-width: 900px), (pointer: coarse)').matches ||
    ((navigator as Navigator & {deviceMemory?:number}).deviceMemory??8)<6;
  const materialMaps=(asset:string)=>{
    function load(channel:string){
      const hi=asset==='wood_table_001'&&(channel==='diff'||!compact);
      const tex:Texture<HTMLImageElement|HTMLCanvasElement>=loader.load('/assets/residence/'+asset+'_'+channel+(hi?'_4k.webp':'_1k.jpg'));
      // Keep the same shader and texture object as each scan arrives. The
      // neutral normal and albedo also survive individual network failures.
      const swatch=document.createElement('canvas');
      swatch.width=swatch.height=1;
      const pen=swatch.getContext('2d')!;
      pen.fillStyle=channel==='nor_gl'?'#8080ff':channel==='rough'?'#909090':
        asset==='wood_table_001'?'#876248':'#787575';
      pen.fillRect(0,0,1,1);
      tex.image=swatch;
      tex.needsUpdate=true;
      tex.wrapS=tex.wrapT=RepeatWrapping;
      tex.anisotropy=4;
      if(channel==='diff')tex.colorSpace=SRGBColorSpace;
      return tex;
    }
    return {map:load('diff'),normalMap:load('nor_gl'),roughnessMap:load('rough')};
  };
  const oak=materialMaps('wood_table_001');
  const iron=materialMaps('metal_plate_02');
  const surface=document.createElement('canvas');
  surface.width=surface.height=512;
  const ctx=surface.getContext('2d')!;
  const data=ctx.createImageData(512,512);
  for(let i=0;i<512*512;i++){
    const x=i%512,y=i>>9;
    const edge=Math.hypot(x-256,y-247)/360;
    const c=234-143*edge**2+Math.sin(x*.21+y*.04)*7+Math.random()*24;
    data.data.set([c,c,c,255],4*i);
  }
  ctx.putImageData(data,0,0);
  const paper=new CanvasTexture(surface);
  // Diffuse shadows of a maple outside the shoji, softened by washi.
  ctx.filter='blur(10px)';
  ctx.strokeStyle='rgba(32,19,8,.38)';
  ctx.fillStyle='rgba(28,22,11,.33)';
  function branch(x:number,y:number,angle:number,length:number,depth:number){
    const a=x+Math.cos(angle)*length,b=y+Math.sin(angle)*length;
    ctx.lineWidth=depth*2.4;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+length*.55,y-18,a,b);
    ctx.stroke();
    if(depth>1){
      branch(a,b,angle-.52,length*.76,depth-1);
      branch(a,b,angle+.45,length*.71,depth-1);
    }else for(let k=0;k<6;k++){
      ctx.beginPath();
      ctx.ellipse(a+30*Math.sin(k*3.9),b+32*Math.cos(k*6.6),19,7,k,0,2*Math.PI);
      ctx.fill();
    }
  }
  // Keep a clean paper texture for the lanterns.
  const shade=document.createElement('canvas');
  shade.width=shade.height=512;
  shade.getContext('2d')!.drawImage(surface,0,0);
  paper.image=shade;
  branch(-38,374,-.43,147,5);
  branch(368,-85,1.67,78,4);
  const washi=new CanvasTexture(surface);
  const shapes={
    box:new BoxGeometry(), post:new CylinderGeometry(1,1,1,32),
    ball:new SphereGeometry(1,32,20),
    cone:new CylinderGeometry(.06,1,1,16)
  };
  const finishes={
    wood:new MeshStandardMaterial({...oak,normalScale:new Vector2(.52,.52),roughness:1.85,color:0xffffff}),
    metal:new MeshStandardMaterial({...iron,normalScale:new Vector2(.46,.46),metalness:.75,roughness:.61}),
    brass:new MeshStandardMaterial({normalMap:iron.normalMap,normalScale:new Vector2(.23,.23),metalness:.8,roughness:.37}),
    paper:new MeshStandardMaterial({emissive:0xff8736,emissiveMap:paper,roughness:.87}),
    screen:new MeshStandardMaterial({emissive:0xffe8c0,emissiveMap:washi,map:washi,roughness:1}),
  };
  // Compensate for the albedo of the scan while keeping the instance tint.
  finishes.wood.color.multiplyScalar(4.1);
  finishes.metal.color.multiplyScalar(2.2);
  type Finish=keyof typeof finishes;
  type Shape=keyof typeof shapes;
  const pivot=new Object3D(),up=new Vector3(0,1,0),axis=new Vector3();

  // Group repeated parts by primitive and finish, with one draw per batch.
  // Moving doors and exhibits get their own local coordinate systems.
  function build(parent:Group,x=0,y=0,z=0){
    const root=new Group();
    root.position.set(x,y,z);
    parent.add(root);
    const groups=new Map<string,{shape:Shape;finish:Finish;parts:[Matrix4,number][]}>();
    function put(shape:Shape,finish:Finish,color:number){
      if(finish==='metal'&&color===gold)finish='brass';
      const key=shape+finish;
      if(!groups.has(key))groups.set(key,{shape,finish,parts:[]});
      pivot.updateMatrix();
      groups.get(key)!.parts.push([pivot.matrix.clone(),color]);
    }
    function part(shape:Shape,finish:Finish,color:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0,rx=0){
      pivot.position.set(x,y,z);
      pivot.scale.set(w,h,d);
      pivot.rotation.set(rx,ry,rz,'YXZ');
      put(shape,finish,color);
    }
    function beam(color:number,x:number,y:number,z:number,a:number,b:number,c:number,r:number,finish:Finish='wood',square=false){
      axis.set(a-x,b-y,c-z);
      pivot.position.set((x+a)/2,(y+b)/2,(z+c)/2);
      pivot.scale.set(r,axis.length(),r);
      pivot.quaternion.setFromUnitVectors(up,axis.normalize());
      put(square?'box':'post',finish,color);
    }
    function bake(){
      for(const {shape,finish,parts} of groups.values()){
        const mesh=new InstancedMesh(shapes[shape],finishes[finish],parts.length);
        parts.forEach(([matrix,tint],i)=>{
          mesh.setMatrixAt(i,matrix);
          mesh.setColorAt(i,new Color(tint));
        });
        mesh.receiveShadow=true;
        mesh.castShadow=finish!=='screen'&&finish!=='paper';
        root.add(mesh);
      }
      groups.clear();
      return root;
    }
    return {root,part,beam,bake,finishes};
  }
  const amber=new Color(0xec893f);
  function light(night:number){
    finishes.paper.emissiveIntensity=1.46+1.09*night;
    finishes.screen.emissive.setHex(0xffe8c0).lerp(amber,night);
    finishes.screen.emissiveIntensity=.91-.57*night;
  }
  return {build,oak,light,dispose(){
    for(const maps of [oak,iron])for(const map of Object.values(maps))map.dispose();
    paper.dispose();
    washi.dispose();
  }};
}
export type Build=ReturnType<typeof workshop>['build'];
export const gold=0xd7a960, ink=0x29232a, cedar=0xab7960, red=0x792317;
