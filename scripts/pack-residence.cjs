// Usage: node scripts/pack-residence.cjs <directory containing the original Poly Haven scans>
const sharp = require('sharp');
const {join} = require('node:path');
const size = 4096;

async function scan(name) {
  const file = join(process.argv[2], name + '_diff_4k.jpg');
  const {data,info} = await sharp(file).greyscale().raw().toBuffer({resolveWithObject:true});
  if(info.width !== size || info.height !== size) throw new Error('Expected native 4K source: '+file);
  return data;
}

async function pack() {
  const metal = await scan('metal_plate_02');
  const bark = await scan('bark_willow');
  const rgb = Buffer.alloc(3 * size * size);
  let seed = 234861;
  const random = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296-.5);
  const warp = Array.from({length:size},()=>random()*25);
  const clamp = value => Math.min(255,Math.max(0,Math.round(value)));
  for(let i=0;i<metal.length;i++){
    const x=i%size,y=Math.floor(i/size);
    const weave=Math.sin(x*Math.PI/4)*Math.cos(y*Math.PI/4);
    rgb[3*i]=clamp(127+1.65*(metal[i]-75));
    rgb[3*i+1]=clamp(76+.84*bark[i]);
    rgb[3*i+2]=clamp(128+warp[x]+.52*warp[y]+weave*32+random()*29);
  }
  // No chroma subsampling. Each channel is an independent data map.
  await sharp(rgb,{raw:{width:size,height:size,channels:3}})
    .jpeg({quality:87,chromaSubsampling:'4:4:4',mozjpeg:true})
    .toFile('public/assets/residence/craft-4k.jpg');
}
pack().catch(error=>{console.error(error);process.exitCode=1;});
