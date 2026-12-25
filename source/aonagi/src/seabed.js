import * as THREE from 'three'
import {ball,box,group,mat,paint,random,ring,rod,shadow} from './kit.js'

const teal=0x1b676a
const rand=random(7241)
const choose=a=>a[Math.floor(rand()*a.length)]
const disk = (r,x,z) => [x+r*Math.sin(31*x+z),z+r*Math.cos(21*z-x)]

function shoal(root,fx,x,z,depth,width,length,count) {
  for(let i=0;i<count;i++){
    const fish=group(root)
    fish.userData.moving=true
    const silver=choose([0x91d6d4,0x449794,0xffb54d,0x3b9aa6])
    const dark=0x18435a
    ball(fish,.02,0,0,.195,.083,.052,silver)
    ball(fish,0,.031,0,.164,.058,.054,dark)
    for(const side of [-1,1]){
      ball(fish,.129,.022,.038*side,.02,.02,.011,0x152837,6)
      ball(fish,-.058,0,.051*side,.07,.027,.01,0x85b6af,7).rotation.z=.28
    }
    const tail=group(fish,-.156,0,0)
    tail.userData.moving=true
    for(const side of [-1,1]) rod(tail,[0,0,0],[-.138,.068*side,0],.016,silver,5,.043)
    fish.scale.setScalar(.64+rand()*.94)
    const phase=rand()*1.6, spread=.66+rand()*.32, h=depth+.51*rand()
    fx.update.push(t=>{
      const a=t*.27+phase, dx=width*Math.cos(a),dz=-length*Math.sin(a)
      fish.position.set(x+width*spread*Math.sin(a),h+.12*Math.cos(a*4+i),z+length*spread*Math.cos(a))
      fish.rotation.y=Math.atan2(-dz,dx)+.067*Math.sin(10*t+i)
      tail.rotation.y=.51*Math.sin(10*t+i)
    })
  }
}

