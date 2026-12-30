import {sides,tau,type Tools} from './sculpt';

const {cos,sin,sqrt,abs,PI}=Math;

// The crest, mask, gorget, breastplate, kusazuri and guards have separate
// profiles. Coordinates follow the worn details on the original armory art.
export function armor(a:Tools){
  const {loft,rod,sheet,dome,panel}=a;
  panel('lacquer',346,823,923,1087,44,195,6);
  dome('brass',631,948,46,42,41,6);
  loft('silk',[[261,577,684,-19,26],[307,484,779,-23,92],[435,489,772,-16,97],
    [562,497,758,1,89],[749,362,895,0,125],[810,365,889,8,107],[879,576,678,49,24]],.68);
  // Overlapping steel lames over the padded torso.
  for(let i=0;i<8;i++){
    const top=325+i*30, width=121-16*(i/7)**3;
    sheet('steel',96,6,(u,v)=>{
      const t=tau*u,r=width+2.8*v;
      return [630+r*sin(t),top+31*v-8*sin(t)**2,9+(102+7*sin(PI*i/8)+v*4)*cos(t)];
    });
  }
  dome('brass',631,418,121,24,25,6);
  for(let i=0;i<6;i++){
    const y=566+i*30;
    sheet('lacquer',96,6,(u,v)=>{
      const t=tau*u,r=114+28*(i+v);
      return [630+r*sin(t),y+32*v-10*sin(t)**2,12+(118+12*(i+v))*cos(t)];
    });
  }
  for(const s of sides){
    const x=(d:number)=>630+s*d;
    const interval=(c:number,w:number):[number,number]=>[x(c)-w,x(c)+w];
    // Articulated sleeves, shoulder plates and armoured fingers.
    loft('silk',[[268,...interval(116,14),-34,4],[305,...interval(142,52),-17,58],
      [416,...interval(169,58),8,62],[487,...interval(181,43),29,41]],.85);
    for(let i=0;i<5;i++){
      const y=269+31*i;
      sheet('lacquer',48,8,(u,v)=>{
        const t=u*tau,w=26+i*2+v;
        return [x(145+10*(i+v)+w*sin(t)),y+34*v+15*sin(t),8+i*9+76*cos(t)];
      });
    }
    loft('steel',[[461,...interval(179,30),36,45],[479,...interval(181,42),57,54],
      [496,...interval(180,40),64,52],[571,...interval(174,34),112,45],
      [589,...interval(174,31),130,43],[612,...interval(173,29),146,39]],.82,64,1.6);
    dome('lacquer',x(167),621,179,39,34,31);
    for(let j=0;j<4;j++)rod('steel',[x(143+15*j),617,204],[x(114+j*16),657+8*sin(j),215],9,7);
    const knee=x(148);
    dome('silk',knee,791,81,82,83,95);
    dome('steel',knee,816,156,61,54,38);
    dome('brass',knee,817,194,20,20,4);
    loft('steel',[[852,knee-43,knee+43,140,48],[864,knee-51,knee+51,142,56],
      [910,knee-47,knee+47,143,50],[1010,knee-34,knee+34,151,40],[1047,knee-40,knee+40,148,44]],.85,64,2);
    for(const y of [882,894,1016,1025])dome('silk',knee,y,151,y<920?52:44,8,y<920?53:44);
    loft('lacquer',[[1028,...interval(148,34),159,45],[1048,...interval(150,41),177,75],
      [1087,...interval(153,46),188,86],[1103,...interval(153,45),191,79],
      [1110,...interval(153,36),188,0]],.73);
    rod('silk',[x(63),316,112],[x(62),406,134],5);
    loft('silk',[[387,...interval(62,7),137,9],[401,...interval(62,13),138,13],
      [452,...interval(62,22),139,17]],.88,48,2);
    rod('silk',[630,566,150],[x(47),717,215],9,14);
  }
  // Layered nape protection and crown with a fluted iron bowl.
  loft('steel',[[57,622,636,1,10],[64,597,657,0,42],[80,573,681,0,64],
    [107,560,695,0,84],[146,553,703,0,91],[161,555,703,0,92]],1,96,2);
  for(let j=0;j<5;j++){
    const w=116+8*j;
    loft('lacquer',[[139+24*j,631-w,631+w,-39,81],[167+24*j,623-w,639+w,-36,88]],.66);
    loft('silk',[[247+15*j,581-j*4,675+j*4,23,81],[265+15*j,577-j*4,679+j*4,25,84]],.75);
  }
  loft('steel',[[130,576,683,58,41],[158,563,692,56,47],[197,569,686,56,56],
    [220,576,679,60,52],[246,593,662,65,42],[257,614,644,67,26]],.83);
  for(const s of sides){
    dome('lacquer',628+s*108,141,65,39,33,36);
    dome('brass',628+s*115,134,101,14,14,5);
    dome('steel',628+s*28,199,98,26,13,14);
    rod('silk',[628+s*66,160,95],[628+s*43,245,110],4);
  }
  dome('steel',628,194,112,13,17,17);
  dome('steel',629,246,106,26,10,8);
  sheet('lacquer',64,8,(u,v)=>{
    const t=(u-.5)*PI;
    return [627+71*sin(t),133+26*v+11*sin(t)**2,69+(41+14*v)*cos(t)];
  });
  // Curved double wall with an almost knife-thin tip at either end.
  sheet('brass',96,20,(u,v)=>{
    const t=u*2-1,edge=sqrt(1-t*t);
    const bottom=25+105*edge,thickness=12.5*edge**1.55;
    return [634+124*t,bottom-thickness+thickness*cos(v*tau),141+5*edge*sin(v*tau)-13*abs(t)];
  });
  panel('lacquer',998,1048,1150,1082,147,107);
  for(const x of [1027,1129])rod('lacquer',[x,730,50],[x,1061,50],8);
  panel('lacquer',1014,722,1146,743,75,50);
  rod('lacquer',[1078,1046,109],[1076,683,105],14,12);
  rod('silk',[1076,681,105],[1094,531,107],15,14);
  dome('brass',1078,678,107,31,7,28);
}
