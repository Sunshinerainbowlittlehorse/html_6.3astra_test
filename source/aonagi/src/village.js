import * as THREE from 'three'
import {group,box,rod,ball,ring,line,paint,mat,ink,shadow,random} from './kit.js'

const tau = Math.PI * 2
const red = 0xf34133, oxblood = 0xb42e32, white = 0xfff8e5, iron = 0x344b59
const concrete = 0xc8d2cc

export function village(root,fx) {
  const rand = random(1946)
  breakwater(root,rand)
  lighthouse(root,fx)
  waveBreakers(root,fx,rand)
  horizon(root,fx)
  hillside(root,rand)
}

function breakwater(root,rand) {
  const pier = group(root,-.4,0,-10.4)
  box(pier,0,-1.05,0,9.98,4,2.73,0x556f74)
  const courses = [
    [-3.05,-1.85,0x456369],[-1.85,-.7,0x567377],[-.7,.12,0x627e7b],
    [.12,.37,0x8b9b90],[.37,.93,0xb3c2bf],[.93,1.12,0xd9ddd4]
  ]
  for (const [base,top,color] of courses) {
    for (let i=0;i<8;i++) {
      const x = -4.375+i*1.25
      box(pier,x,(top+base)/2,0,1.24,top-base-.008,2.8,color,top>0?.18:false)
      if (top===1.12) {
        box(pier,x,1.313,-1.25,1.238,.39,.29,concrete,.18)
        box(pier,x,1.537,-1.25,1.247,.064,.34,0xe4e3d6)
        for (let j=0;j<4;j++) {
          const h = .07+rand()*.4
          box(pier,x-.51+rand()*1.02,.94-h/2,1.402,.014+rand()*.052,h,.005,0x99ada9)
        }
        if (i<5) {
          box(pier,x,1.163,1.24,1.22,.088,.145,0xe4e5da,.18)
          box(pier,x-.45,1.209,1.24,.13,.008,.145,0xfdbb35)
        }
      }
    }
  }
  for(const x of [-3.7,-.8,1.4,4.27]){
    ring(pier,x,.65,1.436,.101,.026,iron)
    box(pier,x,.77,1.414,.095,.08,.075,0x945437)
  }
  for (const x of [-2.54,-2.18]){
    line(pier,[[x,-1.45,1.58],[x,1.31,1.58],[x,1.43,1.52],[x,1.43,1.28],[x,1.12,1.25]],.027,0xa56440)
    for(const y of [-1,.73]) rod(pier,[x,y,1.39],[x,y,1.58],.025,iron,6)
  }
  for(let i=0;i<10;i++){
    const y = 1.1-i*.27
    rod(pier,[-2.54,y,1.58],[-2.18,y,1.58],.024,0x875236,8)
  }
  for(let i=0;i<7;i++) {
    const x = -4.5+i*.93
    rod(pier,[x,1.12,-.92],[x,1.95,-.92],.026,0xe9e9df)
    box(pier,x,1.17,-.92,.12,.1,.12,iron)
    if(i>0) {
      for (const y of [1.61,1.93]) rod(pier,[x-.93,y,-.92],[x,y,-.92],.022,white)
    }
  }
}

