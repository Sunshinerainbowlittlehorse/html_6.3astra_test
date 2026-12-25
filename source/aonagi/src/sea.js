import * as THREE from 'three'
import { group, random } from './kit.js'

const current = `
  uniform float time;
  float wave(vec2 p) {
    return sin(p.y*3.3+p.x*1.7+time*1.5)*.021
          +sin(p.x*4.1-p.y*2.4+time*1.1)*.013
          +sin(p.y*10.+p.x*2.-time*2.3)*.006;
  }
`
const noise = `
  uniform float rain;
  float hash(vec2 q) {
    vec3 p = fract(q.xyx*vec3(.1031,.103,.0973));
    p += dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
  }
  float field(vec2 p) {
    vec2 f=fract(p);
    f=f*f*(3.-2.*f);
    vec2 k=floor(p);
    return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+1.),f.x),f.y);
  }
  float ringlets(vec2 p, float t) {
    vec2 cell = floor(p);
    float id=hash(cell);
    float life=fract(id*12.+t*.86);
    float d=length(fract(p)-.3-.4*vec2(hash(cell+21.),hash(cell+5.)));
    float e=min(abs(d-life*.25),abs(d-life*.25+.065));
    return (1.-smoothstep(.002,.011+fwidth(d)*.85,e))*(1.-life)*step(id,.54*rain);
  }
`
const vs = `
  uniform mat4 mirror;
  varying vec3 wp;
  varying vec4 reflection;
  void main() {
    wp=(modelMatrix*vec4(position,1)).xyz;
    reflection=mirror*vec4(wp,1.);
    #ifndef POOL
      wp.y+=wave(wp.xz);
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }
`
const fs = `
  uniform sampler2D reflectedScene;
  uniform float sun;
  varying vec4 reflection;
  varying vec3 wp;
  void main(){
    vec2 p=wp.xz;
    vec2 sc=reflection.xy/ reflection.w*.5+.5;
    float t=time;
    float rings=ringlets(p*1.34,t)+.65*ringlets(p*1.87+.42,t*.87);
    vec2 dir=normalize(vec2(viewMatrix[0][0],-viewMatrix[2][0])).yx;
    vec2 u=vec2(dot(dir.yx*vec2(1,-1),p),dot(dir,p));
    float d=length(wp-cameraPosition);
    float swell=wave(p);
    float a=field(u*vec2(.89,3.1)+vec2(.22,-.52)*t+swell*3.);
    float b=field(u*vec2(2.6,9.2)+vec2(-.42,.72)*t+swell*3.);
    float c=field(u*vec2(2.6,23.5)+vec2(.6,1.4)*t);
    float f=a*.58+b*.42;
    vec2 offset=vec2((c-.5)*.3,(a-.5)*1.3+(b-.5)*.7+2.*swell)/max(4.,d);
    #ifdef POOL
      vec4 obj=texture2D(reflectedScene,sc+offset*.061);
      vec3 color=mix(vec3(.55,.82,.91),obj.rgb*.77+vec3(.066,.13,.18),obj.a*.88);
      color+=.22*step(.89,c)+rings*.65;
      gl_FragColor=vec4(color,.77);
    #else
      vec4 obj=texture2D(reflectedScene,sc+offset);
      float bank=min(min(p.x+5.4,7.6-p.y),max(p.x-4.6,p.y+9.));
      float depth=smoothstep(0.,8.,bank+.9*swell);
      float blue=field(.23*p+vec2(.031,-.027)*t);
      vec3 color=mix(vec3(.013,.29,.34),vec3(.016,.64,.64),.18+depth*.68+blue*.23);
      float stripe=.6*f+.25*blue+.15*c;
      color+=vec3(.034,.105,.106)*(step(.44,stripe)+step(.57,stripe)-1.);
      float value=dot(obj.rgb,vec3(.28,.56,.16));
      vec3 reflectedColor=mix(vec3(.006,.115,.17),vec3(.015,.33,.39),step(.17,value));
      reflectedColor=mix(reflectedColor,vec3(.24,.74,.73),step(.41,value));
      reflectedColor=mix(reflectedColor,vec3(.80,.99,.96),step(.67,value));
      if(obj.r>obj.b*2. && obj.r>.31) reflectedColor=mix(reflectedColor,obj.rgb,.61);
      color=mix(color,reflectedColor,step(.42,obj.a)*(.46+.32*step(.4,f)));
      color=mix(color,vec3(.39,.96,.88),step(.705,f)*.55);
      float glitter=step(.845,f)*.70+step(.811,.58*b+.42*c)*.72;
      glitter+=step(.898,c)*step(.66,a);
      float rim=1.-smoothstep(.026,.065,abs(bank-.09+.18*(b-.5)));
      color*=.87+.13*sun;
      color+=vec3(.72,.85,.83)*(rings*.54+rim*.56);
      color+=vec3(1.15,1.04,.77)*glitter;
      float edge=13.-max(abs(p.x),abs(p.y));
      color+=vec3(.43,.64,.61)*(1.-smoothstep(.012,.053,edge));
      gl_FragColor=vec4(color,clamp(.82+.15*obj.a+.36*glitter+.12*rings,.65,1.));
    #endif
    #include <colorspace_fragment>
  }
`

