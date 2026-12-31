// Run with node scripts/verify-residence.mjs on Node 24+.
import { strict as assert } from 'node:assert';
import { registerHooks } from 'node:module';
import { Group, MeshStandardMaterial, PerspectiveCamera, Scene, ShaderLib, Vector3 } from 'three';
import sharp from 'sharp';

// Next resolves extensionless TS imports. Restrict this hook to scene modules.
const dir = new URL('../src/components/intro/', import.meta.url);
registerHooks({
  resolve(name, context, next) {
    if (context.parentURL?.startsWith(dir.href) && /^\.\/[\w-]+$/.test(name)) {
      return next(name + '.ts', context);
    }
    return next(name, context);
  }
});
const { exhibit } = await import('../src/components/intro/exhibits.ts');
const { originals, sculpt } = await import('../src/components/intro/sculpt.ts');
const { armor } = await import('../src/components/intro/armor.ts');
const { tea, maple } = await import('../src/components/intro/garden.ts');
const { silk, crane, desk } = await import('../src/components/intro/atelier.ts');
const { advanceCamera, cameraPath, roomStop, roomIndex, entrance, bay, rearDoor, scrollEnd, homeArrival, tourTarget, homeBlend } = await import('../src/components/intro/camera-path.ts');

const { wildlife } = await import('../src/components/intro/birds.ts');
const sky = new Scene();
const fly = wildlife(sky);
const flock = sky.children[0];
assert(flock.geometry.index.count > 3000 && flock.material.isMeshStandardMaterial);
const shader = {uniforms:{},vertexShader:ShaderLib.standard.vertexShader};
flock.material.onBeforeCompile(shader);
assert(shader.vertexShader.includes('transformed.xy=bend'));
for(const aspect of [390/844,16/9]){
  const camera=new PerspectiveCamera(52,aspect,.5,1800);
  for(const p of [0,.45,.95,1]){
    const {x,y,z,shift,horizon,zoom}=cameraPath(p,aspect);
    camera.position.set(x,y,z);
    camera.zoom=zoom;
    fly(2,p/.4,camera,shift,horizon);
    assert.equal(flock.visible,p!==.45);
    if(flock.visible){
      const first=flock.instanceMatrix.array.slice();
      fly(3,p/.4,camera,shift,horizon);
      assert(flock.instanceMatrix.array.every(Number.isFinite));
      assert.notDeepEqual(first,flock.instanceMatrix.array);
      assert.equal(shader.uniforms.flightTime.value,3);
      if(p===0||p===1){
        camera.setViewOffset(aspect,1,(.5-shift)*aspect,.5-horizon,aspect,1);
        camera.updateMatrixWorld();
        for(let t=0;t<48;t+=.5){
          fly(t,p/.4,camera,shift,horizon);
          let visible=0;
          for(let i=0;i<flock.count;i++){
            const bird=new Vector3().fromArray(flock.instanceMatrix.array,i*16+12).project(camera);
            if(Math.abs(bird.x)<.97&&Math.abs(bird.y)<.97)visible++;
          }
          assert(visible>=2,'flocks out of frame at '+t);
        }
      }
    }
  }
}

for (const [name,h] of [['fuji',2395],['towada',2160]]) {
  const {width,height,hasAlpha}=await sharp('public/assets/residence/'+name+'-4k.webp').metadata();
  assert.deepEqual([width,height,hasAlpha],[4096,h,true],name);
}

for (const name of ['craft-4k.jpg', 'wood_table_001_diff_4k.webp', 'wood_table_001_nor_gl_4k.webp', 'wood_table_001_rough_4k.webp']) {
  const { width, height } = await sharp('public/assets/residence/' + name).metadata();
  assert.deepEqual([width, height], [4096, 4096], name);
}

// Exclude the case, light and backing from the subject depth measurement.
for (const [i,build] of [armor,tea,maple,silk,a=>crane(a,0),desk].entries()) {
  const name=originals[i];
  const {width,height}=await sharp('public/assets/residence/'+name+'.webp').metadata();
  assert.deepEqual([width,height],[1254,1254],name+' colour artwork');
  const tools=sculpt(new Group(),new MeshStandardMaterial());
  build(tools);
  const g=tools.bake().children[0].geometry;
  g.computeBoundingBox();
  const depth=g.boundingBox.max.z-g.boundingBox.min.z;
  assert(depth>9 && g.index.count>1500,name+' lost its 3D profile');
  assert(g.attributes.uv.array.every(Number.isFinite));
  console.log(name,'subject depth',depth.toFixed(1));
}

