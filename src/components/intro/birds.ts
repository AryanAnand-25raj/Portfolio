import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, MeshBasicMaterial,
  Object3D, Scene, Shape, ShapeGeometry, type PerspectiveCamera
} from 'three';

// Real wing joints, viewed against the sky. The flock shares one animated mesh.
export function wildlife(scene:Scene){
  const wings=new BufferGeometry();
  const positions=new BufferAttribute(new Float32Array(21),3);
  wings.setAttribute('position',positions);
  wings.setIndex([0,1,2,2,1,3,3,4,2,4,5,2,5,6,2]);
  const flock=new InstancedMesh(wings,new MeshBasicMaterial({color:0x0d1219,side:DoubleSide}),11);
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
    flock.visible=leaves.visible=cam.position.z>-385;
    if(!leaves.visible)return;
    const span=Math.sin(t*4.7+p*23);
    positions.array.set([-1,.48*span,0,-.45,.24*span+.13,0,0,-.09,0,-.4,.19*span,0,.42,.24*span+.13,0,.43,.19*span,0,1,.48*span,0]);
    positions.needsUpdate=true;
    for(let i=0;i<flock.count;i++){
      const depth=cam.position.z+525+i*7;
      const u=fract(.78+i*.026-t*.015-.33*p)*1.36-.18;
      const v=.36+Math.abs(i-5)*.016+.02*Math.sin(t+i);
      pivot.position.set(cam.position.x+(u-shift)*depth*cam.aspect*.975,cam.position.y+(shore-v)*depth*.975,-525-i*7);
      pivot.rotation.set(.1,i%3*.28,.19*Math.sin(t+i));
      pivot.scale.setScalar((.005+.006*fract(i*.61))*depth);
      pivot.updateMatrix();flock.setMatrixAt(i,pivot.matrix);
    }
    flock.instanceMatrix.needsUpdate=true;
    for(let i=0;i<leaves.count;i++){
      const depth=65+fract(i*.618)*525;
      const u=fract(i*.34-t*.024+p*110/depth+.11*Math.sin(t*.4+i))*1.48-.24;
      const v=fract(i*.837+t*(.03+.025*fract(i*.33))+p*.09)*1.15-.15;
      pivot.position.set(cam.position.x+(u-shift)*depth*cam.aspect*.975,cam.position.y+(shore-v)*depth*.975,cam.position.z-depth);
      pivot.rotation.set(Math.sin(i+t*1.2),i+t*2,i+t*.82);
      pivot.scale.setScalar(.47+fract(i*.49)*.73);
      pivot.updateMatrix();leaves.setMatrixAt(i,pivot.matrix);
    }
    leaves.instanceMatrix.needsUpdate=true;
  };
}