function kelp(root,fx) {
  const vertices=[], colors=[], weights=[], triangles=[]
  function tuft(x,y,z,scale) {
    for(let i=0;i<9;i++){
      const size=scale*(.5+.65*rand()), dx=(rand()-.5)*scale*.7,dz=(rand()-.5)*scale*.7
      const angle=rand()*6.28
      const clr=new THREE.Color(choose([0x80bc58,0x0f9475,0x317f57,0x1d8571,0x7aca87]))
      for(let j=0;j<=8;j++){
        const f=j/8, idx=weights.length
        const w=(.016+.054*Math.sin(f*3.05))*Math.min(size,1)
        for(const k of [-1,1]){
          vertices.push(x+dx*f+Math.cos(angle+3*f)*k*w,y+size*f,z+dz*f+Math.sin(angle+3*f)*k*w)
          colors.push(...clr.clone().multiplyScalar(.3+.7*f).toArray())
          weights.push(f*size)
        }
        if(j)triangles.push(idx-2,idx-1,idx,idx-1,idx+1,idx)
      }
    }
  }
  for(let j=0;j<58;j++) tuft(-4.8+rand()*17.58,-3.01,-12.4+rand()*19.47,.4+rand()*.91)
  for(let i=0;i<21;i++) tuft(12.25-.6*rand(),-3,-12.35+i*.9,.51+rand()*.79)
  for(let i=0;i<26;i++){
    tuft(-5.28,-1.18,-8+rand()*15,rand()*.63+.16)
    tuft(-4.6+rand()*17,-.94,7.43,.19+rand()*.56)
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geo.setAttribute('weight',new THREE.Float32BufferAttribute(weights,1))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  const phase={value:0}
  const grass=mat(0xffffff,{vertexColors:true,side:THREE.DoubleSide})
  grass.onBeforeCompile=shader=>{
    shader.uniforms.phase=phase
    shader.vertexShader='uniform float phase; attribute float weight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position+weight*vec3(.18*sin(phase+position.z*3.+position.y*2.),0.,.13*cos(phase*.8+position.x*1.6));
    `)
  }
  const leaves=new THREE.Mesh(geo,grass)
  leaves.userData.moving=true
  root.add(leaves)
  fx.update.push(t=>phase.value=t*1.35)
}

function shellBeds(root) {
  for(const [x,z,length,rotation] of [[-5.36,-8.65,16.1,Math.PI/2],[12.97,7.54,18.1,Math.PI],[12.98,13,25.9,0],[13,7.7,5.2,Math.PI/2]]){
    const colony=group(root,x,0,z)
    colony.rotation.y=rotation
    for(let n=0;n<length*1.5;n++){
      const u=rand()*length*(rotation===Math.PI?1:-1)
      const local=group(colony,u,-.13-rand()*1.15,.046)
      for(let i=0;i<8;i++){
        const [a,b]=disk(rand()*.28,rand()*.05,rand()*.11)
        const r=.035+rand()*.059
        if(rand()<.5) {
          ball(local,a,b,.023,r*.67,r*1.34,r*.45,choose([0xdacdb1,0x889995,0xb5baa8]),6).rotation.z=rand()*2-1
        } else {
          rod(local,[a,b,0],[a,b,r],r,0xaec2b5,6,r*.63)
          rod(local,[a,b,r],[a,b,r+.006],r*.39,0x4b6464,6)
        }
      }
    }
  }
}

export function seabed(root,fx) {
  const bed=group(root)
  bed.userData.moving=true
  const texture=paint(1024,1024,(ctx,w,h)=>{
    ctx.fillStyle='#61b0ab'
    ctx.fillRect(0,0,w,h)
    for(let i=0;i<23000;i++){
      ctx.fillStyle=choose(['#7dc7af','#548f92','#3b9994','#87cfba'])
      ctx.beginPath()
      ctx.ellipse(w*rand(),h*rand(),1+rand()*4,1+rand()*3,rand()*3,0,6.29)
      ctx.fill()
    }
  })
  const floor=box(bed,3.8,-3.195,-2.7,18.39,.29,20.59,mat(0xa2e4db,{map:texture}))
  floor.castShadow=false
  const stone=new THREE.DodecahedronGeometry(1,0)
  const gravel=new THREE.InstancedMesh(stone,mat(0xffffff,{flatShading:true}),1750)
  const dummy=new THREE.Object3D()
  for(let i=0;i<gravel.count;i++){
    const r=.044+.22*rand()**2
    dummy.position.set(i<265?12.95-r-rand()*.75:-5.1+rand()*17.78,-3.04,-12.72+rand()*20)
    dummy.rotation.set(rand()*.24,rand()*6,rand()*.32)
    dummy.scale.set(r,r*(.3+rand()*.6),r*(.43+rand()*.52))
    dummy.updateMatrix()
    gravel.setMatrixAt(i,dummy.matrix)
    gravel.setColorAt(i,new THREE.Color(choose([0x519996,0x83b6a5,0x4a8889,0x90bbb3,0x457c84,0x486c70,0xacc9ac])))
  }
  bed.add(gravel)
  for(const [x,z] of [[11.82,1.3],[9.7,-7],[-.3,-11.67],[6.7,2.4]]){
    shadow(bed,x,-3.036,z,.81,.71,.59)
    const tyre=group(bed,x,-2.85,z)
    tyre.rotation.x=1.36
    for(const dy of [-.068,.068]) ring(tyre,0,0,dy,.45,.113,0x163c48,28)
    for(let j=0;j<6;j++) ring(tyre,0,0,(j-2.5)*.046,.546,.022,0x255259,28)
  }
  for(let j=0;j<91;j++){
    const link=ring(bed,11.7+.75*Math.sin(j*.139),-2.91,-9.2+j*.161,.087,.025,teal,10)
    link.scale.y=1.43
    link.rotation.set(1.57,j%2*1.42,-.56*Math.cos(j*.139),'XZY')
  }
  kelp(bed,fx)
  shellBeds(root)
  shoal(bed,fx,10,-3.2,-1.67,2.64,6.38,10)
  shoal(bed,fx,8,-8.04,-2.21,4.09,4.41,6)
  shoal(bed,fx,5,.4,-1.04,4.09,3.1,7)
  const bubbles=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({size:.045,color:0xdffff5,transparent:true,opacity:.71,depthWrite:false}))
  const pos=new THREE.Float32BufferAttribute(new Float32Array(135*3),3)
  bubbles.geometry.setAttribute('position',pos)
  const origins=Array.from({length:135},()=>[9+rand()*3.76,rand()*3,-12.7+rand()*19.8])
  bed.add(bubbles)
  fx.update.push(t=>{
    origins.forEach(([x,y,z],i)=>pos.setXYZ(i,x+.12*Math.sin(t+i),-3+(y+t*.29)%3,z))
    pos.needsUpdate=true
  })
  return bed
}
