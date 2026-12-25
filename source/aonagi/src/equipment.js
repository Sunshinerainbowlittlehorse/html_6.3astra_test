import * as THREE from 'three'
import {ball,box,group,line,mat,paint,quad,random,ring,rod,roundBox,shadow} from './kit.js'

const rand=random(8534)
const dark=0x203845, steel=0x55717d, white=0xf5f5e8, gold=0xf6ae27, coral=0xf06133, teal=0x1c969a, rust=0xad5133
const pick=a=>a[Math.floor(a.length*rand())]
const enamel=mat(0xf9ffff,{roughness:.32,metalness:.12})
const label=(w,h,draw)=>mat(0xffffff,{map:paint(w,h,draw),side:THREE.DoubleSide,transparent:true,alphaTest:.4})

function cases(parent) {
  const silver=mat(0xc8d4da,{metalness:.19,roughness:.28})
  for(const i of [0,1]){
    const size=i?1.33:1.09,depth=i?.43:.37
    const g=group(parent,.62+i*.16,1.127,9.26+i*.55)
    g.rotation.y=i?-.21:-.165
    shadow(g,0,0,0,size*.81,depth*.99,.43)
    roundBox(g,0,.158,0,size,.292,depth,.084,silver)
    roundBox(g,0,.164,0,size+.017,.053,depth+.01,.026,0x647887)
    roundBox(g,0,.165,0,size+.022,.016,depth+.013,.007,dark)
    for(const side of [-1,1]){
      for(const z of [-1,1]){
        roundBox(g,size*.438*side,.159,z*depth*.38,.109,.269,.102,.036,0x718391)
        ball(g,size*.438*side,.149,z*depth*.50,.015,.015,.014,white)
      }
      box(g,side*size*.312,.169,depth*.5+.01,.096,.133,.034,dark,true)
      box(g,side*size*.312,.17,depth*.5+.03,.06,.091,.02,0xcfb778)
      box(g,side*size*.128,.16,depth*.5+.018,.056,.056,.039,dark)
      rod(g,[-.41*size,.294,side*.087],[.41*size,.294,side*.087],.019,white)
    }
    line(g,[[-size*.128,.16,depth*.56],[-size*.10,.16,depth*.76],[size*.10,.16,depth*.76],[size*.128,.16,depth*.56]],.023,dark,true)
    const tag=group(g,size*.24,.307,.016)
    tag.rotation.y=-.29
    box(tag,0,0,0,.174,.009,.124,i?teal:coral)
    ring(tag,0,.007,0,.04,.006,white,12).rotation.x=1.57
    box(tag,0,.012,0,.11,.006,.016,white)
  }
}

function umbrella(parent,fx){
  const g=group(parent,1.61,1.72,8.51)
  g.rotation.set(.17,-.73,-1.053,'YXZ')
  const vinyl=mat(0xa7e9f0,{roughness:.19,opacity:.36,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true})
  const water=new THREE.MeshBasicMaterial({color:0xf5ffff,transparent:true,opacity:.84})
  const point=(a,t)=>[.694*t*Math.cos(a),.308*(1-t*t),.694*t*Math.sin(a)]
  rod(g,[0,-.716,0],[0,.412,0],.015,steel)
  rod(g,[0,.307,0],[0,.414,0],.024,white)
  line(g,[[0,-.656,0],[0,-.775,0],[.04,-.824,0],[.131,-.808,0],[.156,-.736,0]],.028,0x36aeb5,true)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const rib=Array.from({length:8},(_,j)=>point(a,j/7))
    line(g,rib,.007,steel)
    rod(g,[0,-.265,0],point(a,.61),.007,silverGray)
    const edge=[]
    for(let j=0;j<=6;j++) {
      const c=a+j*Math.PI/24
      const u=1-.046*Math.sin(j*Math.PI/6)
      edge.push(point(c,u))
      if(j===6)continue
      const v=1-.046*Math.sin((j+1)*Math.PI/6)
      const d=c+Math.PI/24
      for(let k=0;k<5;k++){
        const pts=[point(c,u*k/5),point(c,u*(k+1)/5),point(d,v*(k+1)/5),point(d,v*k/5)]
        quad(g,pts,vinyl).renderOrder=5
      }
      for(let k=0;k<3;k++){
        const p=point(c+rand()*.127,Math.sqrt(rand())*.935)
        const size=.004+rand()*.009
        ball(g,p[0],p[1]+.006,p[2],size,size*.7,size,water,6).renderOrder=6
      }
    }
    line(g,edge,.011,white)
    const end=point(a,1)
    ball(g,...end,.022,.023,.022,teal,7)
    fx.drips.push(group(g,...end))
  }
  shadow(parent,1.56,1.128,8.5,.49,.85,.27)
}
const silverGray=0xc1d3cf

