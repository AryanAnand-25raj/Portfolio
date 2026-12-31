import {
  CatmullRomCurve3, DataTexture, DirectionalLight, DoubleSide, HemisphereLight,
  LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial,
  OrthographicCamera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial,
  Vector3, WebGLRenderer, WebGLRenderTarget
} from 'three';

// Keep the mesh, material and buffers alive across the chapters in each section.
// A flattened oval section gives the strip a continuous rolled edge.
export function createRibbon(canvas:HTMLCanvasElement){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:false});
  if(!context)return;
  const renderer=new WebGLRenderer({canvas,context,alpha:true});
  renderer.setClearColor(0,0);
  const camera=new OrthographicCamera(-1,1,1,-1,.1,8);
  camera.position.z=4;
  const scene=new Scene();
  const sun=new DirectionalLight(0xffedcf,2.25);
  sun.position.set(-1,2,2);
  scene.add(sun,new HemisphereLight(0xfff9ed,0x8cb8b6,1.65));

  // Anisotropic fibre pattern varies the roughness across the satin.
  const pixels=new Uint8Array(128*128*4);
  for(let i=0;i<pixels.length;i+=4){
    pixels[i+1]=155+43*Math.cos(i*.012)+31*Math.sin(i*1.78);
    pixels[i+3]=255;
  }
  const weave=new DataTexture(pixels,128,128);
  weave.wrapS=weave.wrapT=RepeatWrapping;
  weave.repeat.set(3,1);
  weave.magFilter=weave.minFilter=LinearFilter;
  weave.needsUpdate=true;
  const finish=new MeshStandardMaterial({
    roughnessMap:weave,roughness:.86,metalness:.16,side:DoubleSide,emissiveIntensity:.22
  });
  const length=240,sides=24;
  const strip=new PlaneGeometry(1,1,sides,length);
  const mesh=new Mesh(strip,finish);
  mesh.frustumCulled=false;
  scene.add(mesh);
  const curve=new CatmullRomCurve3(Array.from({length:10},()=>new Vector3()));
  const point=new Vector3(),tangent=new Vector3(),across=new Vector3(),normal=new Vector3();
  const axis=new Vector3(0,0,1);
  const positions=strip.getAttribute('position');
  function shape(progress:number,aspect:number){
    const t=progress*Math.PI*2;
    const sway=Math.sin(t),bend=Math.cos(t);
    const lift=Math.min(0,progress)*.19;
    const knots=[
      [-.19,.17,0],[.08+.09*sway,.33+.18*sway,.08],
      [.28,.17+.16*bend,.18],[.49,.55+.21*sway,.1],
      [.69,.76-.2*sway,.04],[.77,.47+.15*sway,.15],
      [.7+.113*(1-bend),.34+.1*bend,.26],[.70+.096*(1-bend),.61,.27],
      [.89,.73+.11*bend,.12],[1.2,.50-.27*sway,0]
    ];
    knots.forEach(([x,y,z],i)=>curve.points[i].set((2*x-1)*aspect,2*(y+lift)-1,z));
    const width=Math.min(.088,.108*aspect);
    for(let i=0;i<=length;i++){
      const u=i/length;
      curve.getPoint(u,point);
      curve.getTangent(u,tangent);
      across.crossVectors(axis,tangent).normalize().applyAxisAngle(tangent,.46*Math.sin(13*u+t));
      normal.crossVectors(tangent,across);
      for(let j=0;j<=sides;j++){
        const a=j*Math.PI*2/sides;
        const w=width*Math.cos(a),d=width*.18*Math.sin(a);
        positions.setXYZ(i*(sides+1)+j,point.x+w*across.x+d*normal.x,
          point.y+w*across.y+d*normal.y,point.z+w*across.z+d*normal.z);
      }
    }
    positions.needsUpdate=true;
    strip.computeVertexNormals();
  }

  const layer=new WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:LinearMipmapLinearFilter});
  const composite=new Scene();
  const screen=new PlaneGeometry(2,2);
  const uniforms={layer:{value:layer.texture},night:{value:0},phase:{value:0}};
  const grade=new ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D layer;
      uniform float night,phase;
      void main(){
        vec4 ink=texture2D(layer,v);
        vec4 halo=textureLod(layer,v,4.)*.65+textureLod(layer,v,6.)*.35;
        // Orthographic mirror of the strip in a horizontal plane.
        float depth=max(0.,.19-v.y);
        vec2 mirror=vec2(v.x+.003*sin(320.*depth+phase*12.),.38-v.y);
        vec4 reflection=textureLod(layer,mirror,1.5+depth*10.)*.36*
          smoothstep(0.,.03,depth)*(1.-smoothstep(.06,.19,depth));
        vec3 tint=mix(vec3(.21,.38,.31),vec3(.51,.75,.65),night);
        vec2 center=vec2(.53+.29*sin(phase*5.),.47+.21*cos(phase*4.));
        float glow=exp(-6.*dot(v-center,v-center));
        float coverage=ink.a+reflection.a;
        vec3 pigment=(ink.rgb+reflection.rgb+halo.rgb*.38)/max(.24,coverage+halo.a*.38);
        vec3 color=mix(tint,pigment,.6*smoothstep(.0,.65,coverage));
        color=color/(1.+color*.4);
        float alpha=(coverage*.16+halo.a*.11+glow*.068)*mix(1.,.49,night);
        gl_FragColor=vec4(color,alpha);
        #include <colorspace_fragment>
      }`
  });
  composite.add(new Mesh(screen,grade));
  return {
    resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const scale=Math.min(devicePixelRatio,1.5,Math.sqrt(1600000/(w*h)));
      camera.left=-w/h;
      camera.right=w/h;
      camera.updateProjectionMatrix();
      const width=Math.round(w*scale),height=Math.round(h*scale);
      renderer.setSize(width,height,false);
      layer.setSize(width,height);
    },
    draw(p:number,dark:boolean){
      shape(p,camera.right);
      uniforms.phase.value=p;
      uniforms.night.value=Number(dark);
      finish.color.setHSL(.36+.19*Math.sin(p*5),.25,dark?.51:.7);
      finish.emissive.copy(finish.color);
      renderer.setRenderTarget(layer);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(composite,camera);
    },
    dispose(){
      for(const item of [screen,strip,weave,finish,layer,grade,renderer])item.dispose();
    }
  };
}