export function sea(scene, fx) {
  const surface=group(scene)
  const reflection=new THREE.WebGLRenderTarget(1024,768)
  const camera=new THREE.PerspectiveCamera()
  const clip=[new THREE.Plane(new THREE.Vector3(0,1,0),-.018)]
  const uniforms={
    reflectedScene:{value:reflection.texture}, mirror:{value:new THREE.Matrix4()},
    time:{value:0}, rain:{value:1}, sun:{value:1}
  }
  const puddles=new THREE.WebGLRenderTarget(768,512)
  const puddleUniforms={...uniforms,reflectedScene:{value:puddles.texture},mirror:{value:new THREE.Matrix4()}}
  const material=pool=>new THREE.ShaderMaterial({
    uniforms:pool?puddleUniforms:uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    defines:pool ? {POOL:1} : {}, vertexShader:current+vs,fragmentShader:current+noise+fs
  })
  const water=new THREE.Mesh(new THREE.PlaneGeometry(18.4,20.6,120,136),material(false))
  water.position.set(3.8,0,-2.7)
  water.rotation.x=-Math.PI/2
  water.renderOrder=3
  surface.add(water)
  const wall=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:current+`
      varying vec3 wp;
      varying vec2 coord;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        wp.y+=uv.y*wave(wp.xz);
        coord=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:current+`
      varying vec3 wp;
      varying vec2 coord;
      void main(){
        float h=coord.y;
        float x=wp.x+wp.z;
        vec3 color=mix(vec3(.006,.205,.30),vec3(.054,.80,.76),h*h);
        float s=sin(4.7*x+.65*time+wp.y*1.7+sin(x*3.-time))+.55*cos(2.*x-time*1.1-wp.y);
        color+=.16*step(1.02,s)*h*h;
        color+=vec3(.5,.67,.64)*smoothstep(.973,1.,h);
        gl_FragColor=vec4(color,.38+.32*(1.-h)+.4*step(.973,h));
        #include <colorspace_fragment>
      }`})
  for(const [x,z,w,rot] of [[13,-2.7,20.6,Math.PI/2],[3.8,-13,18.4,Math.PI]]){
    const side=new THREE.Mesh(new THREE.PlaneGeometry(w,3.05,128,1),wall)
    side.position.set(x,-1.525,z)
    side.rotation.y=rot
    side.renderOrder=2
    surface.add(side)
  }
  const rng=random(16)
  const pool=material(true)
  const pools=[[-3.55,9.2,1.44,.58],[4.8,10.4,1.93,.74],[7.16,9.62,.62,.44],[.5,11.5,1.24,.52],[-7.8,11.86,1.24,.37],[-6.1,2.55,.36,1.44],[-6.27,-3.04,.58,1.33],[8.8,11.7,.72,.41],[-9.34,9.56,.55,.25],[-1.32,8.6,.51,.26]]
  for(const [x,z,w,d] of pools) {
    const shape=new THREE.Shape()
    for(let i=0;i<80;i++){
      const a=i*Math.PI/40, radius=.9+.09*Math.sin(3*a+x)+.075*Math.sin(5*a+z)+.06*Math.cos(8*a)+.07*rng()
      const u=Math.cos(a)*radius*w, v=Math.sin(a)*radius*d
      if(!i) shape.moveTo(u,v)
      else shape.lineTo(u,v)
    }
    const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),pool)
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,1.129,z)
    mesh.renderOrder=2
    surface.add(mesh)
  }
  fx.update.push(t=>{
    uniforms.time.value=t
    uniforms.rain.value=fx.rain
    uniforms.sun.value=fx.sun
  })
  const target=new THREE.Vector3()
  // Two water levels need independent views and clipping planes. Otherwise the
  // underside of the quay hides the masts and gulls in the shallow puddles.
  function mirrorPass(renderer,eye,height,buffer,params){
    camera.copy(eye,false)
    eye.getWorldDirection(target)
    target.add(eye.position)
    target.y=2*height-target.y
    camera.position.y=2*height-camera.position.y
    camera.up.set(0,1,0).applyQuaternion(eye.quaternion)
    camera.up.y*=-1
    camera.lookAt(target)
    camera.updateMatrixWorld()
    params.mirror.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    clip[0].constant=-height-.018
    renderer.clippingPlanes=clip
    renderer.setRenderTarget(buffer)
    renderer.render(scene,camera)
  }
  const last=new THREE.Matrix4()
  const previousView=new THREE.Matrix4()
  let previous=-10,previousPool=-10
  return function reflect(renderer,eye,t){
    previousView.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
    const moving=last.elements.some((v,i)=>Math.abs(v-previousView.elements[i])>.00001)
    if(t-previous<.08 && !moving) return
    last.copy(previousView)
    previous=t
    surface.visible=false
    mirrorPass(renderer,eye,0,reflection,uniforms)
    if(eye.position.y>1.12 && (moving || t-previousPool>.14)){
      mirrorPass(renderer,eye,1.129,puddles,puddleUniforms)
      previousPool=t
    }
    renderer.setRenderTarget(null)
    renderer.clippingPlanes=[]
    surface.visible=true
  }
}