function lighthouse(root,fx) {
  const tower = group(root,3,0,-10.53)
  tower.rotation.y=.48
  function drum(y1,y2,r1,r2,color,draw=false) {
    const part = rod(tower,[0,y1,0],[0,y2,0],r1,color,32,r2)
    if (draw) ink(part,.25)
    return part
  }
  function hoop(y,radius,tube,color) {
    ring(tower,0,y,0,radius,tube,color,36).rotation.x=Math.PI/2
  }
  shadow(tower,0,1.128,0,1.64,1.5,.53)
  drum(1.12,1.31,1.14,1.14,concrete,true)
  drum(1.31,1.52,.98,.96,0xe6e4d8,true)
  drum(1.52,1.71,.89,.89,oxblood,true)
  drum(1.71,2.81,.84,.759,red)
  drum(2.81,4.14,.759,.661,white)
  drum(4.14,5.24,.661,.58,red)
  drum(5.24,5.49,.58,.84,oxblood)
  drum(5.49,5.63,.97,.97,white,true)
  drum(5.63,5.7,.99,.99,red)
  for(const y of [1.7,2.81,4.14,5.22]) hoop(y,.84-(y-1.71)*.074,.013,y===2.81?0xeaa08a:oxblood)
  // The entry faces the inner harbour. The access ladder climbs the seaward flank.
  const door=group(tower,0,2.08,.792)
  door.rotation.x=-.074
  box(door,0,0,0,.52,1.16,.108,white,true)
  box(door,0,0,.064,.423,1.09,.042,iron,true)
  box(door,0,.53,.089,.6,.044,.23,0xf6e8ce,true)
  for (let i=0;i<6;i++) box(door,0,-.42+i*.038,.09,.31,.021,.016,0x7f9292)
  ball(door,.14,0,.108,.028,.028,.028,0xf7b445)
  const plaque=mat(white,{map:paint(384,112,ctx=>{
    ctx.fillStyle='#254955'
    ctx.fillRect(0,0,384,112)
    ctx.fillStyle='#fff7d8'
    ctx.font='bold 65px sans-serif'
    ctx.textAlign='center'
    ctx.fillText('青凪港灯台',192,80)
  })})
  box(door,0,.219,.091,.38,.11,.014,plaque)
  for (let i=0;i<4;i++) {
    const window=group(tower)
    window.rotation.y = i*Math.PI/2
    rod(window,[0,3.45,.665],[0,3.45,.732],.152,iron,16)
    ring(window,0,3.45,.733,.143,.023,0xbd7740)
    rod(window,[0,3.45,.733],[0,3.45,.742],.116,0x458497,16)
    box(window,0,3.47,.744,.2,.015,.012,0xd1efe7)
  }
  for(const z of [-.14,.14]) {
    rod(tower,[.99,1.31,z],[.694,5.49,z],.018,iron)
    for (let i=0;i<4;i++) rod(tower,[.96-.08*i,1.77+1.14*i,z],[.77-.08*i,1.77+1.14*i,z],.014,iron)
  }
  for(let i=0;i<19;i++) {
    const x=.98-.0155*i, y=1.51+.22*i
    rod(tower,[x,y,-.14],[x,y,.14],.016,0xaec9c7,6)
  }
  for (let i=0;i<16;i++) {
    const panel=group(tower)
    panel.rotation.y=tau*i/16
    rod(panel,[.907,5.7,0],[.907,6.28,0],.017,red,7)
    if (i%2===0) {
      rod(panel,[.596,5.06,0],[.864,5.49,0],.04,red,7)
      rod(panel,[.53,6.05,0],[.53,6.91,0],.032,iron,8)
    }
  }
  for (const y of [5.95,6.26]) hoop(y,.905,.021,red)
  drum(5.7,6.08,.56,.56,red,true)
  drum(6.04,6.12,.61,.61,iron)
  drum(6.12,6.88,.521,.521,mat(0x7fdddd,{transparent:true,opacity:.28,roughness:.23,depthWrite:false}))
  drum(6.12,6.28,.185,.24,iron)
  const lens=mat(0xffdd75,{emissive:0xffb23d,emissiveIntensity:.4})
  drum(6.28,6.72,.225,.225,lens)
  for(let i=0;i<9;i++) hoop(6.31+.047*i,.223,.017,0xfff4ac)
  hoop(6.54,.536,.018,iron)
  drum(6.87,6.97,.69,.69,oxblood,true)
  drum(6.97,7.21,.72,.48,red)
  drum(7.21,7.35,.48,.12,red)
  ball(tower,0,7.37,0,.105,.115,.105,0xffc750)
  drum(7.37,7.96,.023,.01,iron)

  const gradient = paint(128,128,ctx=>{
    const halo=ctx.createRadialGradient(64,64,0,64,64,64)
    halo.addColorStop(0,'#ffffec')
    halo.addColorStop(.21,'#fff7abce')
    halo.addColorStop(.46,'#ffa9454c')
    halo.addColorStop(1,'#ffc96600')
    ctx.fillStyle=halo
    ctx.fillRect(0,0,128,128)
  })
  const flare=new THREE.Sprite(new THREE.SpriteMaterial({
    map:gradient,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending
  }))
  tower.add(flare)
  flare.position.y=6.5
  flare.scale.set(3.55,3.55,1)
  const direction = new THREE.Vector3()
  const origin = new THREE.Vector3()
  const vertical = new THREE.Vector3(0,1,0)
  flare.onBeforeRender=(_renderer,scene,camera)=>{
    camera.getWorldPosition(direction)
    tower.getWorldPosition(origin)
    origin.y+=6.5
    direction.sub(origin).normalize().multiplyScalar(.64)
    direction.applyAxisAngle(vertical,-tower.rotation.y)
    flare.position.copy(direction)
    flare.position.y+=6.5
    flare.updateMatrixWorld()
  }
  fx.update.push(t=>{
    const flash=1-THREE.MathUtils.smoothstep(Math.abs(t%116-43),.16,.87)
    lens.emissiveIntensity=.36+flash*5
    flare.material.opacity=.085+flash*.9
  })
}

