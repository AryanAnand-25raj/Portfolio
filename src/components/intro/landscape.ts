import {
  LoadingManager, TextureLoader, HalfFloatType, PCFShadowMap, PMREMGenerator, Mesh, OrthographicCamera, PerspectiveCamera,
  LinearMipmapLinearFilter, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, Vector2, Vector4,
  WebGLRenderer, WebGLRenderTarget, type Material, type BufferGeometry
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mountains } from './mountains';
import { cameraPath,ease,plate,rearDoor } from './camera-path';
import { buildGate } from './gate';
import { residence } from './residence';
import { wildlife } from './birds';

const vertexShader='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

// Extract only bright emissive pixels. Mip levels give the light a tight core
// and a softer, wider bloom without blurring the rest of the geometry.
const brightShader=`
  varying vec2 vUv;
  uniform sampler2D viewMap;
  void main(){
    vec3 light=texture2D(viewMap,vUv).rgb;
    float brightness=max(light.r,max(light.g,light.b));
    gl_FragColor=vec4(min(light,vec3(3.))*smoothstep(.77,1.2,brightness),1.);
  }
`;

const fragmentShader=`
  varying vec2 vUv;
  uniform sampler2D viewMap, mirrorMap, dawnMap, duskMap, bloomMap, oakMap, normalMap, roughMap;
  uniform vec4 plate, eye;
  uniform float shift, horizon, time, progress, night, aspect;
  uniform vec2 pointer;
  uniform float ripple, lens, valleyLod, outside, rear;
  float hash(vec2 q) {
    vec3 p = fract(vec3(q.xyx)*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float noise(vec2 p) {
    vec2 cell=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),
               mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
  }
  vec3 shore(vec2 uv) {
    vec2 st=vec2(plate.x+uv.x*plate.y,plate.z+(uv.y-horizon)*plate.w);
    st.y=max(st.y,plate.z);
    // Extend the low-contrast left edge on wide screens. Keep the disc round.
    if(st.x<.32)st.x=.32*exp((st.x-.32)/.32);
    // Adjacent fragments take different branches at the horizon. Use the
    // projected texel size there instead of undefined cross-branch derivatives.
    vec3 valley=mix(textureLod(dawnMap,st,valleyLod).rgb,textureLod(duskMap,st,valleyLod).rgb,night);
    float haze=noise(vec2(st.x*6.+time*.058,st.y*46.+progress));
    return valley+vec3(.044,.058,.073)*smoothstep(.45,.91,haze)*exp(-abs(st.y-.57)*7.);
  }
  vec3 lake(vec2 uv) {
    float d=max(0.,horizon-uv.y);
    vec2 q=vec2(uv.x*aspect,uv.y);
    // Anchor the ripples to the water as the camera moves across it.
    float distanceToWater=eye.y/(lens*max(d,.012));
    vec2 surface=eye.xz+distanceToWater*vec2((uv.x-shift)*aspect*lens,-1.);
    vec2 plane=mix(q*vec2(23.,370.)/(1.+d*2.7),surface*vec2(.107,.48),outside);
    float t=time*.59;
    float s=noise(plane+vec2(t,t*.5))-.5;
    s+=.55*(noise(plane*2.17-vec2(t*1.3,t))-.5);
    s+=.21*sin(plane.y*4.+sin(plane.x*3.+t)+t*3.);
    s*=mix(1.,smoothstep(.015,.123,d),outside);
    float r=length((uv-pointer)*vec2(aspect,2.4));
    s+=sin(118.*r-14.*ripple)*exp(-abs(r-ripple*.17)*29.-ripple*1.4);
    vec2 delta=vec2(.012,.10)*s*(.026+d)*smoothstep(0.,.006,d);
    delta*=mix(vec2(1.),vec2(.48,.36),outside);
    vec2 reflected=vec2(uv.x,2.*horizon-uv.y)+delta;
    vec4 mirror=texture2D(mirrorMap,vec2(uv.x,1.-uv.y)+delta);
    vec3 c=mix(shore(reflected),mirror.rgb,mirror.a);
    // Blend a second, shorter ripple into the distant reflection. Do not
    // change the undistorted contact line at the base of the trees.
    if(outside>.0 && mirror.a>.995){
      vec2 secondary=vec2(uv.x,1.-uv.y)-delta*.38;
      vec4 bounce=texture2D(mirrorMap,secondary);
      c=mix(c,bounce.rgb,.22*outside*bounce.a*smoothstep(.04,.21,d));
    }
    float fresnel=1.-.14*smoothstep(0.,.012,d)-.54*smoothstep(0.,.41,d);
    vec2 ray=vec2((uv.x-shift)*aspect,d)*lens;
    float grazing=ray.y*inversesqrt(1.+dot(ray,ray));
    fresnel=mix(fresnel,.39+.59*pow(1.-grazing,5.),outside);
    vec3 base=mix(vec3(.032,.069,.083),vec3(.005,.014,.025),night);
    // Bright reflected sky and snow break up into glints on the wave crests.
    float glint=smoothstep(.21,.72,max(c.r,max(c.g,c.b)))*smoothstep(.31,.73,s);
    return c*(fresnel+.34*glint)+base*(1.-fresnel)+pow(max(0.,s),7.)*.11;
  }
  void main() {
    vec2 uv=vUv;
    vec4 front=texture2D(viewMap,uv);
    vec3 color=front.rgb;
    if(front.a<1.){
      vec3 base;
      if(uv.y>=horizon){
        base=shore(uv);
      }else{
        // Intersect the off-axis camera ray with the water or deck at y=0.
        // World-space grain stays attached to each board as the eye turns.
        float depth=eye.y/(lens*(horizon-uv.y));
        float side=(uv.x-shift)*lens*aspect;
        float c=cos(eye.w),s=sin(eye.w);
        vec2 ground=eye.xz+depth*vec2(side*c+s,side*s-c);
        bool floorInside=ground.y<-358. && ground.y>=rear && abs(ground.x)<124.;
        bool onDock=ground.y<rear && ground.y>rear-111. && abs(ground.x)<38.;
        if(floorInside||onDock){
          vec2 board=ground*vec2(.14,.012);
          board.y+=hash(vec2(floor(board.x),.4));
          vec2 seam=abs(fract(board)-.5);
          float joint=smoothstep(.48,.50,seam.x)+smoothstep(.496,.5,seam.y);
          vec2 grainUV=ground*vec2(2.65,.065);
          float grain=noise(grainUV+noise(grainUV*.23)*1.7);
          vec2 woodUV=ground*vec2(.023,.010);
          float rough=texture2D(roughMap,woodUV).g;
          vec3 albedo=texture2D(oakMap,woodUV).rgb;
          vec2 offset=(texture2D(normalMap,woodUV).rg-.5)*.008+vec2(0.,.0007*(grain-.5));
          vec4 mirror=texture2D(mirrorMap,vec2(uv.x,1.-uv.y)+offset);
          vec3 gloss=mix(shore(vec2(uv.x,2.*horizon-uv.y)),mirror.rgb,mirror.a);
          vec3 wood=albedo*vec3(1.39,1.34,1.19);
          float shade=.47+.34*grain+.19*hash(floor(board));
          float localZ=mod(-ground.y-430.,152.);
          vec2 local=vec2(ground.x-55.,localZ-120.);
          float occlusion=smoothstep(.58,1.18,length(local/vec2(33.,22.)));
          float falloff=1.-smoothstep(70.,106.,abs(ground.x));
          float light=.65+.76*exp(-dot(local,local)*.0017);
          light+=mix(1.5,.46,night)*smoothstep(38.,82.,abs(ground.x))*
            smoothstep(.01,.2,abs(fract((localZ+.3*ground.x)/38.)-.5));
          base=(gloss*(.28-.18*rough+.21*min(depth/200.,1.))+wood*shade*light*(1.-.46*night))*
            (1.-joint*.37)*mix(.27,1.,occlusion)*(.42+.58*falloff);
        }else base=lake(uv);
      }
      color+=base*(1.-front.a);
    }
    vec3 bloom=textureLod(bloomMap,uv,1.6).rgb*.23+textureLod(bloomMap,uv,3.5).rgb*.54;
    color+=bloom*vec3(.82,.64,.43);
    // Soft highlight roll-off, cool shadows and warm lantern highlights.
    color*=mix(vec3(1.06,1.01,.94),vec3(.97,1.01,1.09),night);
    color*=1.-.40*dot(uv-.5,uv-.5);
    float indoors=smoothstep(.31,.425,progress)*(1.-outside);
    vec3 film=(color*(2.51*color+.03))/(color*(2.43*color+.59)+.14);
    color=mix(color/(1.+color*.53),film,.61*indoors);
    vec3 low=vec3(.0016,.0029,.0051)*exp(-color*10.);
    vec3 highlights=smoothstep(vec3(.12),vec3(.88),color);
    color+=indoors*(low+highlights*vec3(.024,.006,-.008));
    color+=outside*(low*.67+highlights*mix(vec3(.046,.018,-.005),vec3(.009,.018,.04),night));
    color=pow(max(vec3(0.),color),vec3(.97));
    // Subtle dithering avoids visible steps in large low-light gradients.
    color+=vec3((hash(gl_FragCoord.xy)-.5)*.002);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`;

