import * as THREE from 'three'
import { ball, group, mat, quad, random, rod } from './kit.js'
import { batch } from './batch.js'

const smooth=THREE.MathUtils.smoothstep
const tau=Math.PI*2

function sky(parent,fx) {
  // The view ray keeps the cloud layer in the same place when the camera orbits.
  const time={value:0}
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    depthWrite:false, uniforms:{time},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform float time;
      float hash(vec2 p) {
        vec3 f=fract(p.xyx*vec3(.1031,.0971,.1073));
        f+=dot(f,f.yzx+33.33);
        return fract((f.x+f.y)*f.z);
      }
      float cloud(vec2 p) {
        vec2 i=floor(p), q=smoothstep(0.,1.,fract(p));
        return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),
          mix(hash(i+vec2(0,1)),hash(i+1.),q.x),q.y);
      }
      void main(){
        vec3 d=normalize(ray);
        vec3 col=mix(vec3(.89,.97,.95),vec3(.46,.84,.92),smoothstep(-.79,.14,d.y));
        vec2 p=d.xz*(4./max(.19,.75-d.y))+vec2(-.038,.011)*time;
        float n=cloud(p)*.65+cloud(p*2.6)*.25+cloud(p*6.)*.1;
        float veil=smoothstep(.46,.72,n)*smoothstep(-.59,-.18,d.y);
        col=mix(col,vec3(1.,1.,.98),.63*veil);
        col+=vec3(.12,.05,.01)*pow(max(0.,dot(d,normalize(vec3(.7,.03,-.7)))),6.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.frustumCulled=false
  sky.renderOrder=20
  parent.add(sky)
  fx.update.push(t=>time.value=t)
}

function sunshower(parent,fx) {
  const rand=random(8765)
  const count=2460
  const geometry=new THREE.InstancedBufferGeometry()
  const plane=new THREE.PlaneGeometry(1,1)
  geometry.index=plane.index
  geometry.setAttribute('position',plane.attributes.position)
  geometry.setAttribute('uv',plane.attributes.uv)
  const seeds=Array.from({length:count*4},rand)
  geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(new Float32Array(seeds),4))
  geometry.instanceCount=count
  const uniforms={time:{value:0},sun:{value:1},rain:{value:1},
    cabins:{value:fx.cabins.map(()=>new THREE.Vector3())}}
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec4 seed;
      uniform vec3 cabins[3];
      uniform float time,sun,rain;
      varying vec2 coord;
      varying float strength;
      varying float warmth;
      void main(){
        float life=fract(time*(.49+.19*seed.w)+seed.z);
        vec3 p=vec3(28.*seed.x-14.+(life-.5)*3.98,13.*(1.-life),28.*seed.y-14.-1.2*life);
        p.x+=.16*sin(time*1.1+seed.y*3.);
        float h=(p.x < -5.4 || p.z>7.6) ? 1.13 : 0.;
        if(abs(p.x+10.04)<2.41 && abs(p.z+.34)<3.05) h=5.1;
        if(abs(p.x+9.79)<2.12 && abs(p.z-5.1)<2.02) h=4.04;
        for(int i=0;i<3;i++) {
          if(max(abs(p.x-cabins[i].x),abs(p.z-cabins[i].z))<1.) h=2.59;
        }
        float edge=13.4-max(abs(p.x),abs(p.z));
        float glint=pow(.5+.5*sin(seed.x*550.+time*6.1),6.);
        float size=.174+seed.w*.306;
        float dist=distance(cameraPosition,p);
        warmth=.10+glint*.57+.33*seed.z;
        strength=(.37+.27*seed.x+glint*.49)*sun*smoothstep(h,h+.27,p.y)
          *smoothstep(0.,1.6,edge)*(1.-smoothstep(9.5,13.,p.y))
          *smoothstep(0.,.18,rain*1.18-seed.y*.48-seed.w*.52)*smoothstep(.7,2.5,dist);
        vec3 velocity=vec3(.31,-1.,-.092);
        vec3 side=normalize(cross(velocity,cameraPosition-p));
        p+=size*velocity*position.y+side*position.x*clamp(dist*.00089,.006,.071);
        coord=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float strength,warmth;
      void main(){
        float width=1.-abs(coord.x*2.-1.);
        float alpha=width*(1.-abs(coord.y*2.-1.))*min(1.,strength);
        vec3 tint=mix(vec3(1.,.985,.894),vec3(1.,.78,.29),warmth);
        gl_FragColor=vec4(tint,alpha);
      }`
  })
  const rain=new THREE.Mesh(geometry,material)
  rain.renderOrder=10
  rain.frustumCulled=false
  parent.add(rain)
  fx.update.push(t=>{
    uniforms.time.value=t
    uniforms.sun.value=fx.sun
    uniforms.rain.value=fx.rain
    fx.cabins.forEach((cab,i)=>cab.getWorldPosition(uniforms.cabins.value[i]))
  })
}

function drips(parent,fx) {
  const rand=random(344)
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),
    new THREE.MeshBasicMaterial({color:0xfffbd6,transparent:true,opacity:.9,depthWrite:false}),fx.drips.length)
  drops.frustumCulled=false
  drops.renderOrder=8
  parent.add(drops)
  const streams=fx.drips.map(marker=>({marker,period:2.7+rand()*6.3,offset:rand()*7}))
  const dummy=new THREE.Object3D()
  fx.update.push(t=>{
    let n=0
    for(const {marker,period,offset} of streams){
      const dt=(t+offset)%period-.37
      if(dt>1.26)continue
      marker.getWorldPosition(dummy.position)
      const p=dummy.position
      const floor=p.z>7.6 || p.x < -5.4 ? 1.128 : 0
      const fall=Math.max(0,dt)
      p.y-=.02+4.9*fall*fall
      if(p.y<floor)continue
      p.x+=.107*fall*fall
      const r=.021*smooth(dt,-.37,-.02)*Math.sqrt(fx.rain)
      dummy.scale.set(r,r*(1.23+fall*2.5),r)
      dummy.updateMatrix()
      drops.setMatrixAt(n++,dummy.matrix)
    }
    drops.count=n
    drops.instanceMatrix.needsUpdate=true
  })
}

function rainbow(parent,fx) {
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    uniforms:{alpha:{value:0}},
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform float alpha;
      void main(){
        float band=coord.x;
        vec3 hue=.65+.35*cos(6.28*(.74*(1.-band)+vec3(0.,-.33,-.67)));
        float glow=sin(band*3.14159)*sin(coord.y*3.14159);
        gl_FragColor=vec4(hue,alpha*glow);
      }`
  })
  const g=new THREE.PlaneGeometry(1,1,1,86)
  const {position,uv}=g.attributes
  for(let i=0;i<position.count;i++){
    const a=uv.getY(i)*Math.PI,r=7.5+uv.getX(i)*.98
    position.setXYZ(i,Math.cos(a)*r,Math.sin(a)*r,0)
  }
  const arc=new THREE.Mesh(g,material)
  arc.position.set(5,.11,-6.46)
  arc.rotation.y=.66
  arc.renderOrder=7
  parent.add(arc)
  fx.update.push(()=>{
    const strength=smooth(1-fx.rain,.18,.89)
    arc.visible=strength>0
    material.uniforms.alpha.value=.218*strength
  })
}

