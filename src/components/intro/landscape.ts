// Draw the distant shore once. The water samples this same image for reflections.
export function paintShore(ctx: CanvasRenderingContext2D, w: number, h: number, dark: boolean) {
  let seed = 8192;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0, dark ? '#071521' : '#ade0dc');
  sky.addColorStop(.64, dark ? '#284752' : '#f3efcf');
  sky.addColorStop(1, dark ? '#cf8f77' : '#ffd3a7');
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  const disc = (x:number,y:number,r:number) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  };
  const narrow = w < 760;
  const x = w*(narrow ? .86 : .795);
  const y = h*(narrow ? .32 : .44);
  const r = Math.min(w*.112,h*.154);
  if (dark) {
    for (let i=0; i<340; i++) {
      ctx.fillStyle = 'rgba(255,248,214,'+random()*.7+')';
      disc(random()*w,random()*h*.74,random()*.92);
    }
  }
  const halo = ctx.createRadialGradient(x,y,r*.75,x,y,r*3.45);
  halo.addColorStop(0,'#ff926b80');
  halo.addColorStop(1,'#fc704800');
  ctx.fillStyle = halo;
  disc(x,y,r*3.45);
  const sun = ctx.createLinearGradient(x,y-r,x,y+r);
  sun.addColorStop(0,dark?'#ffb391':'#fc8459');
  sun.addColorStop(1,'#ed5245');
  ctx.fillStyle = sun;
  disc(x,y,r);
  for(let i=0; i<70; i++){
    ctx.fillStyle = dark?'#ffd8bd0b':'#ffffed22';
    ctx.fillRect(random()*w, h*(.32+random()*.51),random()*w*.3,random()*2);
  }

  // Fractal ridgelines with successively stronger contrast toward the viewer.
  const colors = dark ? ['#59616b','#3d515b','#233d47','#112c34','#081c24'] :
    ['#a4bcb0','#81a59d','#507e78','#2e605d','#153d42'];
  const peaks:number[][] = [
    [.45,.62,.54,.64,.48,.66,.59,.71,.61,.55,.39],
    [.54,.52,.63,.76,.61,.81,.7,.76,.72,.64,.58],
    [.62,.69,.73,.79,.82,.86,.8,.83,.76,.68,.56],
    [.72,.81,.85,.89,.93,.94,.89,.88,.79,.82,.69],
    [.85,.88,.92,.97,1.02,1.04,1.01,.97,.94,.88,.8],
  ];
  const pine = (cx:number,cy:number,size:number) => {
    ctx.beginPath();
    ctx.moveTo(cx,cy-size);
    for(let j=1;j<=12;j++) {
      ctx.lineTo(cx-j*size*(.01+random()*.012),cy-size+j*size/12);
      ctx.lineTo(cx-j*size*.006,cy-size+j*size/12);
    }
    ctx.lineTo(cx,cy+size*.1);
    for(let j=12;j>=1;j--) {
      ctx.lineTo(cx+j*size*(.01+random()*.012),cy-size+j*size/12);
      ctx.lineTo(cx+j*size*.006,cy-size+(j-1)*size/12);
    }
    ctx.fill();
  };
  peaks.forEach((points,layer)=>{
    const ridge:number[]=[];
    const split = (a:number,b:number,amplitude:number,depth:number) => {
      if (!depth) {ridge.push(a);return;}
      const mid = (a+b)/2+(random()-.5)*amplitude;
      split(a,mid,amplitude*.59,depth-1);
      split(mid,b,amplitude*.59,depth-1);
    };
    for(let i=1;i<points.length;i++) split(points[i-1],points[i],.104,8);
    ctx.fillStyle=colors[layer];
    ctx.beginPath();
    ctx.moveTo(0,h);
    ridge.forEach((value,i)=>ctx.lineTo(i*w/(ridge.length-1),value*h));
    ctx.lineTo(w,h);
    ctx.fill();
    if(layer>1) for(let i=0;i<ridge.length;i+=3){
      pine(i*w/(ridge.length-1),ridge[i]*h+2, (3+random()*h*.012)*(layer-1));
    }
    const fog=ctx.createLinearGradient(0,h*(.53+layer*.08),0,h);
    fog.addColorStop(0,'#faf1dc00');
    fog.addColorStop(1,dark?'#ffbf992e':'#fffbdb77');
    if(layer<4){ ctx.fillStyle=fog;ctx.fillRect(0,0,w,h); }
  });

  // Gate, timber lintels, stone base and lanterns.
  ctx.save();
  ctx.translate(w*(narrow ? .086 : .183),h*.952);
  const scale=Math.min(w/1000,h/460);
  ctx.scale(scale,scale);
  ctx.fillStyle=colors[4];
  ctx.beginPath();
  ctx.moveTo(-130,18);ctx.lineTo(-66,-4);ctx.lineTo(38,-6);ctx.lineTo(108,12);ctx.lineTo(150,30);ctx.lineTo(-130,30);ctx.fill();
  for(const side of [-1,1]){
    ctx.save();ctx.translate(side*44,0);ctx.rotate(-side*.055);
    ctx.fillStyle=dark?'#aa4940':'#c04934'; ctx.fillRect(-5,-107,10,105);
    ctx.fillStyle='#251e24'; ctx.fillRect(-6,-21,12,21);ctx.fillRect(-7,-106,14,7);
    ctx.restore();
  }
  ctx.fillStyle=dark?'#bf5343':'#cd523b';
  ctx.fillRect(-62,-82,124,6);
  ctx.fillRect(-56,-103,112,6);
  ctx.fillRect(-6,-103,12,24);
  ctx.fillStyle='#111b21';
  ctx.fillRect(-4,-97,8,13);
  ctx.beginPath();
  ctx.moveTo(-78,-118);ctx.quadraticCurveTo(0,-100,78,-118);
  ctx.lineTo(68,-106);ctx.quadraticCurveTo(0,-96,-68,-106);ctx.fill();
  for(const side of [-1,1]){
    ctx.fillRect(side*29,-77,1,12);
    ctx.fillStyle='#ffbd6b'; disc(side*29,-64,3);ctx.fillStyle='#111b21';
  }
  ctx.restore();
  ctx.fillStyle=colors[4];
  for(let i=0;i<44;i++){
    const side=i%2;
    const px=random()*.09;
    pine(w*(side?1-px:px),h*.94, h*(.16+random()*.29)*(1-px*9));
  }
  ctx.strokeStyle=dark?'#111d26':'#33494b';ctx.lineWidth=1.3;
  for(let i=0;i<7;i++){
    const bx=x-r*(1.3+random()*1.45), by=y+r*(random()*.6-.05);
    const size=3+random()*5;
    ctx.beginPath();ctx.moveTo(bx-size,by-size*.4);ctx.quadraticCurveTo(bx-2,by-2,bx,by+1);
    ctx.quadraticCurveTo(bx+2,by-3,bx+size,by-size*.65);ctx.stroke();
  }
}
