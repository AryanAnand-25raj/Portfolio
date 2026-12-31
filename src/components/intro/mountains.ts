import {
  Group, Mesh, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, type TextureLoader, type WebGLRenderer
} from 'three';
import { ease, rearDoor, lakeEnd, lakeHeight, lakeDrift } from './camera-path';

// Calibrate both surfaces to one view over the lake. Depth decreases from
// the summit to the foothills and then along the near wooded headland.
// Every shoreline vertex touches the same y=0 plane as the reflected camera.
function terrain(woods:boolean){
  const mesh=new PlaneGeometry(1,1,woods?384:240,woods?144:88);
  const {position,uv}=mesh.attributes;
  const height=woods?2160:2395;
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    const px=woods?214+1084*u:1+1298*u;
    const waterline=woods?
      412+6*ease(px,302,323)+6*ease(px,406,446)+8*ease(px,470,850)+17*ease(px,890,1220):
      751-9*ease(px,760,805)+10*ease(px,1060,1270);
    const py=waterline*(1-v);
    const depth=woods?
      205+365*(1-u)**2+36*v+10*Math.sin(17*u)+4*Math.cos(39*u):
      645+470*ease(v,.02,.82)-185*(1-ease(px,260,600))+22*Math.sin(13*u)*v;
    // Foreshorten the outer slopes as they curve around the lake basin.
    const edge=Math.max(0,(425-px)/425);
    const side=woods?.079+u*.876+.80*u**5:
      (px-858)*.00092-1.72*edge**5+.38*ease(px,1090,1300);
    const altitude=(waterline-py)*(woods?.00101:.00063*(1-.43*ease(px,1120,1300)));
    const y=depth*altitude+lakeHeight*ease(v,0,.6)*(1-depth/680);
    position.setXYZ(i,lakeDrift+side*depth,y,-lakeEnd-depth);
    uv.setXY(i,px/1300,1-py*4096/(1300*height));
  }
  mesh.computeVertexNormals();
  return mesh;
}

const vertexShader=`
  uniform float phone, clock;
  #ifdef TREES
    uniform sampler2D photo;
  #endif
  varying vec2 st;
  varying vec3 world, slope, toEye;
  void main(){
    vec3 point=position;
    #ifdef TREES
      // Curve the bank around the viewer. On a narrow lens the nearer
      // red maples remain visible beyond the receding point of land.
      float depth=-point.z-float(LAKE_END);
      float u=(uv.x*1300.-214.)/1084.;
      // Preserve the tree aspect ratio in portrait. Compressing only the
      // horizontal span makes the crowns tall and smears the reflected bank.
      point.x-=phone*depth*(.056+.28*u);
      point.y*=1.-.30*phone;
      float crown=smoothstep(1.,49.,point.y);
      // Use different mip scales for the depth of whole trees and boughs.
      // Displace along rays from the overlook to preserve their silhouettes.
      vec3 axis=point-vec3(float(LAKE_DRIFT),float(LAKE_HEIGHT),-float(LAKE_END));
      vec3 mass=textureLod(photo,uv,5.).rgb;
      vec3 bough=textureLod(photo,uv,3.).rgb;
      float relief=dot(mass,vec3(.32,.53,.15))*16.+dot(bough,vec3(.24,.64,.12))*6.;
      point-=normalize(axis)*crown*min(12.,relief);
      float gust=sin(clock*1.14+point.x*.084+point.z*.035)+.38*sin(clock*2.6+point.x*.31);
      point.x+=.48*gust*crown;
      point.y+=.11*gust*crown;
    #else
      point.x=mix(point.x, .79*point.x-.014*(point.z+float(LAKE_END)),phone);
      point.y*=1.-phone*.066;
    #endif
    st=uv;
    world=point;
    toEye=cameraPosition-(modelMatrix*vec4(point,1.)).xyz;
    slope=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
  }
`;