// Exercise the actual displays without a browser. Skip only architectural trim.
function frame(parent, x, y, z) {
  const root = new Group();
  root.position.set(x,y,z);
  parent.add(root);
  return { root, part() {}, bake() {} };
}
for (const dark of [false,true]) {
  for (let i=0; i<6; i++) {
    const room = new Group();
    const animate = exhibit(frame,room,i,new MeshStandardMaterial());
    animate(2,0,Number(dark));
    let faces=0, depth=0;
    room.traverse(obj=>{
      if (!obj.isMesh) return;
      const g=obj.geometry;
      for (const attribute of Object.values(g.attributes)) {
        assert.equal(attribute.count,g.attributes.position.count);
        assert(attribute.array.every(Number.isFinite));
      }
      assert(g.index.array.every(k=>k<g.attributes.position.count));
      g.computeBoundingBox();
      depth=Math.max(depth,g.boundingBox.max.z-g.boundingBox.min.z);
      faces+=g.index.count/3;
    });
    assert(depth>16 && faces>10000,'unexpectedly flat or missing model '+i);
    assert.equal(roomIndex(roomStop(i)),i);
    console.log(dark?'Night':'Day',i+1,faces,'triangles, depth',depth.toFixed(1));
  }
}
// Check each threshold crossing, then project the entire case whenever
// the camera is looking at it. The door, not the case, fills the walking view.
for (const ratio of [320/880,360/875,375/667,390/844,768/1024,.95,.951,1,1120/700,1280/720,1920/840]) {
  let previous=cameraPath(0,ratio);
  const crossed=[],framed=new Set();
  for(let i=1;i<=10000;i++){
    const p=i/10000;
    const path=cameraPath(p,ratio);
    assert(Object.values(path).every(Number.isFinite));
    const {room,x,y,z,yaw,phone,zoom,shift,horizon,look}=path;
    assert(z<=previous.z+.000001 && previous.z-z<.7,'camera jumped');
    assert(zoom>0 && Math.abs(zoom-previous.zoom)<.012,'lens discontinuity');
    for(let j=0;j<=6;j++){
      const door=entrance-bay*j;
      if(z<=door && previous.z>door){
        assert(Math.abs(x)<14 && y>10 && y<53);
        crossed.push(j);
      }
    }
    assert(Math.abs(yaw-previous.yaw)<.01);
    previous=path;
    if(look<.999)continue;
    framed.add(room);
    const angle=Math.atan2(46,82+24*phone);
    const lens=2*Math.tan(26*Math.PI/180)/zoom;
    for(const edge of [-32.5,32.5])for(const front of [-15,18]){
      const dx=55-x+edge*Math.cos(angle)-front*Math.sin(angle);
      const dz=z-entrance+116+bay*room-edge*Math.sin(angle)-front*Math.cos(angle);
      const depth=dx*Math.sin(yaw)+dz*Math.cos(yaw);
      const u=shift+(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(lens*ratio*depth);
      const top=horizon-(64-y)/(lens*depth);
      const bottom=horizon+y/(lens*depth);
      const portrait=ratio<=.95;
      const details=[ratio,room,p,u,top,bottom].join(', ');
      assert(u>(portrait?.025:.46) && u<.977,'cropped case '+details);
      assert(top>(portrait?.399:.12),'crest under header '+details);
      assert(bottom<(portrait?.87:.90),'boots under controls '+details);
    }
  }
  assert.deepEqual(crossed,[0,1,2,3,4,5,6]);
  assert.equal(framed.size,6);
  assert(previous.z<rearDoor-300 && previous.y>=35 && previous.y<45 && previous.outside===1);
}
// Reaching the overlook doesn't enter Home. The rest of the native scroll
// range drives the dissolve, including the exact bottom on short viewports.
assert.equal(tourTarget(1/scrollEnd),1);
assert.equal(homeBlend(1),0);
assert.equal(homeBlend(tourTarget(1)),1);
assert.equal(tourTarget(1),homeArrival);
for(const ratio of [390/844,844/390,16/9]){
  let last=cameraPath(.85,ratio);
  for(let i=1;i<=2500;i++){
    const p=.85+i*(homeArrival-.85)/2500;
    const path=cameraPath(p,ratio);
    assert(Object.values(path).every(Number.isFinite));
    assert(path.z<=last.z && last.z-path.z<.6);
    assert(Math.abs(path.horizon-last.horizon)<.001);
    assert(Math.abs(path.yaw-last.yaw)<.01);
    last=path;
  }
}
for (const hz of [5,15,30,60,90,120]) {
  let current={p:0,velocity:0};
  for (const target of [.45,.55,.65,.75,.85,1,.85,.95,1,.45,0,.45,.85,1,1.035,.96,homeArrival]){
    let frames=0;
    do {
      const next=advanceCamera(current.p,current.velocity,target,1000/hz,false);
      assert((target-next.p)*(target-current.p)>=0,'overshoot');
      assert(Math.abs(next.p-target)<=Math.abs(current.p-target));
      current=next;
      assert(++frames<5*hz,'failed to settle');
    } while(!current.settled);
    assert.equal(current.p,target);
  }
}
assert.equal(advanceCamera(.1,0,.95,16,true).p,.95);
console.log('Texture, mesh and motion checks passed.');