function lamp(parent,fx,x,z,height){
  const g=group(parent,x,1.12,z)
  shadow(g,0,.01,0,.53,.46,.4)
  roundBox(g,0,.077,0,.543,.15,.54,.033,steel,true)
  rod(g,[0,.15,0],[0,.84,0],.158,dark,10,.128)
  rod(g,[0,.84,0],[0,height,0],.098,steel,12,.068)
  for(const y of [.2,.7,.81,.974,1.48,height-.49,height-.14]){
    rod(g,[0,y,0],[0,y+.068,0],y<.83?.16:.112,y===.974||y===1.48?gold:dark,12)
  }
  box(g,0,1.24,.103,.21,.307,.122,0x94b4b6,true)
  box(g,0,1.29,.17,.138,.026,.014,coral)
  for(const side of [-1,1]){
    rod(g,[0,height-.14,0],[.26*side,height+.16,0],.032,dark)
    rod(g,[0,height-.35,0],[.29*side,height-.35,0],.033,steel)
    rod(g,[.256*side,height-.35,0],[.256*side,height-.22,0],.05,white)
  }
  const glow=new THREE.MeshBasicMaterial({color:0xfff6bf})
  rod(g,[0,height+.085,0],[0,height+.33,0],.214,glow,22,.27)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3, dx=.234*Math.cos(a),dz=.234*Math.sin(a)
    rod(g,[dx,height+.047,dz],[dx*1.26,height+.33,dz*1.26],.017,steel)
    fx.drips.push(group(g,dx*1.89,height+.29,dz*1.89))
  }
  for(const [y,r,thickness,color] of [[.062,.236,.037,dark],[.279,.382,.053,glow],[.314,.433,.036,dark]]){
    ring(g,0,height+y,0,r,thickness,color,32).rotation.x=Math.PI/2
  }
  rod(g,[0,height+.316,0],[0,height+.473,0],.439,0x326073,24,.17)
  ball(g,0,height+.48,0,.129,.076,.129,dark)
  return [x,height+.903,z]
}

function notice(parent,x,z){
  const g=group(parent,x,1.12,z)
  g.rotation.y=.29
  const board=label(840,410,(c,w,h)=>{
    c.fillStyle='#f7eed3'
    c.fillRect(0,0,w,h)
    c.fillStyle='#29617b'
    c.fillRect(14,14,w-28,189)
    c.fillStyle='#f9faf3'
    c.textAlign='center'
    c.font='900 130px "Yu Gothic",sans-serif'
    c.fillText('青 凪 漁 港',420,154)
    c.fillStyle='#b54224'
    c.font='900 110px "Microsoft Yahei",sans-serif'
    c.fillText('注意落水',483,345)
    c.fillStyle='#f2b425'
    c.beginPath();c.moveTo(55,368);c.lineTo(139,229);c.lineTo(223,368);c.closePath();c.fill()
    c.fillStyle='#25384a';c.fillText('!',139,352)
    for(let i=0;i<2200;i++){
      c.fillStyle=pick(['#9a512c55','#f8f1dd88','#70878555'])
      c.fillRect(rand()*w,rand()*h,rand()*9,rand()*5)
    }
  })
  for(const s of [-1,1]) {
    rod(g,[s*.657,0,0],[s*.657,1.91,0],.048,steel)
    box(g,s*.657,.061,0,.238,.115,.248,0x829499,true)
  }
  box(g,0,1.42,0,1.775,.906,.085,0x855e45,true)
  quad(g,[[-.86,.997,.045],[.86,.997,.045],[.86,1.84,.045],[-.86,1.84,.045]],board)
  for(const s of [-1,1])for(const t of [-1,1])ball(g,s*.81,1.42+t*.37,.056,.021,.021,.014,dark)
}