export function lakeScene(canvas:HTMLCanvasElement,image:HTMLImageElement,dark:boolean,redraw:()=>void){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false});
  if(!context)return;
  const renderer=new WebGLRenderer({canvas,context});
  renderer.setClearColor(0,0);
  const scene=new Scene();
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  // Prefilter broad window highlights for the rough and polished surfaces.
  const studio=new RoomEnvironment();
  const prefilter=new PMREMGenerator(renderer);
  const env=prefilter.fromScene(studio,.045,.1,100,{size:128});
  scene.environment=env.texture;
  studio.dispose();
  prefilter.dispose();
  const camera=new PerspectiveCamera(52,1,.5,1800);
  const reflection=camera.clone();
  const gate=buildGate(scene);
  const animateWildlife=wildlife(scene);
  const hdr=!!context.getExtension('EXT_color_buffer_float');
  const view=new WebGLRenderTarget(1,1,{...(hdr?{type:HalfFloatType}:{}),samples:0});
  const mirror=view.clone();
  mirror.scissorTest=true;
  const samples=context.getParameter(context.MAX_SAMPLES)>=2?2:0;
  const bloom=new WebGLRenderTarget(1,1,{
    generateMipmaps:true,minFilter:LinearMipmapLinearFilter,depthBuffer:false
  });
  const matte=new Texture(image);
  matte.colorSpace=SRGBColorSpace;
  matte.minFilter=LinearMipmapLinearFilter;
  matte.needsUpdate=true;
  let disposed=false;
  const manager=new LoadingManager(undefined,redraw);
  const house=residence(scene,new TextureLoader(manager),redraw);
  let peaks:ReturnType<typeof mountains>|undefined;
  const uniforms={
    outside:{value:0},rear:{value:rearDoor},
    oakMap:{value:house.oak.map},normalMap:{value:house.oak.normalMap},roughMap:{value:house.oak.roughnessMap},
    bloomMap:{value:bloom.texture},viewMap:{value:view.texture},mirrorMap:{value:mirror.texture},
    dawnMap:{value:matte},duskMap:{value:matte},
    lens:{value:.975465},plate:{value:new Vector4()},eye:{value:new Vector4()},shift:{value:.5},aspect:{value:1},time:{value:0},horizon:{value:.4},progress:{value:0},night:{value:Number(dark)},
    pointer:{value:new Vector2(-1,-1)},ripple:{value:10},valleyLod:{value:0}
  };
  const material=new ShaderMaterial({uniforms,fragmentShader,vertexShader});
  const extract=new ShaderMaterial({uniforms:{viewMap:uniforms.viewMap},fragmentShader:brightShader,vertexShader});
  const plane=new Mesh(new PlaneGeometry(2,2),material);
  const screen=new OrthographicCamera(-1,1,1,-1,0,2);
  const composite=new Scene();
  composite.add(plane);
  let w=0,h=0,lastRipple=-10,shadowZ=Infinity;
  function resize(){
    const portrait=canvas.clientWidth<canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2,(portrait?2160:3840)/canvas.clientWidth,(portrait?3840:2160)/canvas.clientHeight);
    w=Math.max(1,Math.round(canvas.clientWidth*ratio));
    h=Math.max(1,Math.round(canvas.clientHeight*ratio));
    renderer.setSize(w,h,false);
    view.samples=w*h>3500000||canvas.clientWidth<600?0:samples;
    view.setSize(w,h);
    bloom.setSize(Math.ceil(w/3),Math.ceil(h/3));
    const mirrorScale=canvas.clientWidth<600||w*h>4000000?.62:.72;
    mirror.setSize(Math.ceil(w*mirrorScale),Math.ceil(h*mirrorScale));
    uniforms.aspect.value=w/h;
  }

  // Load the second plate only on first use. A rapid reversal must cancel
  // the pending change without cancelling the shared texture request.
  let alternate:Texture|undefined;
  let loading=false,requested=dark;
  let phase=Number(dark);
  function setTheme(next:boolean){
    requested=next;
    if(next!==dark&&!alternate&&!loading){
      loading=true;
      new TextureLoader().load(plate(next),texture=>{
        if(disposed){texture.dispose();return;}
        texture.colorSpace=SRGBColorSpace;
        alternate=texture;
        (next?uniforms.duskMap:uniforms.dawnMap).value=texture;
        loading=false;
        redraw();
      },undefined,()=>{loading=false;redraw();});
    }
    redraw();
  }
  function draw(total:number,t:number,dt:number,reduced:boolean){
    const path=cameraPath(total,w/h);
    const target=Number(loading?dark:requested);
    const step=reduced?1:dt/460;
    phase+=Math.max(-step,Math.min(step,target-phase));
    const night=ease(phase,0,1);
    uniforms.night.value=night;
    const {x,y,z,shift,horizon,yaw}=path;
    camera.position.set(x,y,z);
    camera.rotation.y=-yaw;
    const offsetX=(.5-shift)*w,offsetY=(.5-horizon)*h;
    const indoors=ease(total,.284,.394)*(1-path.outside);
    uniforms.outside.value=path.outside;
    // Load the distant bank while inside the residence. No 4K landscape
    // uploads compete with the first view of the torii.
    if(!peaks && total>.34)peaks=mountains(scene,new TextureLoader(new LoadingManager(redraw)));
    peaks?.update(z,t,night,path.phone);
    if(z>rearDoor+94)peaks?.warm(renderer);
    // A wider interior lens on tall screens clears the text and navigation.
    // The reflection and the floor ray must use exactly the same projection.
    camera.zoom=reflection.zoom=path.zoom;
    uniforms.lens.value=.975465/camera.zoom;
    camera.setViewOffset(w,h,offsetX,offsetY,w,h);
    house.update(path,t,night);
    scene.environmentIntensity=(.59-.25*night)*(.56+.12*indoors);
    gate.light(night,indoors);
    // Static alcoves need fresh shadows only when the light rig travels.
    renderer.shadowMap.needsUpdate=total>.29&&z>rearDoor-4&&Math.abs(z-shadowZ)>.32;
    if(renderer.shadowMap.needsUpdate)shadowZ=z;
    animateWildlife(t,total/.4,camera,shift,horizon);
    // Leave a small margin above the baked waterline so filtered samples
    // never pick up the bright seam between the sky and its reflection.
    const skyPixels=1540-8;
    const crop=w/h*skyPixels/(3840*horizon);
    uniforms.valleyLod.value=Math.max(0,Math.log2(skyPixels/(h*horizon)));
    const left=Math.min(1-crop,Math.max(0,.789-(.77-.8*yaw*path.outside)*crop+x*.0005));
    uniforms.plate.value.set(left,crop,1-skyPixels/2160,(skyPixels/2160)/horizon);
    uniforms.eye.value.set(x,y,z,yaw);
    uniforms.shift.value=shift;
    reflection.rotation.copy(camera.rotation);
    // Mirror across the water plane at y=0. Invert the lens shift as well as
    // the eye height, then flip the projected sample in the compositor.
    reflection.position.copy(camera.position);
    reflection.position.y*=-1;
    reflection.setViewOffset(w,h,offsetX,-offsetY,w,h);
    // The compositor only samples the part mirrored below the horizon.
    // Leave a guard band for displaced ripples and the varnish normals.
    const bottom=Math.floor(mirror.height*(horizon-(indoors>.99?.035:.13)));
    mirror.scissor.set(0,bottom,mirror.width,mirror.height-bottom);
    renderer.setRenderTarget(mirror);
    renderer.render(scene,reflection);
    renderer.setRenderTarget(view);
    renderer.render(scene,camera);
    uniforms.horizon.value=1-horizon;
    uniforms.progress.value=total;
    uniforms.time.value=t;
    uniforms.ripple.value=t-lastRipple;
    plane.material=extract;
    renderer.setRenderTarget(bloom);
    renderer.render(composite,screen);
    plane.material=material;
    renderer.setRenderTarget(null);
    renderer.render(composite,screen);
  }
  return {
    resize,draw,setTheme,
    prepareRoom:house.prepareNext,
    ripple(x:number,y:number){
      if(uniforms.time.value-lastRipple<.25)return;
      uniforms.pointer.value.set(x,Math.min(1-y,uniforms.horizon.value-.02));
      lastRipple=uniforms.time.value;
    },
    dispose(){
      disposed=true;
      alternate?.dispose();
      const geometries=new Set<BufferGeometry>(),materials=new Set<Material>();
      scene.traverse(obj=>{
        if('geometry' in obj)geometries.add(obj.geometry as BufferGeometry);
        if('material' in obj)materials.add(obj.material as Material);
        if('isInstancedMesh' in obj && 'dispose' in obj && typeof obj.dispose==='function')obj.dispose();
      });
      for(const item of [...geometries,...materials,view,mirror,bloom,extract,plane.geometry,material,matte,renderer]) item.dispose();
      env.dispose();
      peaks?.dispose();
      house.dispose();
      gate.dispose();
    }
  };
}