const fragmentShader=`
  uniform sampler2D photo;
  uniform float night, clock;
  varying vec2 st;
  varying vec3 world, slope, toEye;
  const vec3 luma=vec3(.2126,.7152,.0722);
  // Dielectric GGX reflection. The eye vector also follows the mirrored camera.
  float specularLight(vec3 n,vec3 l,vec3 v,float rough){
    vec3 h=normalize(l+v);
    float nl=max(dot(n,l),0.), nv=max(dot(n,v),.001);
    float nh=max(dot(n,h),0.);
    float a2=pow(rough,4.);
    float k=(rough+1.)*(rough+1.)*.125;
    float d=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));
    float f=.035+.965*pow(clamp(1.-dot(h,v),0.,1.),5.);
    return d*f*nl/(4.*mix(nl,1.,k)*mix(nv,1.,k));
  }
  void main(){
    vec2 uv=st;
    #ifdef TREES
      // Sub-branch motion stays below a texel at the waterline.
      float movement=smoothstep(3.,75.,world.y);
      uv+=movement*vec2(.00019,.00013)*sin(vec2(clock*1.8,clock*1.44)
        +world.xy*.69+sin(world.yx*.18+clock*.63));
    #endif
    vec4 sampleColor=texture2D(photo,uv);
    #ifdef TREES
      // Remove the original pale sky in the fine gaps between pine needles.
      float edge=textureLod(photo,uv,3.5).a;
      float blue=sampleColor.b-max(sampleColor.r,sampleColor.g);
      if(sampleColor.a<.61||blue>.022)discard;
      float rim=1.-smoothstep(.52,.99,edge);
      sampleColor.rgb*=1.-rim*.58;
      vec3 local=textureLod(photo,uv,2.65).rgb;
      sampleColor.rgb=max(vec3(0.),sampleColor.rgb+.31*(sampleColor.rgb-local)*smoothstep(.82,1.,edge));
    #else
      // Smooth isolated scan-line spikes along the distant snow ridge.
      // Only filter coverage, keeping the full-resolution rock and snow.
      if(st.x>.24 && st.y>.54){
        float coverage=textureLod(photo,st,4.).a;
        if(coverage<.57)discard;
        if(sampleColor.a<.62){
          sampleColor=textureLod(photo,st-vec2(0.,.0085),1.);
        }
      }else if(sampleColor.a<.43)discard;
    #endif
    vec3 rgb=sampleColor.rgb;
    // The scanned surfaces retain directional sunlight and self-shadow.
    // Use a warm key on the ridges and skylight in the shaded forest.
    vec3 light=normalize(vec3(.68,.52,.48));
    float luminance=dot(rgb,luma);
    // Fine relief from the source photo, filtered at the projected texel scale.
    vec2 texel=1./vec2(textureSize(photo,0));
    vec2 relief=vec2(dot(texture2D(photo,uv+vec2(texel.x,0.)).rgb,luma),
                     dot(texture2D(photo,uv+vec2(0.,texel.y)).rgb,luma))-luminance;
    vec3 n=normalize(slope-vec3(clamp(relief*1.55,vec2(-.32),vec2(.32)),0.));
    float exposure=dot(n,light)*.24+.91;
    vec3 warm=vec3(1.35,1.03,.79);
    vec3 moon=vec3(.255,.36,.545);
    float mist,shade,rough;
    #ifdef TREES
      shade=smoothstep(245.,600.,-world.z-float(LAKE_END));
      rough=mix(.81,.45,smoothstep(.035,.46,luminance));
      // Preserve cool cedar shadows while letting backlit deciduous
      // crowns carry amber and vermilion through both colour grades.
      float maple=smoothstep(.76,1.44,(rgb.r+.009)/(rgb.g+.009));
      float canopy=smoothstep(.022,.47,luminance);
      rgb*=mix(vec3(.79,.96,.92),vec3(1.28,.64,.52),maple);
      warm=mix(vec3(.85,1.04,1.18),vec3(1.62,1.15,.89),canopy);
      moon=mix(vec3(.16,.31,.59),vec3(.54,.39,.45),canopy);
      float clearance=smoothstep(0.,46.,world.y);
      exposure*=mix(.55,1.08,clearance);
      mist=.003+.026*shade;
      mist+=.058*exp(-abs(world.y-11.-4.*sin(world.x*.053+clock*.19))*.15);
    #else
      shade=smoothstep(0.,180.,world.y);
      float ice=smoothstep(.19,.68,luminance)*shade;
      rough=mix(.84,.56,ice);
      rgb=mix(rgb,vec3(luminance),.29);
      warm=mix(vec3(1.28,1.02,.82),vec3(1.73,1.29,.85),ice);
      moon=mix(vec3(.19,.28,.47),vec3(.61,.59,.67),ice);
      mist=.022+.067*exp(-world.y*.016);
    #endif
    // Slow, low-lying ribbons of mist, anchored to the terrain.
    float drift=world.x*.014+clock*.085;
    mist+=.074*exp(-abs(world.y-43.-12.*sin(drift)-7.*sin(drift*2.4))*.052)*shade;
    vec3 haze=mix(vec3(.5,.48,.44),vec3(.065,.092,.15),night);
    vec3 lit=rgb*mix(warm,moon,night)*exposure;
    #ifdef TREES
      // Dappled transmitted light at the canopy breaks. Feed bright
      // highlights to the same HDR bloom pass as the lanterns.
      float beams=.68+.32*sin(world.x*.094-world.y*.061+clock*.18);
      float leaves=canopy*(rim*.47+.63*maple*beams)*clearance;
      lit+=leaves*rgb*mix(vec3(.98,.47,.12),vec3(.40,.16,.09),night);
      lit+=rim*canopy*mix(vec3(.11,.067,.023),vec3(.035,.051,.098),night);
    #endif
    float glint=specularLight(n,light,normalize(toEye),rough);
    lit+=glint*mix(warm,moon,night)*smoothstep(.015,.35,luminance);
    lit+=mix(vec3(.007,.012,.018),vec3(.003,.007,.014),night);
    gl_FragColor=vec4(mix(lit,haze,mist),1.);
  }
`;

export function mountains(scene:Scene,loader:TextureLoader){
  const group=new Group();
  group.position.z=rearDoor;
  group.visible=false;
  scene.add(group);
  const clock={value:0},night={value:0},phone={value:0};
  const textures=['fuji','towada'].map((name,i)=>{
    const photo=loader.load('/assets/residence/'+name+'-4k.webp');
    photo.colorSpace=SRGBColorSpace;
    photo.anisotropy=2;
    const material=new ShaderMaterial({
      defines:{LAKE_END:lakeEnd,...(i?{TREES:1,LAKE_DRIFT:lakeDrift,LAKE_HEIGHT:lakeHeight}:{})},
      uniforms:{photo:{value:photo},clock,night,phone},
      vertexShader,fragmentShader
    });
    group.add(new Mesh(terrain(i===1),material));
    return photo;
  });
  let uploaded=0;
  return {
    warm(renderer:WebGLRenderer){
      const next=textures[uploaded];
      if(next?.image){
        renderer.initTexture(next);
        uploaded++;
      }
    },
    update(z:number,time:number,dark:number,portrait:number){
      group.visible=z<rearDoor+94;
      clock.value=time;
      night.value=dark;
      phone.value=portrait;
    },
    dispose(){for(const texture of textures)texture.dispose();}
  };
}
