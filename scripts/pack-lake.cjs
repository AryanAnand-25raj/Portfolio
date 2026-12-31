// node scripts/pack-lake.cjs <original Lake Shoji JPEG> <original Towada JPEG>
// Source and licence details in public/assets/residence/credits.txt.
const sharp = require('sharp');
const width = 4096;

// Coverage for the two terrain meshes, in a common 1300-unit photo space.
// Near the snow line use the strongest local luminance edge. For foliage
// preserve individual gaps between branches using the blue sky channel.
const ridge = [
  [0,240],[135,286],[170,302],[208,295],[262,335],[304,338],[326,325],
  [380,305],[445,275],[499,250],[515,237],[546,224],[592,200],
  [625,179],[677,151],[710,134],[740,122],[766,107],[787,101],
  [804,90],[817,91],[832,96],[880,96],[900,99],[923,97],[962,121],
  [1016,158],[1065,192],[1106,215],[1174,257],[1234,290],[1300,322]
];
const canopy = [
  [0,480],[215,426],[222,390],[256,318],[290,298],[310,293],[350,255],
  [410,236],[450,229],[466,238],[550,230],[604,160],[666,101],[696,120],
  [711,111],[724,147],[786,112],[825,147],[895,78],[927,89],[1010,52],
  [1066,0],[1300,-80]
];
function profile(points,x){
  const i = points.findIndex(([px])=>px>x);
  const [left,y] = points[i-1];
  return y+(points[i][1]-y)*(x-left)/(points[i][0]-left);
}

async function pack(file,forest){
  const input = sharp(file);
  const {width:w,height:h} = await input.metadata();
  if(w<width || h<2160)throw Error('A native 4K or larger photograph is required');
  const {data,info} = await input.resize(width).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const scale = width/1300;
  const height = forest ? 2160 : Math.ceil(760*scale);
  if(info.height<height)throw Error('Unexpected photograph proportions');
  const coverage = Buffer.alloc(width*height);
  for(let i=0;i<width;i++){
    const x=i/scale;
    let edge=profile(forest?canopy:ridge,x)*scale;
    const blue = j=>data[3*(j*width+i)+2];
    if(!forest && x>=305){
      let max=-Infinity,best=edge;
      const sample=j=>data[3*(j*width+i)];
      for(let j=Math.floor(edge)-17;j<edge+18;j++){
        const delta=Math.abs(sample(j+2)+sample(j+1)-sample(j-1)-sample(j-2))-.8*Math.abs(j-edge);
        if(delta>max){max=delta;best=j;}
      }
      edge=best+1;
    }
    for(let j=Math.max(0,Math.floor(edge-16*scale));j<height;j++){
      const dist=(j-edge)/scale;
      let alpha;
      if(!forest&&x>=305)alpha=.5+dist*.55;
      else {
        const threshold=forest?(x<400?147:179):134;
        alpha=Math.min((dist+14)/8,Math.max((threshold-blue(j))/37,(dist-10)/15));
      }
      coverage[j*width+i]=Math.round(255*Math.max(0,Math.min(1,alpha)));
    }
  }
  const raw={width,height,channels:3};
  const name=forest?'towada':'fuji';
  const out=await sharp(data.subarray(0,width*height*3),{raw})
    .joinChannel(coverage,{raw:{...raw,channels:1}})
    .webp({quality:93,effort:5,smartSubsample:true})
    .toFile('public/assets/residence/'+name+'-4k.webp');
  console.log(name,out.width,out.height,out.size);
}
pack(process.argv[2],false).then(()=>pack(process.argv[3],true));