function waveBreakers(root,fx,rand) {
  const stones=[
    [4.86,.19,-9.45,.95],[5.58,-.19,-9.62,.84],[5.25,.36,-10.55,1.1],
    [5.9,-.03,-11.14,.87],[5,.08,-11.87,1],[4.28,-.08,-12.33,.73],
    [4.95,-.61,-8.99,.75],[5.11,.74,-11.45,.85],[5.17,.56,-9.75,.87]
  ]
  for(let i=0;i<12;i++) stones.push([3.61-.745*i,rand()*.45-.06,-12.32,.73])
  for(const [x,y,z,size] of stones) {
    const base=group(root,x,y,z)
    base.scale.setScalar(size)
    base.rotation.set(rand()*3,rand()*4,rand()*3)
    const shade=[0xd7ded9,0xc1cbc5,0xe2e3d9,0xb8c7c9][Math.floor(rand()*4)]
    for(let i=0;i<4;i++) {
      const arm=group(base)
      arm.rotation.order='YXZ'
      arm.rotation.y=i*tau/3
      if(i<3) arm.rotation.x=Math.acos(-1/3)
      const body=rod(arm,[0,-.11,0],[0,.72,0],.275,shade,10,.166)
      ink(body,.18,40)
      rod(arm,[0,.72,0],[0,.75,0],.166,shade,10,.137)
      rod(arm,[0,.75,0],[0,.753,0],.042,0x95a7a4,8)
    }
  }
  // A submerged rubble bank backs the concrete units all the way to the seabed.
  const rubble = new THREE.DodecahedronGeometry(1)
  for(const [x,,z] of stones) {
    for(let j=0;j<4;j++) {
      const stone = new THREE.Mesh(rubble,mat(j<2?0x52747a:0x648989))
      stone.position.set(x+.068*Math.sin(x+j),-2.56+j*.69,z)
      stone.rotation.y=x+j*1.73
      stone.scale.set(.68,.51,.552)
      stone.receiveShadow=true
      root.add(stone)
    }
  }
  // Draw broken white eddies on sloping waves by moving only their outline vertices.
  const froth=new THREE.BufferGeometry()
  const centers=[], scales=[], phases=[], vertices=[], indices=[]
  for(let i=0;i<165;i++) {
    const z=-12.73+4.1*rand()
    const x=4.57+1.8*rand()+.24*Math.sin((z+12.7)*2.2)
    const radius=.038+.26*rand()**2
    const start=vertices.length/3
    for(let j=0;j<7;j++) {
      const angle=tau*j/7
      const r=radius*(.72+.6*rand())
      centers.push(x,z)
      scales.push(r*Math.cos(angle),r*.55*Math.sin(angle))
      phases.push(i)
      vertices.push(x,0,z)
      if(j>=2) indices.push(start,start+j,start+j-1)
    }
  }
  const points=new THREE.Float32BufferAttribute(vertices,3)
  froth.setAttribute('position',points)
  froth.setIndex(indices)
  const spray=new THREE.Mesh(froth,new THREE.MeshBasicMaterial({
    color:0xf4fffa,transparent:true,opacity:.86,depthWrite:false,side:THREE.DoubleSide
  }))
  spray.renderOrder=5
  spray.userData.moving=true
  root.add(spray)
  fx.update.push(t=>{
    for(let i=0;i<points.count;i++){
      const x=centers[i*2], z=centers[i*2+1]
      const wave=Math.sin(t*1.6+z*2.7-x*2)
      const pulse=Math.max(0,.5+.45*wave+.36*Math.sin(t*2.6+phases[i]))
      points.setXYZ(i,x+.14*wave+scales[i*2]*pulse,.041+.063*pulse,z+scales[i*2+1]*pulse)
    }
    points.needsUpdate=true
  })
}