function gull(flock,fx,index) {
  const bird=group(flock)
  bird.userData.moving=true
  const ivory=0xfffdf3, saffron=0xf7a130, slate=0x344661
  ball(bird,0,0,-.02,.105,.108,.249,ivory,12)
  ball(bird,0,.049,.168,.085,.089,.098,ivory,12)
  rod(bird,[0,.044,.236],[0,.029,.344],.032,saffron,7,.007)
  rod(bird,[0,.011,-.134],[0,.03,-.368],.074,ivory,6,.048).scale.x=1.46
  const legs=group(bird,0,-.065,0)
  legs.userData.moving=true
  const wings=[]
  const wingColors=[0xc4d3df,0xe7ecf4,slate].map(c=>mat(c,{side:THREE.DoubleSide}))
  for(const s of [-1,1]){
    ball(bird,.072*s,.072,.202,.014,.015,.016,slate,7)
    rod(legs,[s*.041,0,0],[s*.046,-.113,-.025],.011,saffron,6)
    rod(legs,[s*.046,-.113,-.025],[s*.046,-.113,.047],.012,saffron,5)
    const wing=group(bird,s*.068,.028,.031)
    wing.userData.moving=true
    const pts=[[0,0,-.16,.076],[.162,.058,-.155,.065],[.326,.086,-.115,.082],
      [.457,.041,-.138,.038],[.535,.024,-.172,-.016],[.667,.012,-.194,-.176]]
    const edge=([x,y,a,b],back)=>[x*s,y,back?a:b]
    for(let j=1;j<pts.length;j++){
      const a=pts[j-1],b=pts[j]
      quad(wing,[edge(a,1),edge(b,1),edge(b,0),edge(a,0)],wingColors[j<3?0:j===3?1:2])
    }
    wings.push([s,wing])
  }
  const roost=index===1 ? fx.perches[3] : index===2 ? fx.perches[6] : null
  const target=new THREE.Vector3(),point=new THREE.Vector3(),next=new THREE.Vector3()
  const path=roost && new THREE.CatmullRomCurve3((index===1 ? [
    [2.5,1.865,7.98],[1.6,3.11,6.19],[.33,5.1,3.55],[-.45,6.93,-3],
    [4.6,7.63,-6.11],[9.6,6.1,-3.6],[7.26,4.8,.42],[3.14,3.5,3.82],
    [2.51,2.31,6.45],[2.5,1.865,7.98]
  ] : [
    [-3.05,2.926,-4.81],[-1.45,3.83,-5.1],[1.6,5.67,-5.87],[6.31,7.1,-6.7],
    [11.24,8.41,-2],[8.67,7.22,3.23],[3.72,6.07,2.47],[.94,4.84,-2.72],
    [-1.47,3.36,-4.61],[-3.05,2.926,-4.81]
  ]).map(p=>new THREE.Vector3(...p)))
  const period=18+index*1.72
  const flight=t=>{
    const a=t*tau/period+index*2.48
    if(index===0) {
      const skim=1-smooth(Math.abs(Math.sin((a-.59)/2)),.136,.55)
      return [4.95+5.78*Math.cos(a),.36+(1-skim)*(5.63+.58*Math.sin(2*a))+.074*Math.cos(5*a),
        -2.96+6.25*Math.sin(a)]
    }
    return [1.6+(10.8-index*.61)*Math.cos(a),6.53+.525*index+.66*Math.sin(2*a+index),
      -.67+(index===3?12.23:7.63)*Math.sin(a)]
  }
  fx.update.push(t=>{
    let fold=0, bank=0, heading=0, pitch=0
    if(roost){
      const phase=(t+(index===1?21:4))%(period+8)
      const f=Math.min(1,phase/period)
      const land=smooth(f,.91,1)
      const lift=1-smooth(f,0,.085)
      const orient=land+lift
      path.getPointAt(f,point)
      path.getTangentAt(f,next)
      roost.getWorldPosition(target)
      point.addScaledVector(target.sub(path.points[0]).addScaledVector(bird.up,.185),orient)
      fold=smooth(f,.988,1)+1-smooth(f,0,.014)
      heading=Math.atan2(next.x,next.z)
      const resting=index===1 ? 1.52 : -1.49
      heading+=Math.atan2(Math.sin(resting-heading),Math.cos(resting-heading))*orient
      bank=.19*Math.sin(f*tau)*(1-orient)
      pitch=-next.y*.49*(1-orient)
    }else{
      point.fromArray(flight(t))
      next.fromArray(flight(t+.03)).sub(point).normalize()
      heading=Math.atan2(next.x,next.z)
      bank=.18+.17*Math.cos(t*1.23+index)
      pitch=-next.y*.61
    }
    legs.rotation.x=(1-fold)*1.39
    bird.position.copy(point)
    bird.rotation.set(pitch,heading+.17*fold*Math.sin(t*1.7),bank,'YXZ')
    const beating=smooth(Math.sin(t*1.58+index*4),.32,.86)
    for(const [s,wing] of wings){
      const flap=.083+.56*beating*Math.sin(t*11+index)
      wing.rotation.set(0,s*fold*1.51,s*(flap*(1-fold)-fold*.27),'YXZ')
      wing.scale.set(1-fold*.51,1-fold*.52,1-fold*.64)
    }
  })
}

export function weather(scene,fx) {
  const atmosphere=group(scene)
  sky(atmosphere,fx)
  sunshower(atmosphere,fx)
  drips(atmosphere,fx)
  rainbow(atmosphere,fx)
  const flock=group(scene)
  for(let i=0;i<6;i++)gull(flock,fx,i)
  batch(flock,fx)
  // Static dock shadows refresh slowly, so exclude fast-moving silhouettes.
  flock.traverse(node=>node.castShadow=false)
  return atmosphere
}
