import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export function mountLetter(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'low-power'});
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 2, .1, 30);
  camera.position.set(0,1.85,8.6);
  camera.lookAt(0,.24,0);
  const env = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = pmrem.fromScene(env,.04);
  scene.environment = studio.texture;
  scene.environmentIntensity = .58;
  env.dispose();
  pmrem.dispose();

  // A fine embossed stock shares a roughness and relief map across the envelopes.
  const grain = new Uint8Array(256*256*4);
  for(let i=0;i<grain.length;i+=4) {
    const level = 165+Math.random()*90;
    grain.set([level,level,level,255],i);
  }
  const stock = new THREE.DataTexture(grain,256,256);
  stock.wrapS=stock.wrapT=THREE.RepeatWrapping;
  stock.needsUpdate = true;
  stock.magFilter = THREE.LinearFilter;
  const paper = (color:number) => new THREE.MeshStandardMaterial({
    color,roughness:.54,roughnessMap:stock,bumpMap:stock,bumpScale:.024,metalness:.2
  });
  const gold = new THREE.MeshStandardMaterial({color:0xffbf65,metalness:.86,roughness:.27});
  const edge = new THREE.MeshStandardMaterial({color:0xffefcf,emissive:0xffc576,emissiveIntensity:1.38});
  const rig = new THREE.Group();
  scene.add(rig);
  // Extrude a real corner radius independent of the stock's thin cross-section.
  function cardShape(width:number,height:number,r:number) {
    const x=width/2,y=height/2;
    const s=new THREE.Shape();
    s.moveTo(-x+r,y);
    s.lineTo(x-r,y); s.quadraticCurveTo(x,y,x,y-r);
    s.lineTo(x,-y+r); s.quadraticCurveTo(x,-y,x-r,-y);
    s.lineTo(-x+r,-y); s.quadraticCurveTo(-x,-y,-x,-y+r);
    s.lineTo(-x,y-r); s.quadraticCurveTo(-x,y,-x+r,y);
    return s;
  }
  const layers = [paper(0xfff9e7),paper(0x20c776),paper(0x0b2929)].map((material,i)=>{
    const layer = new THREE.Group();
    rig.add(layer);
    const shape=cardShape(4.55,1.82,.21);
    const geometry=new THREE.ExtrudeGeometry(shape,{
      depth:.065,bevelSize:.032,bevelThickness:.032,bevelSegments:5
    });
    geometry.center();
    layer.add(new THREE.Mesh(geometry,material));
    layer.position.z=(i-1)*.23;
    return layer;
  });
  const front=layers[2];
  const flap = new THREE.Shape();
  flap.moveTo(-2.18,.79);
  flap.quadraticCurveTo(-2.14,.9,-2.01,.9);
  flap.lineTo(2.01,.9);
  flap.quadraticCurveTo(2.14,.9,2.18,.79);
  flap.lineTo(.19,-.2);
  flap.quadraticCurveTo(0,-.29,-.19,-.2);
  flap.closePath();
  const fold = new THREE.Mesh(new THREE.ExtrudeGeometry(flap,
    {depth:.042,bevelThickness:.02,bevelSize:.016,bevelSegments:4}),paper(0x1f574e));
  fold.position.z=.078;
  front.add(fold);
  const seam = paper(0x347667);
  for(const side of [-1,1]) {
    const line = new THREE.LineCurve3(new THREE.Vector3(0,-.29,.14),new THREE.Vector3(side*2.17,.79,.14));
    front.add(new THREE.Mesh(new THREE.TubeGeometry(line,2,.017,8,false),gold));
    const lower=new THREE.LineCurve3(new THREE.Vector3(side*.53,-.06,.068),new THREE.Vector3(side*2.14,-.83,.068));
    front.add(new THREE.Mesh(new THREE.TubeGeometry(lower,2,.012,8,false),seam));
  }
  // Lathed medal rims catch the studio lights as the stack turns.
  function medal(parent:THREE.Group, radius:number, material:THREE.Material) {
    const coin=new THREE.Group();
    parent.add(coin);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.09,64),material);
    body.rotation.x=Math.PI/2;
    coin.add(body);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(radius-.025,.026,12,64),material);
    rim.position.z=.045;
    coin.add(rim);
    return coin;
  }
  const seal=medal(front,.345,gold);
  seal.position.set(0,-.24,.21);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.266,.011,10,64),edge);
  ring.position.z=.055;
  seal.add(ring);
  const monogram = new THREE.Shape();
  monogram.moveTo(-.18,-.13); monogram.lineTo(-.028,.17);
  monogram.lineTo(.028,.17); monogram.lineTo(.18,-.13);
  monogram.lineTo(.1,-.13); monogram.lineTo(0,.075);
  monogram.lineTo(-.1,-.13); monogram.closePath();
  const stamp=new THREE.Mesh(new THREE.ExtrudeGeometry(monogram,{
    depth:.015,bevelThickness:.006,bevelSize:.006,bevelSegments:3
  }),edge);
  stamp.position.z=.055;
  seal.add(stamp);

  // Rounded, raised symbols for code, cloud and mail.
  const icons=[
    'M9 7L4 12L9 17M15 7L20 12L15 17',
    'M6 17C0 16 2 9 6 9C8 2 17 3 18 10C23 10 23 17 18 17Z',
    'M4 6H20V18H4ZM4 7L12 13L20 7'
  ];
  const faces:THREE.CanvasTexture[]=[];
  const badges=[0x3c9fff,0xffa832,0xae72ff].map((color,i)=>{
    const enamel=new THREE.MeshPhysicalMaterial({color,roughness:.24,metalness:.23,
      clearcoat:1,emissive:color,emissiveIntensity:.44});
    const coin=medal(front,.403,enamel);
    const image=document.createElement('canvas');
    image.width=image.height=192;
    const ctx=image.getContext('2d')!;
    ctx.scale(8,8);
    ctx.lineJoin=ctx.lineCap='round';
    ctx.lineWidth=1.9;
    ctx.strokeStyle='#132630';
    ctx.stroke(new Path2D(icons[i]));
    const map=new THREE.CanvasTexture(image);
    map.colorSpace=THREE.SRGBColorSpace;
    faces.push(map);
    const icon=new THREE.Mesh(new THREE.PlaneGeometry(.65,.65),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    icon.position.z=.052;
    coin.add(icon);
    return coin;
  });

  // Blend the live planar reflection into the backdrop without a hard horizon.
  const background=new THREE.Color();
  const floor = new Reflector(new THREE.PlaneGeometry(30,22), {
    textureWidth:448,textureHeight:196,clipBias:.002,multisample:0,
    shader:{
      uniforms:{tDiffuse:{value:null},color:{value:null},textureMatrix:{value:null}},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 reflected;
        varying vec2 surface;
        void main(){
          reflected=textureMatrix*vec4(position,1.);
          surface=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec3 color;
        varying vec4 reflected;
        varying vec2 surface;
        void main(){
          vec3 reflection=texture2DProj(tDiffuse,reflected).rgb;
          float shadow=exp(-dot(surface*vec2(.49,1.7),surface*vec2(.49,1.7)));
          float strength=.39*(1.-smoothstep(.22,2.7,abs(surface.y)));
          gl_FragColor=vec4(mix(color*(1.-.4*shadow),reflection,strength),1.);
        }`
    }
  });
  (floor.material as THREE.ShaderMaterial).uniforms.color.value=background;
  floor.position.y=-1.185;
  floor.rotation.x=-Math.PI/2;
  scene.add(floor);
  const rim = new THREE.PointLight(0xb6ffdd,2.55,9);
  rim.position.set(2.4,2,1.7);
  const fill = new THREE.PointLight(0xa4c3ff,2.15,8);
  fill.position.set(-2.7,.9,1.85);
  scene.add(rim,fill);
  const effects = new EffectComposer(renderer);
  effects.renderTarget1.samples=effects.renderTarget2.samples=Math.min(4,renderer.capabilities.maxSamples);
  const pass = new RenderPass(scene,camera);
  const bloom = new UnrealBloomPass(new THREE.Vector2(320,160),.125,.32,1.78);
  const grade = new OutputPass();
  effects.addPass(pass);
  effects.addPass(bloom);
  effects.addPass(grade);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=0, t=0, phase=0, pulse=1, visible=false;
  let targetX=0,targetY=0;

  function draw(time:number) {
    frame=0;
    if(!visible || document.hidden) return;
    if(!reduce.matches) frame=requestAnimationFrame(draw);
    if(!reduce.matches && time-last<32) return;
    const dt=Math.min(.065,(time-last)/1000);
    last=time;
    t+=dt;
    phase=reduce.matches ? 1 : Math.min(1,phase+dt*.72);
    pulse=reduce.matches ? 1 : Math.min(1,pulse+dt*1.12);
    const dark=document.documentElement.classList.contains('dark');
    scene.background=background.setHex(dark ? 0x495f5b : 0xc7e3d9);
    renderer.toneMappingExposure=dark ? .85 : 1;
    const clock=reduce.matches ? 0 : t;
    const follow=reduce.matches ? 1 : 1-Math.exp(-8*dt);
    rig.rotation.y+=(.11+.115*Math.sin(clock*.86)+(reduce.matches?0:targetX)-rig.rotation.y)*follow;
    rig.rotation.x+=((reduce.matches?0:targetY)-rig.rotation.x)*follow;
    rig.position.y=.055*Math.sin(clock*1.65);
    const spread=1-(1-Math.min(1,phase*1.65))**3-.26*Math.sin(Math.PI*pulse)**2;
    layers.forEach((layer,i)=>{
      const k=2-i;
      layer.rotation.z=(k-1)*.044*spread;
      layer.position.y=k*(.39*spread+.025*Math.sin(clock*1.8+i));
    });
    badges.forEach((badge,i)=>{
      const u=THREE.MathUtils.clamp((phase-.09*i)/.78,0,1);
      const bounce=Math.sin(Math.PI*THREE.MathUtils.clamp((pulse-i*.12)/.72,0,1))**2;
      const a=1-u;
      const drift=i===1 ? .65 : (i-1)*2.78;
      // Approach on broad arcs, then settle with a small damped overshoot.
      const rise=Math.sin(u*Math.PI);
      badge.position.set((i-1)*.747+drift*(a*a+.085*bounce),
        .87+.03*Math.sin(clock*1.45+i)-1.13*a*a+.72*rise*rise+.33*bounce,
        .27+i*.104+.36*rise);
      badge.rotation.z=drift*a*.32;
      badge.rotation.y=-.88*a+.43*bounce;
      badge.scale.setScalar(1-a**3+.12*Math.sin(3*Math.PI*u)*a);
    });
    effects.render();
    if (!canvas.style.opacity) canvas.style.opacity='1';
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(draw);
  }
  const resize=new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h) return;
    const pixel=Math.min(2,Math.max(1.5,devicePixelRatio),1024/w);
    camera.aspect=w/h;
    camera.zoom=Math.min(1.12,camera.aspect/1.58);
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(w*pixel),Math.round(h*pixel),false);
    effects.setSize(Math.round(w*pixel),Math.round(h*pixel));
    refresh();
  });
  const intersection=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    refresh();
  });
  const theme=new MutationObserver(refresh);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const move=(e:PointerEvent)=>{
    targetX=(e.offsetX/canvas.clientWidth-.5)*.54;
    targetY=(e.offsetY/canvas.clientHeight-.5)*.36;
  };
  const reset=()=>{targetX=targetY=0;};
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerleave',reset);
  document.addEventListener('visibilitychange',refresh);
  reduce.addEventListener('change',refresh);
  resize.observe(canvas);
  intersection.observe(canvas);
  return {
    replay(){pulse=0;refresh();},
    dispose(){
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',reset);
      document.removeEventListener('visibilitychange',refresh);
      reduce.removeEventListener('change',refresh);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(o!==floor)o.material.dispose();}});
      floor.dispose();
      faces.forEach(face=>face.dispose());
      stock.dispose();
      studio.dispose();
      bloom.dispose();
      grade.dispose();
      effects.dispose();
      renderer.dispose();
    }
  };
}