function horizon(root,fx) {
  const wall=group(root,9.68,0,-12.39)
  for(let i=0;i<16;i++){
    const x=-3.09+.412*i
    box(wall,x,-1.4,0,.408,3.28,.58,0x9dbdc2)
    box(wall,x,.298,-.15,.41,.126,.246,0xcbe3e1)
  }
  rod(wall,[-3, .24,0],[-3,1.06,0],.13,0xe1eee9,12,.08)
  rod(wall,[-3,1.06,0],[-3,1.28,0],.103,0x78c3b3,12)
  for(let i=0;i<3;i++) {
    const mist=shadow(wall,-1.13+i*1.13,.15,.11,1.78,.62,.18)
    mist.material = mist.material.clone()
    mist.material.color.setHex(0xf3fffc)
    mist.userData.moving=true
    mist.renderOrder=7
    mist.rotation.x=-.3-i*.36
    mist.scale.y=.76
    fx.update.push(t=>{
      mist.position.x=-1.13+i*1.13+.32*Math.sin(t*.14+i)
      mist.position.y=.43+.11*Math.sin(t*.21+i*2)
      mist.material.opacity=.33+.09*Math.sin(.32*t+i*2)
    })
  }
}

function hillside(root,rand) {
  // Retaining walls on the four landings follow the old footpath up from the quay.
  const colors=[0x778f87,0x899e94,0x86988d,0x98a89a,0xa5b2a4,0x9faba2]
  function terrace(x1,x2,z1,z2,y1,y2) {
    const x=(x1+x2)/2, z=(z1+z2)/2, h=y2-y1, w=x2-x1, d=z2-z1
    box(root,x,y1+h/2,z,w-.094,h-.02,d-.094,0x496364)
    const rows=Math.ceil(h/.385), dy=(h-.09)/rows
    function stonework(cx,cz,rot,length) {
      const face=group(root,cx,y1,cz)
      face.rotation.y=rot
      for(let i=0;i<rows;i++) {
        let u=0
        while (u<length-.002) {
          let span=.3+rand()*.43
          if (u+span+.24>length) span=length-u
          const color = colors[Math.floor(rand()*colors.length)]
          const stone=box(face,u+span/2,(i+.5)*dy,-.036,span-.015,dy-.012,.081+rand()*.067,color)
          stone.rotation.z=(rand()-.5)*.047
          u+=span
        }
      }
    }
    stonework(x1,z2,0,w)
    stonework(x2,z2,Math.PI/2,d)
    stonework(x2,z1,Math.PI,w)
    stonework(x1,z1,-Math.PI/2,d)
    box(root,x,y2-.047,z,w+.025,.094,d+.02,0xb1c27e,.18)
  }
  terrace(-12.94,-7.1,-12.94,-4.25,1.12,2.32)
  terrace(-12.91,-9.64,-12.91,-4.89,2.32,3.58)
  terrace(-9.58,-7.16,-12.88,-9.19,2.32,3.46)
  terrace(-12.85,-9.87,-12.85,-9.68,3.58,5.19)

  function stairs(x,z,y,top,angle,depth,count) {
    const path = group(root,x,y,z)
    path.rotation.y=angle
    const rise=(top-y)/count, step=depth/count
    for(let i=0;i<count;i++){
      const h=rise*(i+1)
      box(path,0,h/2,-(i+.5)*step,.7,h,step+.002,0xbcbeb2,.18)
      box(path,0,h+.004,-i*step-.019,.69,.01,.042,0xece5ce)
    }
    for (const side of [-.315,.315]) {
      for(const i of [0,Math.floor(count/2),count-1]) {
        const z=-(i+.5)*step, h=rise*(i+1)
        rod(path,[side,h,z],[side,h+.495,z],.018,0x527a7b,6)
      }
      rod(path,[side,.494+rise,-.5*step],[side,top-y+.494,-depth+.5*step],.021,white,6)
    }
  }
  stairs(-5.96,-8.47,1.12,2.32,Math.PI/2,1.14,8)
  stairs(-8.15,-8.36,2.32,3.58,Math.PI/2,1.49,8)
  stairs(-7.56,-7.87,2.32,3.46,0,1.32,7)
  stairs(-10.22,-8.58,3.58,5.19,0,1.10,9)
  box(root,-7.625,2.326,-8.36,1.06,.02,.7,concrete)
  box(root,-10.11,3.591,-8.29,.94,.025,.59,concrete)

  const slate=[0x39576b,0x63859a,0x466378]
  const terracotta=[0x994c3e,0xe58c60,0xcd6d4c]
  const jade=[0x245967,0x58949a,0x367584]
  cottage(root,-8.31,2.32,-6.25,1.52,.89,0xfff1c8,jade,true)
  cottage(root,-11.38,3.58,-6.8,.11,1,0xf0dcc1,terracotta,false)
  cottage(root,-8.28,3.46,-10.86,1.67,.86,0xf9efdc,terracotta,false)
  cottage(root,-11.43,5.19,-10.88,.06,.97,0xfff9e0,slate,true)

  const poles=[[-6.62,1.12,-6.2,4.25],[-9.88,3.58,-5.13,3.2],[-9.91,5.19,-11.39,3.19]]
  for(let i=0;i<poles.length;i++){
    const [x,y,z,h]=poles[i], t=y+h
    rod(root,[x,y,z],[x,t,z],.064,0x8b8f83,8,.04)
    box(root,x,t-.27,z,.65,.049,.056,0x675e52)
    for(const dx of [-.25,0,.25]) {
      rod(root,[x+dx,t-.25,z],[x+dx,t-.163,z],.036,0xeee4c8,8)
      if(i===0) continue
      const [a,b,c,d]=poles[i-1]
      line(root,[[a+dx,b+d-.171,c],[(x+a)/2+dx,(b+d+t)/2-.62,(z+c)/2],[x+dx,t-.171,z]],.009,iron,true)
    }
    if(i===0) {
      for(let j=0;j<6;j++) rod(root,[x,y+.3+j*.113,z],[x,y+.42+j*.113,z],.072,j%2?iron:0xffcf4f)
    }
  }
  grove(root,rand)
}

