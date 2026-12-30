import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial,
  PlaneGeometry, RepeatWrapping, SRGBColorSpace, TextureLoader
} from 'three';

export type XYZ=[number,number,number];
export const tau=2*Math.PI;
export const sides=[-1,1];
export const originals=['armory','tea','maple','silk','moon','desk'];
const finishes={
  brass:[.38,.83,0], steel:[.47,.63,0], lacquer:[.36,.23,0], clay:[.43,.06,0],
  bark:[.91,0,1], stone:[.77,0,1], silk:[.72,0,2], paper:[.93,0,2],
  lamp:[.95,0,3], sky:[1,0,4], leaf:[.69,0,5], screen:[.78,0,6]
};
type Finish=keyof typeof finishes;

// The original illustrations supply colour. Surface relief and micro-roughness
// come from the independent 4096-square packed material scan, in object space.
export function craftMaterials(loader:TextureLoader){
  const grain=loader.load('/assets/residence/craft-4k.jpg');
  grain.wrapS=grain.wrapT=RepeatWrapping;
  grain.anisotropy=4;
  const clock={value:0};
  const nightMode={value:0};
  const materials=originals.map((name,room)=>{
    const map=loader.load('/assets/residence/'+name+'.webp');
    map.colorSpace=SRGBColorSpace;
    map.anisotropy=4;
    const material=new MeshStandardMaterial({map,bumpMap:grain,side:DoubleSide});
    material.onBeforeCompile=shader=>{
      shader.uniforms.clock=clock;
      shader.uniforms.room={value:room};
      shader.uniforms.nightMode=nightMode;
      shader.vertexShader='attribute vec3 finish; varying vec3 vFinish; varying vec3 vLocal;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish; vLocal=position;');
      shader.fragmentShader='uniform float clock,nightMode,room; varying vec3 vFinish; varying vec3 vLocal;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          vec3 pigment=texture2D(map,vMapUv).rgb;
          float kind=vFinish.z;
          vec2 px=vec2(vMapUv.x,1.-vMapUv.y)*1254.;
          // Shade exposed backing behind the sword rack and pendants with
          // neighbouring gold leaf, wood and sky. Keep the moving objects
          // separate from their respective window and folding screen.
          if(kind==6. || kind==4.){
            if(room==0. && px.x>995. && px.x<1155. && px.y>525.)
              pigment=texture2D(map,vec2((951.+36.*sin(px.x*.018))/1254.,vMapUv.y)).rgb;
            if(room==4. && px.x>116. && px.y>193. && px.y<890.
                && distance(px,vec2(735.,468.))>24. && pigment.r>pigment.b*.93){
              float d=length((px-vec2(620.,594.))/vec2(465.,492.));
              vec3 haze=mix(vec3(.071,.17,.32),vec3(.019,.053,.094),smoothstep(385.,835.,px.y));
              pigment=mix(haze,vec3(.013,.007,.004),smoothstep(.98,1.01,d));
            }
            if(px.x<250. && px.y<250. && room!=5. && pigment.r>.44 && pigment.r>pigment.b*2.)
              pigment=vec3(.155,.061,.013);
          }
          float lum=dot(pigment,vec3(.2126,.7152,.0722));
          vec2 uvGrain=(vLocal.xy+vLocal.z*vec2(.37,.63))*.021;
          vec3 scan=texture2D(bumpMap,uvGrain).rgb;
          float h=(kind<.5?scan.r:(kind<1.5?scan.g:scan.b))-.5;
          float relief=h+.23*sqrt(lum);
          float edge=smoothstep(18.,32.,abs(vLocal.x));
          float ceiling=smoothstep(43.,59.,vLocal.y);
          float recess=smoothstep(1.,13.,-vLocal.z);
          float ao=(1.-.36*edge)*(1.-.34*ceiling)*(1.-.22*recess);
          vec3 base=pigment*clamp(1.+h*.95,.48,1.62);
          // A moving shaft of soft sidelight through the upper transom.
          float shaft=exp(-pow(abs(vLocal.x-.43*vLocal.y+6.+1.5*sin(clock*.32))*.113,2.));
          float lit=shaft*smoothstep(4.,44.,vLocal.y);
          base*=1.+lit*mix(.24,.12,nightMode);
          diffuseColor.rgb=base*ao*.52;
        `)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vFinish.x+.44*h+.058-.08*lum,.26,1.);')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
        .replace('#include <normal_fragment_maps>',`
          vec2 slope=vec2(dFdx(relief),dFdy(relief));
          normal=perturbNormalArb(-vViewPosition,normal,slope*(kind==1.?1.16:.48),faceDirection);
        `)
        .replace('#include <emissivemap_fragment>',`
          // Preserve the occluded folds captured in the artwork. Only the
          // brightest fibres of a lantern or sky opening feed the bloom pass.
          vec3 indirect=base*mix(vec3(.84,.81,.75),vec3(.58,.62,.73),nightMode)*ao;
          if(kind==3.)indirect=base*(1.+smoothstep(.19,.84,lum)*(3.2+.12*sin(clock*3.1)+.06*sin(clock*7.3)));
          if(kind==4.)indirect=base*mix(1.48,.91,nightMode)*(1.+2.4*smoothstep(.67,.94,lum));
          if(kind==5.)indirect*=1.+.058*sin(clock*1.2+vLocal.x*.69+vLocal.y*.23);
          totalEmissiveRadiance=indirect;
        `)
        .replace('#include <opaque_fragment>',`
          outgoingLight=totalEmissiveRadiance+reflectedLight.directDiffuse+reflectedLight.indirectDiffuse
            +(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*(.12+.45*sqrt(lum));
          #include <opaque_fragment>
        `);
    };
    return material;
  });
  return {materials,clock,nightMode,dispose(){
    grain.dispose();
    for(const material of materials)material.map?.dispose();
  }};
}

// Trace a profile in source pixels, keeping UVs fixed to each vertex as the
// viewer moves. The inverse perspective puts the parts on a common sightline
// at the centre stop. Positive z protrudes from the alcove toward the aisle.
const scale=21.7, focal=scale*96;
export function position(x:number,y:number,z:number):XYZ{
  const k=(1-z/focal)/scale;
  return [(x-627)*k,28+(627-y)*k-1.3*z/focal,z/scale];
}
type Vertex=XYZ|[number,number,number,number,number];
type Profile=[number,number,number,number,number];
export function sculpt(parent:Group,material:MeshStandardMaterial,pivot:XYZ=[0,0,0]){
  const group=new Group();
  group.position.set(...pivot);
  parent.add(group);
  const vertices:number[]=[],normals:number[]=[],texcoords:number[]=[],indices:number[]=[],surface:number[]=[];
  function sheet(f:Finish,cols:number,rows:number,point:(u:number,v:number)=>Vertex){
    const g=new PlaneGeometry(1,1,cols,rows);
    const {position:attr,uv}=g.attributes;
    const base=vertices.length/3;
    for(let i=0;i<attr.count;i++){
      const [x,y,z,tx=x,ty=y]=point(uv.getX(i),uv.getY(i));
      const [a,b,c]=position(x,y,z);
      attr.setXYZ(i,a-pivot[0],b-pivot[1],c-pivot[2]);
      vertices.push(a-pivot[0],b-pivot[1],c-pivot[2]);
      texcoords.push(tx/1254,1-ty/1254);
      surface.push(...finishes[f]);
    }
    g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let i=0;i<n.count;i++)normals.push(n.getX(i),n.getY(i),n.getZ(i));
    for(const idx of g.index!.array)indices.push(base+idx);
  }
  // Circumferential loft. Each row is [height, left, right, axis depth,
  // radius in depth]. Flatness controls rounded rectangular cross sections.
  function loft(f:Finish,rows:Profile[],flatness=1,segments=48,rib=0){
    const curve=(n:number)=>Math.sign(n)*Math.abs(n)**flatness;
    sheet(f,segments,rows.length-1,(u,v)=>{
      const [y,l,r,z,d]=rows[Math.round(v*(rows.length-1))];
      const t=tau*u;
      return [(l+r+(r-l)*curve(Math.sin(t)))/2,y,z+d*curve(Math.cos(t))+rib*Math.cos(16*t)];
    });
  }
  function panel(f:Finish,l:number,t:number,r:number,b:number,z:number,depth:number,bevel=3){
    loft(f,[[t,l+bevel,r-bevel,z-depth/2,0],[t+bevel,l,r,z-depth/2,depth/2],
      [b-bevel,l,r,z-depth/2,depth/2],[b,l+bevel,r-bevel,z-depth/2,0]],.09,32);
  }
  function dome(f:Finish,x:number,y:number,z:number,w:number,h:number,d:number,n=32){
    sheet(f,n,16,(u,v)=>{
      const a=Math.PI*(v-.5),b=tau*u;
      return [x+w*Math.cos(a)*Math.sin(b),y+h*Math.sin(a),z+d*Math.cos(a)*Math.cos(b)];
    });
  }
  function rod(f:Finish,from:XYZ,to:XYZ,r:number,end=r){
    const [x,y,z]=from,dx=to[0]-x,dy=to[1]-y,dz=to[2]-z;
    const len=Math.hypot(dx,dy)||1;
    sheet(f,12,5,(u,v)=>{
      const radius=r+v*(end-r),k=radius*Math.sin(u*tau)/len;
      return [x+v*dx+dy*k,y+v*dy-dx*k,z+v*dz+radius*Math.cos(u*tau)];
    });
  }
  function bake(){
    const geometry=new BufferGeometry();
    for(const [name,data] of Object.entries({position:vertices,normal:normals,uv:texcoords,finish:surface})){
      geometry.setAttribute(name,new Float32BufferAttribute(data,name==='uv'?2:3));
      data.length=0;
    }
    geometry.setIndex(indices);
    indices.length=0;
    const mesh=new Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
    return group;
  }
  return {group,sheet,loft,panel,dome,rod,bake};
}
export type Tools=ReturnType<typeof sculpt>;