function boxes(parent,x,z,count,blue){
  const g=group(parent,x,1.12,z)
  shadow(g,0,.005,0,.67,.48,.4)
  for(let i=0;i<count;i++){
    const container=group(g,rand()*.076,.29*i,rand()*.074)
    container.rotation.y=(rand()-.5)*.295
    const color=blue?pick([0x1376af,0x208dc6,0x39a9c7]):enamel
    box(container,0,.048,0,.836,.09,.54,color)
    box(container,0,.092,0,.738,.009,.46,blue?0x265075:0x8faab3)
    for(const side of [-1,1]){
      box(container,.394*side,.17,0,.049,.24,.532,color,true)
      box(container,.416*side,.29,0,.053,.05,.596,color)
      box(container,.423*side,.202,0,.008,.052,.18,blue?dark:0x849ba6)
      box(container,0,.174,.247*side,.795,.239,.046,color,true)
      box(container,0,.287,.267*side,.857,.054,.062,color)
      if(blue)for(let j=0;j<9;j++){
        box(container,.087*j-.35,.163,.272*side,.044,.106,.007,0x254866)
      }
      else for(const dx of [-.31,-.22,.22,.31])box(container,dx,.156,side*.268,.029,.18,.024,silverGray)
    }
    if(i===count-1 && !blue){
      for(let j=0;j<5;j++){
        const f=group(container,(rand()-.5)*.31,.153+.017*j,j*.082-.145)
        f.rotation.y=(rand()-.5)*.4
        ball(f,0,0,0,.174,.042,.05,0xbddadc)
        ball(f,.122,.032,0,.011,.011,.011,dark)
        rod(f,[-.14,0,0],[-.223,0,0],.007,0x418799,4,.044)
      }
    }
  }
}