function cottage(root,x,y,z,rotation,scale,plaster,tiles,tall) {
  const home=group(root,x,y,z)
  home.rotation.y=rotation
  home.scale.setScalar(scale)
  const frame=0x644b3f, timber=0x95664c, glass=0x457380
  const height=tall?2.06:1.33
  shadow(home,0,.009,0,1.40,1.09,.38)
  box(home,0,.12,0,2.25,.24,1.58,0x8f9489,.24)
  box(home,0,height/2+.06,0,2.14,height-.12,1.51,plaster,.22)
  for(let j=0;j<8;j++){
    // Each shorter course closes the triangular gable.
    box(home,0,height+.027+j*.055,0,2.131,.057,1.51-j*.193,plaster)
  }
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      box(home,side*1.056,height/2,end*.743,.071,height,.071,frame)
    }
    box(home,0,.332,side*.762,2.126,.249,.043,timber)
    box(home,side*1.065,.332,0,.042,.249,1.51,timber)
    const gable=group(home,side*1.081,height,0)
    gable.rotation.y=side*Math.PI/2
    box(gable,0,0,0,1.55,.069,.058,frame)
    box(gable,0,.195,0,.071,.41,.054,frame)
    for(const dx of [-.215,.215]) box(gable,dx,.109,0,.041,.242,.05,timber)
    box(home,0,height-.047,side*.76,2.205,.082,.054,frame)
  }
  function windowPane(xCenter,yCenter,width,facing) {
    const pane=group(home)
    pane.rotation.y=facing
    const face=group(pane,xCenter,yCenter,facing===0?.766:1.074)
    box(face,0,0,0,width,.58,.057,frame)
    box(face,0,0,.031,width-.064,.5,.019,glass)
    box(face,-width*.206,.051,.044,width*.38,.386,.013,0x95bec1)
    box(face,width*.158,.085,.042,width*.28,.322,.013,0xcad3c1)
    for(let i=-1;i<=1;i++) box(face,i*width*.231,0,.057,.019,.51,.023,frame)
    box(face,0,.11,.057,width,.019,.022,timber)
    box(face,0,-.293,.02,width+.08,.055,.148,timber)
    box(face,0,.356,.056,width+.136,.052,.236,tiles[0]).rotation.x=.176
    box(face,0,.4,.062,width+.151,.029,.25,tiles[2]).rotation.x=.176
  }
  windowPane(.337,.73,1.095,0)
  for(const side of [-1,1]) windowPane(0,.73,.953,side*Math.PI/2)
  if(tall) {
    windowPane(-.466,1.578,.83,0)
    windowPane(.466,1.578,.83,0)
    windowPane(.067,1.57,.78,Math.PI/2)
    box(home,0,1.151,.913,2.11,.068,.385,0x988069)
    for(let i=0;i<=14;i++) box(home,i*.14-.98,1.334,1.086,.022,.36,.021,frame)
    box(home,0,1.522,1.084,2.075,.041,.037,frame)
  }
  box(home,-.595,.572,.773,.522,.974,.093,frame,true)
  box(home,-.595,.612,.826,.44,.81,.025,0x507783)
  for(let j=0;j<6;j++) box(home,-.775+.071*j,.591,.844,.027,.889,.024,timber)
  box(home,-.59,.093,.937,.655,.184,.329,0xd2c5ab)
  box(home,-.583,1.1,.918,.804,.071,.407,tiles[0]).rotation.x=.16
  ball(home,-.927,.87,.856,.086,.135,.088,0xfa633d,7)
  box(home,-.93,.974,.836,.155,.037,.15,frame)
  rod(home,[.967,.11,.798],[.967,height,.798],.025,0x738178,7)

  const pitch=.48, half=1.08
  for(const side of [-1,1]) {
    const roof=group(home,0,height+.456,0)
    roof.rotation.x=side*pitch
    box(roof,0,.005,side*half/2,2.53,.096,half,tiles[0],.22)
    for(let j=0;j<7;j++) {
      const offset=side*(j+.5)*half/7
      const course=box(roof,0,.062,offset,2.54,.046,.162,tiles[2])
      course.rotation.x=-side*.086
    }
    for(let j=0;j<22;j++) {
      const u=j*.12-1.26
      rod(roof,[u,.085,0],[u,.085,side*1.092],.032,tiles[j%3===0?1:2],6)
    }
    box(roof,0,-.016,side*1.09,2.571,.091,.044,tiles[0])
    box(roof,0,.048,side*1.104,2.58,.029,.044,tiles[1])
    for(const end of [-1,1]) {
      box(roof,end*1.27,0,side*.542,.061,.131,1.119,tiles[0])
      box(roof,end*1.27,.073,side*.542,.061,.022,1.119,tiles[1])
    }
  }
  rod(home,[-1.322,height+.573,0],[1.322,height+.573,0],.082,tiles[0],10)
  for(const end of [-1,1]) {
    rod(home,[end*1.26,height+.573,0],[end*1.321,height+.573,0],.101,tiles[1],10)
  }
  if(tall) {
    const tip=height+.9
    rod(home,[.65,height,-.16],[.65,tip,-.16],.012,iron,6)
    rod(home,[.25,tip,-.16],[1.05,tip,-.16],.01,iron,6)
    for(let i=0;i<5;i++) rod(home,[.31+.17*i,tip,-.3],[.31+.17*i,tip,.01],.009,iron,5)
  }
}

