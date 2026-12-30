// Run with node scripts/verify-residence.mjs on Node 24+.
import { strict as assert } from 'node:assert';
import { registerHooks } from 'node:module';
import { Group, MeshStandardMaterial } from 'three';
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
const { advanceCamera, cameraPath, roomStop, roomIndex } = await import('../src/components/intro/camera-path.ts');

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
for (const ratio of [360/875,375/667,390/844,768/1024,1120/700,1280/720,1920/840]) {
  // Project the case edges, crest and boots using the same off-axis lens
  // as the renderer. Include short wheel steps past a room stop (47.3%).
  for(let room=0;room<6;room++)for(const offset of [-.023,0,.023]){
    const {x,y,z,yaw,phone,zoom,shift,horizon}=cameraPath(roomStop(room)+offset,ratio);
    const angle=Math.atan2(46,82+24*phone);
    const lens=2*Math.tan(26*Math.PI/180)/zoom;
    for(const edge of [-29,29]){
      const dx=55-x+edge*Math.cos(angle);
      const dz=z+546+152*room-edge*Math.sin(angle);
      const depth=dx*Math.sin(yaw)+dz*Math.cos(yaw);
      const u=shift+(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(lens*ratio*depth);
      assert(u>.01 && u<.99,'cropped case at '+[ratio,room,offset,u]);
      assert(horizon-(58-y)/(lens*depth)>.12,'crest under header');
      assert(horizon+(y-5)/(lens*depth)<.88,'boots under controls');
    }
  }
  let previous=cameraPath(0,ratio);
  for(let i=1;i<=10000;i++){
    const path=cameraPath(i/10000,ratio);
    assert(Object.values(path).every(Number.isFinite));
    assert(path.z<=previous.z && Math.abs(path.yaw-previous.yaw)<.004);
    previous=path;
  }
}
for (const hz of [5,15,30,60,90,120]) {
  let current={p:0,velocity:0};
  for (const target of [.45,.55,.65,.75,.85,.95,1,.45,0]){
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