function hangingNet(parent,fx) {
  const g=group(parent,-10.77,1.12,10.46)
  g.rotation.y=.32
  for(const s of [-1,1]){
    rod(g,[s*1.69,.05,0],[s*1.69,2.61,0],.037,steel)
    for(const d of [-1,1])rod(g,[s*1.69,.049,d*.56],[s*1.69,1.19,0],.034,steel)
    box(g,s*1.69,.058,0,.15,.112,1.235,0x849799,true)
  }
  rod(g,[-1.819,2.48,0],[1.819,2.48,0],.043,dark)
  const cloth=new THREE.PlaneGeometry(3.23,1.86,32,14)
  const twine=paint(512,256,(c,w,h)=>{
    c.fillStyle='#00899432';c.fillRect(0,0,w,h)
    c.strokeStyle='#266a6f';c.lineWidth=2.2
    for(let i=-h;i<w+h;i+=15){
      c.beginPath();c.moveTo(i,0);c.lineTo(i+h*.72,h);c.moveTo(i,0);c.lineTo(i-h*.72,h);c.stroke()
    }
  })
  const mesh=new THREE.Mesh(cloth,mat(0xffffff,{map:twine,side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
  mesh.userData.moving=true
  g.add(mesh)
  const pos=cloth.attributes.position
  fx.update.push(t=>{
    for(let i=0;i<pos.count;i++){
      const u=(i%33)/32, v=Math.floor(i/33)/14
      pos.setXYZ(i,(u-.5)*3.23,2.46-v*1.82-.23*Math.sin(Math.PI*u)+.091*v*Math.sin(t+u*15),v*(.22+.14*Math.cos(u*36+t)+.09*Math.sin(t*2+v*5)))
    }
    pos.needsUpdate=true
  })
  const string=[]
  for(let i=0;i<=18;i++){
    const u=i/18
    const p=[(u-.5)*3.37,2.53-.26*Math.sin(Math.PI*u),.044]
    string.push(p)
    ball(g,...p,.069,.094,.069,[coral,white,gold,coral][i%4])
    if(i%3===0)rod(g,[p[0],p[1],0],[p[0],2.5,0],.015,0x876748)
  }
  line(g,string,.018,0x805843)
}

function crane(parent) {
  const g=group(parent,8.81,1.12,9.117)
  g.rotation.y=1.28
  const paintRust=mat(0xfbb75a,{map:paint(128,128,(c,w,h)=>{
    c.fillStyle='#eacb9a';c.fillRect(0,0,w,h)
    for(let i=0;i<240;i++){
      c.fillStyle=pick(['#88422d','#985336','#fbead2','#ba683a'])
      c.fillRect(w*rand(),h*rand(),rand()*9,rand()*8)
    }
  })})
  shadow(g,0,.01,0,1,.74,.34)
  roundBox(g,0,.108,0,1.3,.213,.9,.038,0x95a19b,true)
  rod(g,[.26,.212,0],[.26,1.58,0],.181,paintRust,12,.135)
  for(const h of [.22,.59,1.23,1.51])rod(g,[.26,h,0],[.26,h+.1,0],.213,h===.59?rust:steel,16)
  for(const s of [-1,1]){
    box(g,-.248,.638,.259*s,.494,.849,.085,paintRust,true)
    rod(g,[-.25,.942,.21*s],[-.25,.942,.333*s],.321,rust,24)
    ring(g,-.25,.942,.342*s,.212,.036,gold)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      rod(g,[-.25,.942,.35*s],[-.25+.21*Math.sin(a),.942+.21*Math.cos(a),.35*s],.025,steel)
    }
    const arm=box(g,1.244,2.304,s*.101,2.643,.151,.106,paintRust,true)
    arm.rotation.z=.705
    rod(g,[.26,.78,0],[1.54,2.46,s*.122],.062,steel)
  }
  for(let j=0;j<9;j++)ring(g,-.25,.942,j*.05-.2,.211,.027,j%2?0x69737a:0x4c676e)
  rod(g,[-.25,.94,.31],[-.25,.94,.505],.054,dark)
  rod(g,[-.25,.94,.477],[-.515,.65,.477],.038,rust)
  rod(g,[-.515,.65,.477],[-.515,.65,.72],.056,dark)
  line(g,[[-.28,1.15,0],[.29,2.18,0],[2.23,3.31,0],[2.383,3.147,0],[2.383,1.745,0]],.023,dark)
  rod(g,[.27,1.56,0],[.29,2.19,0],.05,paintRust)
  box(g,2.382,1.749,0,.18,.27,.163,gold,true)
  line(g,[[2.38,1.657,0],[2.38,1.548,0],[2.288,1.402,0],[2.444,1.335,0],[2.504,1.461,0]],.037,dark,true)
}

function windsock(parent,fx){
  const g=group(parent,-6.478,1.12,-7.73)
  rod(g,[0,0,0],[.22,5.75,.08],.059,steel,12,.034)
  ball(g,.22,5.75,.08,.079,.079,.079,gold)
  const wind=group(g,.22,5.59,.08)
  wind.userData.moving=true
  for(const s of [-1,1])rod(wind,[0,0,0],[.327,s*.221,0],.012,dark)
  ring(wind,.327,0,0,.234,.019,dark).rotation.y=1.57
  const pieces=[]
  let pivot=group(wind,.327,0,0)
  for(let i=0;i<7;i++){
    pivot.userData.moving=true
    const geo=new THREE.CylinderGeometry(.229-(i+1)*.019,.229-i*.019,.29,16,1,true)
    const sleeve=new THREE.Mesh(geo,mat(i%2?white:coral,{side:THREE.DoubleSide}))
    sleeve.rotation.z=-Math.PI/2
    sleeve.position.x=.14
    pivot.add(sleeve)
    pieces.push(pivot)
    pivot=group(pivot,.271,0,0)
  }
  fx.update.push(t=>{
    wind.rotation.y=.28+.21*Math.sin(.91*t)
    wind.rotation.z=-.18+.096*Math.sin(t)
    pieces.forEach((p,i)=>p.rotation.z=.084*Math.sin(i*.91-t*3.27)-.019)
  })
}

function buoy(parent,fx,x,z,id,color){
  const g=group(parent,x,0,z)
  g.userData.moving=true
  const number=label(256,128,(ctx,w,h)=>{
    ctx.fillStyle='#ebeed4';ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#45606a';ctx.font='900 100px Arial';ctx.textAlign='center';ctx.fillText(id,128,102)
    for(let i=0;i<620;i++){
      ctx.fillStyle='#f4e2b68c';ctx.fillRect(rand()*w,rand()*h,rand()*5,rand()*7)
    }
  })
  ball(g,0,0,0,.324,.32,.324,color,18)
  ring(g,0,.047,0,.311,.026,0xeac783,24).rotation.x=Math.PI/2
  rod(g,[0,.281,0],[0,.388,0],.081,dark)
  ring(g,0,.406,0,.069,.018,steel)
  const tag=group(g)
  tag.rotation.y=.87
  quad(tag,[[-.146,.048,.32],[.146,.048,.32],[.146,.212,.27],[-.146,.212,.27]],number)
  fx.update.push(t=>{
    g.position.y=.029+.043*Math.sin(1.62*t+x)
    g.rotation.set(.089*Math.sin(t+z),.34*Math.sin(.56*t+x),.071*Math.cos(2*t))
  })
}

export function equipment(root,fx){
  cases(root)
  umbrella(root,fx)
  crane(root)
  notice(root,-4.321,11.752)
  hangingNet(root,fx)
  windsock(root,fx)
  const lights=[lamp(root,fx,-6.44,-4.23,5.18),lamp(root,fx,-6.12,8.33,5.57),lamp(root,fx,9.52,12.27,4.94)]
  for(let i=1;i<lights.length;i++){
    for(const d of [-1,1]){
      const a=new THREE.Vector3(...lights[i-1]),b=new THREE.Vector3(...lights[i])
      a.x+=d*.26;b.x+=d*.26
      const center=a.clone().lerp(b,.5)
      center.y-=.88+d*.134
      line(root,[a,center,b],.013,dark,true)
    }
  }
  for(const [x,z,n,blue] of [[-8.53,9.434,3,true],[-7.626,9.78,2,false],[-8.03,10.43,1,true],[-7.083,10.73,2,true],[-3.83,10.8,2,true],[-2.87,10.87,1,false],[6.73,11.646,2,false],[7.365,10.782,3,true],[7.725,11.6,1,true]])boxes(root,x,z,n,blue)
  for(const [x,z,n] of [[-5.94,11.5,6],[8.88,10.93,5],[-2.32,9.67,3]]){
    shadow(root,x,1.128,z,.61,.59,.37)
    for(let i=0;i<n;i++){
      const r=ring(root,x+rand()*.07,1.151+.051*i,z,.33+rand()*.041,.039,i%2?0xca6f37:0xe58d48,27)
      r.rotation.x=Math.PI/2
    }
  }
  buoy(root,fx,6.11,-3.77,'07',coral)
  buoy(root,fx,10.046,-6.156,'18',gold)
  buoy(root,fx,2.43,-5.46,'12',coral)
}