function grove(root,rand) {
  // A canopy is a group of scalloped lobes with smaller leaf strokes on their lit edges.
  const palettes=[
    [0x22625b,0x388468,0x64aa6b,0xa0cd62,0xe5ea88],
    [0x174f58,0x23776d,0x4c9981,0x75bb8a,0xc3da71],
    [0x2d6652,0x599452,0x8db853,0xc6da6d,0xf6ed96],
    [0x185954,0x307259,0x468e5d,0x6cab68,0xaec959]
  ].map(row=>row.map(c=>new THREE.Color(c)))
  const leafPoints=[], leafColors=[]
  const sphere = new THREE.IcosahedronGeometry(1,0)
  const position=sphere.getAttribute('position')
  function vertex(x,y,z,color){
    leafPoints.push(x,y,z)
    leafColors.push(color.r,color.g,color.b)
  }
  function spray(x,y,z,r,palette,shade=0,aspect=.78){
    const yaw=rand()*tau
    const cos=Math.cos(yaw), sin=Math.sin(yaw)
    for(let i=0;i<position.count;i+=3){
      const t=position.getY(i)+position.getY(i+1)+position.getY(i+2)
      const color=palette[THREE.MathUtils.clamp(Math.floor(1.55+t*.74+rand()*.8+shade),0,4)]
      for(let j=i;j<i+3;j++){
        const dx=position.getX(j), dy=position.getY(j), dz=position.getZ(j)
        vertex(x+(dx*cos-dz*sin)*r,y+dy*r*aspect,z+(dx*sin+dz*cos)*r,color)
      }
    }
    const n=Math.ceil(32*r)
    for(let i=0;i<n;i++){
      const a=rand()*tau, b=rand()*1.75-.8
      const dy=Math.sin(b), dx=Math.cos(b)*Math.cos(a), dz=Math.cos(b)*Math.sin(a)
      const u=x+.866*r*dx, v=y+.866*r*dy*aspect, w=z+.866*r*dz
      const color=palette[THREE.MathUtils.clamp(Math.floor(2.1+dy*2+rand()*1.2+shade),0,4)]
      const size=.07*rand()+.046
      vertex(u-.51*size*dz,v,w+.51*size*dx,color)
      vertex(u+.51*size*dz,v,w-.51*size*dx,color)
      vertex(u+dx*size,v+size*.68,w+dz*size,color)
    }
  }
  function tree(x,y,z,h,r,index) {
    const palette=palettes[index]
    const bark=0x675643
    const top=y+h-.83*r
    shadow(root,x,y+.017,z,Math.min(r*1.12,x+12.98),Math.min(r,z+12.98),.35)
    rod(root,[x,y,z],[x-.053,top,z+.065],r*.108,bark,7,r*.037)
    for(let i=0;i<7;i++) {
      const phase=i*tau/7, dx=r*.59*Math.cos(phase), dz=r*.63*Math.sin(phase)
      const dy=rand()*.37*r
      rod(root,[x,y+h*.35,z],[x+dx,top-dy,z+dz],.038,bark,6,.016)
      spray(x+dx,top-dy,z+dz,(.51+rand()*.22)*r,palette,-.46)
    }
    for(let i=0;i<5;i++) {
      const a=tau*i/5, radius=r*(.48+rand()*.18)
      spray(x+Math.cos(a)*r*.41,top+.23*r,z+Math.sin(a)*r*.45,radius,palette)
    }
    spray(x+.06,top+.52*r,z,.557*r,palette,.41)
    for(let i=0;i<14;i++) {
      const a=tau*i/14, b=rand()*1.09
      const reach=r*(1-.55*b)
      spray(x+reach*Math.cos(a),top+(b-.24)*r,z+reach*Math.sin(a),r*(.14+.18*rand()),palette,b-.23)
    }
  }
  for (const spec of [
    [-11.85,5.19,-12.02,3.0,.75,1],[-10.3,5.19,-12.18,2.29,.59,2],
    [-12.21,3.58,-9.42,3.7,.60,3],[-11.21,3.58,-9.31,2.89,.62,0],
    [-12.08,3.58,-8.31,2.81,.669,2],[-12.09,3.58,-5.46,2.43,.66,1],
    [-10.35,3.58,-5.46,1.56,.524,2],[-9.2,3.46,-11.96,2.59,.83,0],
    [-7.55,3.46,-12.15,1.78,.62,1],[-8.87,3.46,-9.49,1.45,.59,3],
    [-6.58,1.12,-12.05,3.06,.70,2],[-6.71,1.12,-9.33,2.2,.603,0],
    [-6.78,1.12,-7.63,1.92,.465,3],[-7.86,2.32,-4.78,1.48,.495,2],
    [-9.19,2.32,-4.81,2.44,.719,0],[-11.23,2.32,-4.61,1.87,.641,3]
  ]) tree(...spec)
  function vines(x,z,dx,dz,y,count) {
    for(let i=0;i<count;i++) {
      const shift=(i+rand()*.6)/count, u=x+dx*shift, w=z+dz*shift
      const colors=palettes[Math.floor(rand()*4)]
      const r=.129+rand()*.15
      spray(u,y+.047,w,r,colors)
      const length=Math.floor(rand()**2*7)
      for(let j=1;j<=length;j++){
        spray(u+.08*Math.cos(j),y-.108*j,w+.047*Math.sin(j),r*(1.02-.106*j),colors,-.4,1.11)
      }
    }
  }
  vines(-7.088,-7.86,0,3.61,2.32,16)
  vines(-12.78,-4.23,5.4,0,2.32,24)
  vines(-9.63,-7.84,0,2.91,3.58,11)
  vines(-9.86,-12.68,0,2.67,5.19,15)
  vines(-12.69,-9.66,1.93,0,5.19,10)
  vines(-7.15,-12.78,0,3.53,3.46,13)
  vines(-9.54,-9.165,1.58,0,3.46,7)
  for(let i=0;i<26;i++) {
    const x=-6.98+.38*rand(), z=-7.82+3.68*rand()
    spray(x,1.27,z,.22+rand()*.115,palettes[i%4])
    if (i%2) ball(root,x,1.463,z,.122,.101,.139,i%3?0x97bde1:0xceb3ce,6)
  }
  const leaves=new THREE.BufferGeometry()
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(leafPoints,3))
  leaves.setAttribute('color',new THREE.Float32BufferAttribute(leafColors,3))
  leaves.computeVertexNormals()
  const canopy=new THREE.Mesh(leaves,mat(0xffffff,{vertexColors:true,side:THREE.DoubleSide}))
  canopy.castShadow=canopy.receiveShadow=true
  root.add(canopy)
  sphere.dispose()
}
