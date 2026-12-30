import {tau,type Tools,type XYZ} from './sculpt';

export function silk({sheet,rod,dome,panel,loft}:Tools){
  // The wagasa opens towards the room. Model both the pleat valleys and
  // the raised bamboo ribs, including the offset of the central ferrule.
  const point=(t:number,r:number,d:number):XYZ=>[
    612+r*(7+493*Math.sin(t)),594-r*(44+487*Math.cos(t)),-86+r*201+d
  ];
  const count=52;
  sheet('silk',count*6,24,(u,v)=>point(tau*u,v,4.4*v*Math.cos(count*tau*u)));
  for(let i=0;i<count;i++){
    const t=i*tau/count;
    rod('bark',point(t,.06,3),point(t,1,6),2.6,2);
    rod('brass',[612,594,69],point(t,.33,5),1.7);
  }
  dome('silk',612,595,66,38,34,25);
  rod('bark',[611,603,90],[499,1071,223],15,13);
  panel('lacquer',475,1067,753,1104,239,135);
  panel('lacquer',30,1016,233,1116,185,148);
  panel('lacquer',986,1009,1200,1099,160,130);
  for(const [x,y,w,h] of [[948,1034,31,68],[390,1053,23,44],[261,1071,26,35],[1074,966,29,42]]){
    loft('silk',[[y,x-w,x+w,170,w],[y+5,x-w+4,x+w-4,170,w-4],
      [y+h-5,x-w+4,x+w-4,170,w-4],[y+h,x-w,x+w,170,w]]);
  }
  for(const x of [1034,1084,1134,314,876])rod('silk',[x-28,1077,202],[x+28,1077,202],21);
}

export const flights:XYZ[]=[[401,594,113],[915,404,62],[891,800,95],[637,357,-53]];
// Creases of each hanging paper sculpture in image coordinates.
export function crane(a:Tools,index:number){
  const z=flights[index][2];
  // Individually traced wing tips, tails, bill, keel and near/far folds.
  const outlines=[
    [[128,525],[266,530],[322,645],[338,719],[450,713],[415,622],[410,570],[317,372],[617,593],[483,464],[495,483],[554,496]],
    [[1174,321],[1086,330],[1010,444],[981,498],[889,487],[932,415],[912,377],[1005,213],[732,402],[879,302],[865,317],[827,328]],
    [[1040,764],[981,772],[940,845],[924,873],[874,869],[899,818],[891,777],[934,653],[736,794],[869,725],[857,734],[828,746]],
    [[550,344],[585,341],[617,369],[627,391],[660,389],[646,361],[645,346],[608,271],[719,344],[675,305],[681,309],[696,314]]
  ];
  const scale=[1,.84,.58,.32][index];
  const [wing,ridge,fold,base,chest,joint,crown,tail,far,tip,neck,beak]=
    outlines[index].map(([x,y],i):XYZ=>[x,y,z+scale*[125,108,87,53,20,30,0,0,-131,5,20,11][i]]);
  const facets=[ [joint,chest,base],[fold,base,joint],[wing,fold,ridge],[ridge,fold,joint],
    [tail,fold,crown],[crown,joint,fold],[joint,crown,chest],[chest,far,crown],
    [joint,tip,chest],[tip,neck,chest],[tip,beak,neck] ];
  for(const [b,c,d] of facets)a.sheet('paper',6,6,(u,v)=>[
    b[0]*v+(1-v)*(c[0]*u+d[0]*(1-u)),b[1]*v+(1-v)*(c[1]*u+d[1]*(1-u)),
    b[2]*v+(1-v)*(c[2]*u+d[2]*(1-u))
  ]);
}

export function moon(a:Tools){
  for(const [x,y,z] of flights)a.rod('silk',[x,26,z],[x,y,z],.78);
  a.dome('lamp',735,468,-137,19,19,19);
}

export function desk({sheet,panel,loft,rod,dome}:Tools){
  // A sloping perspective in the source corresponds to the deep tabletop.
  sheet('lacquer',56,24,(u,v)=>[1254*u,672+267*v,-191+455*v]);
  panel('lacquer',0,936,1254,1110,265,418);
  for(const x of [144,628,1109]){
    panel('lacquer',x-226,973,x+225,1088,268,12);
    dome('brass',x,1027,269,18,18,15);
    sheet('brass',36,10,(u,v)=>[x+(25+3*Math.cos(v*tau))*Math.cos(u*tau),
      1041+(25+3*Math.cos(v*tau))*Math.sin(u*tau),280+4*Math.sin(tau*v)]);
  }
  for(const x of [0,1090])panel('lacquer',x,1098,x+165,1166,211,323);
  sheet('paper',48,20,(u,v)=>[223-114*v+u*(515+184*v),726+180*v+2*Math.sin(33*u),-88+310*v]);
  for(let i=0;i<5;i++)panel('paper',346,582+i*27,614+i*8,611+i*27,-61+i*5,107);
  panel('stone',752,652,991,775,-1,176,19);
  loft('lacquer',[[516,996,1121,-85,60],[532,1004,1115,-85,58],[556,978,1139,-83,81],
    [626,975,1142,-83,84],[715,993,1120,-83,63],[723,1005,1108,-83,51]]);
  for(const [x,y,b] of [[960,331,1013],[1012,347,1034],[1053,350,1057],
    [1099,356,1070],[1151,293,1081],[1162,392,1101]]){
    const mid:XYZ=[x+(b-x)*.39,y+(524-y)*.39,-89];
    rod('bark',mid,[b,524,-85],6);
    rod('silk',mid,[x,y,-89],12,1);
  }
  dome('stone',984,851,157,69,33,36);
  rod('silk',[828,807,173],[925,815,180],1,11);
  rod('lacquer',[925,815,180],[1222,848,193],8);
}
