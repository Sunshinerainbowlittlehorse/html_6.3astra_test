import * as THREE from 'three'
import { group, box, roundBox, rod, ball, ring, line, paint, mat, shadow, quad, random } from './kit.js'

// The street-facing elevation is local +Z. Its left wall faces the end of the quay.
const rand = random(1962)
const steel = 0x386370, pale = 0xe7ebda, wood = 0xb97544, dark = 0x345160
const mint = 0x69b3ad, rust = 0xad5233, gold = 0xf6b333, white = 0xfaf8ec
const glass = new THREE.MeshBasicMaterial({
  color: 0xa3ecff, transparent: true, opacity: .115, depthWrite: false, side: THREE.DoubleSide
})
const glint = new THREE.MeshBasicMaterial({
  color: 0xedffff, transparent: true, opacity: .24, depthWrite: false, side: THREE.DoubleSide
})
const lamp = new THREE.MeshBasicMaterial({ color: 0xfffbd9 })
const font = '"Yu Gothic","Meiryo","Microsoft YaHei",sans-serif'

function print(ctx, text, x, y, size, color, weight = 800) {
  ctx.fillStyle = color
  ctx.font = weight + ' ' + size + 'px ' + font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x, y)
}

function weathering(ctx, w, h, n) {
  for (let i=0; i<n; i++) {
    ctx.fillStyle = rand() < .5 ? '#fffbe869' : '#53342138'
    ctx.fillRect(rand()*w, rand()*h, rand()*5, rand()*2)
  }
}

function decal(parent, x, y, z, w, h, draw, bright = false) {
  const width = w/h > 2 ? 1024 : 512
  const map = paint(width, Math.round(width*h/w), draw)
  const surface = bright ? new THREE.MeshBasicMaterial({map}) : mat(0xffffff, {map})
  const mesh = quad(parent, [
    [x-w/2,y-h/2,z], [x+w/2,y-h/2,z], [x+w/2,y+h/2,z], [x-w/2,y+h/2,z]
  ],surface)
  mesh.castShadow = false
  return mesh
}

function fish(ctx, x, y, scale, color) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(-86,0)
  ctx.quadraticCurveTo(-29,-64,46,-8)
  ctx.lineTo(80,-34)
  ctx.lineTo(72,0)
  ctx.lineTo(80,34)
  ctx.lineTo(46,8)
  ctx.quadraticCurveTo(-29,64,-86,0)
  ctx.fill()
  ctx.fillStyle='#fffae6'
  ctx.beginPath()
  ctx.arc(-54,-6,7,0,Math.PI*2)
  ctx.fill()
  ctx.strokeStyle='#fffae6'
  ctx.lineWidth=5
  ctx.beginPath()
  ctx.arc(-65,-4,36,-.6,.8)
  ctx.stroke()
  ctx.restore()
}

function glazing(parent, width, height, count, color, transom = false) {
  const half=width/2
  const y=height/2
  quad(parent,[[-half,0,0],[half,0,0],[half,height,0],[-half,height,0]],glass)
  for (let i=0; i<=count; i++) {
    const x=-half+i*width/count
    box(parent,x,y,0,.054,height,.085,color,true)
    if (i===count || (i%2 && count>2)) continue
    const u=x+width/count*.18, v=u+width/count*.31
    quad(parent,[[u,height*.47,.006],[u+.07,height*.47,.006],
      [v+.07,height*.93,.006],[v,height*.93,.006]],glint)
  }
  for (const h of [0,height]) box(parent,0,h,0,width+.05,.065,.105,color,true)
  if (transom) box(parent,0,height-.43,0,width,.043,.074,color)
}

function roofing(color, aged = false) {
  const map = paint(768,768,(ctx,w,h)=>{
    ctx.fillStyle=color
    ctx.fillRect(0,0,w,h)
    for(let i=0; i<28; i++) {
      const x=i*w/28
      ctx.fillStyle=rand()<.5 ? '#1845520e' : '#ddfff910'
      ctx.fillRect(x,0,w/28,h)
      ctx.fillStyle='#fafdea30'
      ctx.fillRect(x,0,2,h)
      ctx.fillStyle='#163f5c27'
      ctx.fillRect(x+2,0,3,h)
    }
    for (let i=0; i<260; i++) {
      const x=w*rand()
      const y=h*(1-Math.pow(rand(),6)*.12)
      ctx.fillStyle=aged?'#902e1680':'#ac533763'
      ctx.fillRect(x,y,rand()*16,2+rand()*7)
      if(i%3===0) ctx.fillRect(x,y,2+rand()*4,-(rand()**4)*h*.35)
    }
    weathering(ctx,w,h,3000)
  })
  return mat(0xffffff,{map,roughness:.53})
}

function roofPanel(parent, width, depth, skin, rib, fascia, count) {
  box(parent,0,-.058,0,width,.116,depth,fascia,true)
  quad(parent,[[-width/2,.002,depth/2],[width/2,.002,depth/2],
    [width/2,.002,-depth/2],[-width/2,.002,-depth/2]],skin)
  for (let i=0; i<=count; i++) {
    const x=width*(i/count-.5)
    box(parent,x,.02,0,.038,.045,depth+.03,rib)
    for(const edge of [-1,1]) {
      rod(parent,[x,.04,edge*(depth*.5-.16)],[x,.056,edge*(depth*.5-.16)],.022,steel,6)
    }
  }
  box(parent,0,-.06,depth/2,width+.09,.17,.08,rib,true)
}

function warehouseFrame(hall) {
  box(hall,0,.055,0,5.9,.11,4.59,0x9caeb1,true)
  box(hall,0,1.77,-2.09,5.69,3.4,.14,pale,true)
  for(const side of [-1,1]) {
    const wall=group(hall,side*2.8,0,0)
    wall.rotation.y=side*Math.PI/2
    box(wall,0,1.15,0,4.28,2.27,.135,pale,true)
    box(wall,0,3.285,0,4.28,.36,.135,pale,true)
    for (const s of [-1,1]) box(wall,s*1.935,2.7,0,.41,.86,.135,pale)
    glazing(group(wall,0,2.28,0),3.47,.84,5,steel)
    for(let i=0;i<28;i++) box(wall,-2+i*.147,1.18,.074,.025,2.13,.025,0xb1c7bd)
    box(wall,0,.42,.093,4.28,.75,.087,mint,true)
    box(wall,0,.82,.105,4.28,.049,.11,steel)
    box(wall,0,2.27,.081,3.7,.061,.21,steel,true)
    for(const end of [-1,1]) box(wall,end*2.08,1.73,0,.13,3.46,.24,steel,true)
    box(hall,side*2.43,1.73,2.08,.76,3.46,.16,pale,true)
    box(hall,side*2.43,.44,2.18,.77,.83,.083,mint,true)
    box(hall,side*2.06,1.61,2.16,.12,3.22,.16,steel,true)
    box(hall,side*2.06,.43,2.253,.085,.8,.043,gold)
    box(hall,side*2.06,1.62,2.247,.021,3.2,.03,0xc3d2ca)
    const gutter=side*3.016
    rod(hall,[gutter,3.245,-2.44],[gutter,3.245,2.56],.079,steel,12)
    line(hall,[[gutter,3.25,-1.86],[gutter,2.99,-1.86],[side*2.97,2.88,-1.86],
      [side*2.97,.21,-1.86],[gutter,.13,-1.86]],.052,0x6d8991)
    for(const h of [.36,1.58,2.76]) rod(hall,[side*2.97,h,-1.86],[side*2.97,h+.067,-1.86],.066,rust)
  }
  box(hall,0,3.36,2.08,5.68,.21,.16,pale,true)
  glazing(group(hall,0,2.74,2.1),4.08,.55,6,steel)
  // Raised corrugated shutter and housing leave a clear view down the centre.
  box(hall,0,2.435,2.105,4.03,.51,.08,0xaebfc3,true)
  for(let i=0;i<7;i++) box(hall,0,2.191+i*.077,2.159,4.03,.03,.03,0xdce4d9)
  box(hall,0,2.163,2.12,4.05,.05,.15,dark,true)
  roundBox(hall,0,2.695,2.2,4.36,.206,.34,.03,steel,true)
  for(const z of [-2.11,2.11]) {
    const profile=new THREE.Shape()
    profile.moveTo(-2.87,3.43)
    profile.lineTo(2.87,3.43)
    profile.lineTo(0,4.58)
    profile.closePath()
    const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:.115,bevelEnabled:false}),mat(pale))
    gable.position.z=z-.057
    gable.castShadow=gable.receiveShadow=true
    hall.add(gable)
    box(hall,0,3.435,z,5.77,.134,.24,steel,true)
    box(hall,0,3.96,z,.102,1.03,.187,steel)
  }
  const skin=roofing('#4189a0')
  for(const side of [-1,1]) {
    const slope=group(hall,side*1.515,4.062,.065)
    slope.rotation.set(Math.atan(.4),side*Math.PI/2,0,'YXZ')
    roofPanel(slope,5.04,3.263,skin,0x5c9eb2,0xd7ded3,16)
    for(const s of [-1,1]) box(slope,s*2.52,-.062,0,.095,.202,3.297,steel,true)
  }
  rod(hall,[0,4.69,-2.51],[0,4.69,2.65],.12,0x327085,8)
  for(const z of [-2.4,-1.18,.04,1.26,2.48]) {
    rod(hall,[0,4.69,z],[0,4.69,z+.06],.133,0x88b9bc,8)
  }
  // Mushroom ventilator and flashing on the near roof slope.
  box(hall,-1.25,4.22,-.99,.83,.058,.9,0x366d80,true).rotation.z=.38
  rod(hall,[-1.25,4.1,-.99],[-1.25,4.68,-.99],.278,0xbed1ca,16)
  for(let i=0;i<4;i++) rod(hall,[-1.25,4.43+i*.067,-.99],[-1.25,4.46+i*.067,-.99],.304,steel,16)
  rod(hall,[-1.25,4.69,-.99],[-1.25,4.924,-.99],.421,0xc9dcd7,16,.088)
  box(hall,0,3.66,2.275,3.62,.707,.16,steel,true)
  decal(hall,0,3.66,2.357,3.544,.644,(ctx,w,h)=>{
    ctx.fillStyle='#fff7df'
    ctx.fillRect(0,0,w,h)
    ctx.lineWidth=7
    ctx.strokeStyle='#226073'
    ctx.strokeRect(9,9,w-18,h-18)
    fish(ctx,140,87,1.19,'#1d6b7d')
    print(ctx,'青 凪 漁 協',619,81,122,'#174e64',900)
    print(ctx,'A O N A G I    •    F I S H E R I E S',620,153,25,'#b14928')
    weathering(ctx,w,h,980)
  })
}

export function buildings(root,fx) {
  const hall = group(root,-10.04,1.12,-.34)
  hall.rotation.y=Math.PI/2
  shadow(hall,0,.006,0,4.18,3.12,.38)
  warehouseFrame(hall)
  warehouseInterior(hall)
  waterLight(hall,fx)
  dockTools(hall)
  const station=group(root,-9.79,1.12,5.088)
  station.rotation.y=Math.PI/2
  shadow(station,0,.008,0,2.88,2.57,.4)
  stationFrame(station)
  stationInterior(station)
  vending(group(root,-10.43,1.12,7.436))
}

function stationFrame(room) {
  box(room,0,.074,0,3.88,.148,3.82,0xc6cecb,true)
  box(room,0,.137,0,3.76,.043,3.72,0xe1c395)
  box(room,0,1.408,-1.764,3.68,2.54,.13,pale,true)
  for (const side of [-1,1]) {
    const wall=group(room,side*1.786,0,0)
    wall.rotation.y=side*Math.PI/2
    box(wall,-.03*side,.42,0,3.59,.63,.115,pale,true)
    glazing(group(wall,0,.7,0),3.48,1.72,4,steel,true)
    box(wall,0,.69,0,3.65,.1,.22,wood,true)
    for(let j=0;j<4;j++) box(wall,0,.238+j*.113,.074,3.48,.102,.044,mint)
    for(const end of [-1,1]) box(wall,end*1.762,1.394,0,.143,2.56,.139,0x855635,true)
    box(wall,0,2.551,0,3.68,.278,.166,pale,true)
    box(wall,0,2.337,.078,3.55,.086,.11,wood,true)
  }
  glazing(group(room,0,.22,1.78),3.49,2.18,4,steel,true)
  box(room,0,.181,1.786,3.58,.071,.15,wood)
  for(const side of [-1,1]) {
    box(room,side*.444,.3,1.821,.842,.109,.05,steel)
    box(room,side*.438,1.047,1.81,.865,.045,.078,steel)
    rod(room,[side*.093,1.095,1.852],[side*.093,1.421,1.852],.018,0xe4dcc0)
    for(const y of [1.098,1.42]) rod(room,[side*.093,y,1.827],[side*.093,y,1.856],.016,dark)
    box(room,side*1.31,.277,1.78,.85,.141,.073,wood,true)
    rod(room,[side*1.62,2.36,1.8],[side*1.62,2.692,2.26],.036,steel)
    box(room,side*1.618,2.642,2.063,.066,.124,.55,steel)
  }
  box(room,0,2.56,1.775,3.62,.282,.157,pale,true)
  box(room,0,2.602,1.884,2.49,.448,.12,0x855635,true)
  decal(room,0,2.604,1.946,2.398,.369,(ctx,w,h)=>{
    ctx.fillStyle='#fff6d2'
    ctx.fillRect(0,0,w,h)
    print(ctx,'青凪港　待合所',w/2,h*.54,112,'#31586a')
    weathering(ctx,w,h,1250)
  })
  // Sloping zinc roof with a narrow copper apron.
  const roof=group(room,0,3.064,.188)
  roof.rotation.x=.09
  roofPanel(roof,4.16,4.46,roofing('#8cbdbc'),0xb4d8cd,steel,14)
  box(roof,0,-.112,2.26,4.25,.14,.08,rust,true)
  box(roof,0,-.065,-2.204,4.23,.18,.065,steel,true)
  for(const side of [-1,1]) {
    box(roof,side*2.07,-.075,0,.105,.166,4.53,steel,true)
    box(roof,side*1.78,-.31,-.466,.114,.477,3.616,pale)
  }
  box(room,0,2.912,-1.756,3.644,.509,.147,pale)
  box(room,0,2.707,0,3.68,.084,3.68,0xfdf2cd)
  const light=group(room,0,2.65,0)
  box(light,0,0,0,1.27,.087,.27,0x909c90,true)
  box(light,0,-.058,0,1.19,.057,.209,lamp)
}

function vending(dispenser) {
  const red=0xe44831
  shadow(dispenser,0,.009,.42,1,.71,.42)
  box(dispenser,0,.055,.431,1.077,.11,.747,dark,true)
  roundBox(dispenser,0,1.017,.462,1.16,1.889,.832,.049,red,true)
  box(dispenser,0,1.36,.885,1.027,1.015,.04,steel,true)
  box(dispenser,0,1.36,.91,.971,.954,.011,lamp)
  box(dispenser,0,.396,.898,.821,.223,.042,pale,true)
  box(dispenser,0,.396,.925,.735,.143,.011,0x223744)
  box(dispenser,-.124,.658,.902,.569,.071,.037,0x94372d)
  box(dispenser,.354,.681,.908,.305,.218,.057,steel,true)
  box(dispenser,.346,.702,.944,.205,.037,.014,dark)
  box(dispenser,.308,.76,.946,.12,.022,.015,gold)
  for(let j=0;j<5;j++) box(dispenser,.017,.155+j*.023,.881,.764,.012,.018,0x9f4336)
  for(let j=0;j<3;j++) {
    const y=.928+j*.31
    box(dispenser,0,y,.954,.994,.059,.095,steel,true)
    for(let i=0;i<7;i++) {
      const x=(i-3)*.132
      const c=[0x52ae86,0x429cc5,red,gold,0xf09065,0x87cbeb,0x9f5b42][(j*4+i)%7]
      rod(dispenser,[x,y+.041,.962],[x,y+.207,.962],.041,c,9)
      rod(dispenser,[x,y+.13,.963],[x,y+.166,.963],.042,white,9)
      rod(dispenser,[x,y+.207,.962],[x,y+.234,.962],.029,j===1?c:steel,8)
      box(dispenser,x,y,1.005,.067,.026,.014,j===0?gold:lamp)
    }
  }
  const side=group(dispenser,.588,1.022,.47)
  side.rotation.y=Math.PI/2
  decal(side,0,0,0,.7,1.38,(ctx,w,h)=>{
    ctx.fillStyle='#d63722'
    ctx.fillRect(0,0,w,h)
    print(ctx,'な',w*.5,h*.225,247,'#fff6d4')
    print(ctx,'ぎ',w*.5,h*.486,247,'#fff6d4')
    print(ctx,'ソ ー ダ',w*.5,h*.718,103,'#fff6d4')
    fish(ctx,256,h*.864,1.6,'#75cad6')
    weathering(ctx,w,h,1700)
  })
  const awning=group(dispenser,0,2.218,.518)
  awning.rotation.x=.164
  roofPanel(awning,1.598,1.146,roofing('#cb7452',true),rust,0x89634c,7)
  for (const s of [-1,1]) {
    rod(dispenser,[s*.697,0,.081],[s*.697,2.204,.081],.038,rust)
    rod(dispenser,[s*.697,1.481,.091],[s*.697,2.052,.858],.025,steel)
  }
}

function stationInterior(room) {
  for(let i=0;i<12;i++) box(room,-1.61+i*.298,.16,0,.008,.003,3.47,0xaa875d)
  const bench=group(room,-.191,.158,-1.234)
  shadow(bench,0,.007,0,1.595,.61,.4)
  for(const x of [-.963,.963]) {
    line(bench,[[x,.022,.271],[x,.41,.25],[x,.41,-.245],[x,.024,-.283]],.034,steel)
    rod(bench,[x,.37,-.255],[x,.919,-.35],.033,steel)
  }
  for(let j=0;j<4;j++) {
    box(bench,0,.465,.211-.146*j,2.342,.061,.137,wood,true)
    box(bench,0,.555+j*.12,-.234-.022*j,2.342,.104,.041,0xcb9055,true).rotation.x=-.175
  }
  box(room,-.222,1.816,-1.659,1.857,1.104,.071,wood,true)
  decal(room,-.222,1.816,-1.617,1.777,1.029,(ctx,w,h)=>{
    ctx.fillStyle='#fbefcb'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#367a80'
    ctx.fillRect(0,0,w,57)
    print(ctx,'連 絡 船　時 刻 表',256,30,36,'#fffbe6')
    const trips=['灯島 行','07:35','10:00','14:15','17:20']
    const tripsBack=['青凪 行','08:10','10:40','15:05','18:00']
    for(let j=0;j<trips.length;j++){
      const y=85+j*46
      ctx.fillStyle='#a2926b'
      ctx.fillRect(21,y+21,w-42,1)
      const color=j===0?'#b55635':'#355c62'
      print(ctx,trips[j],131,y,32,color)
      print(ctx,tripsBack[j],381,y,32,color)
    }
    weathering(ctx,w,h,850)
  })
  const clock=group(room,1.248,2.108,-1.61)
  clock.rotation.z=-.119
  rod(clock,[0,0,-.075],[0,0,.035],.299,dark,32)
  rod(clock,[0,0,.036],[0,0,.047],.271,white,32)
  ring(clock,0,0,.048,.279,.014,wood,32)
  for(let i=0;i<12;i++) {
    const angle=Math.PI*i/6
    box(clock,Math.sin(angle)*.221,Math.cos(angle)*.221,.055,.014,i%3?.029:.06,.008,dark).rotation.z=-angle
  }
  rod(clock,[0,0,.062],[.146,-.082,.062],.015,dark,7)
  rod(clock,[0,0,.064],[.18,.112,.064],.01,rust,7)
  ball(clock,0,0,.078,.023,.023,.012,dark)
  const cabinet=group(room,1.184,.16,-.553)
  box(cabinet,0,.355,0,.771,.71,.574,wood,true)
  box(cabinet,0,.732,0,.812,.046,.637,0xe2ac6a,true)
  for(const x of [-.174,.174]) {
    box(cabinet,x,.36,.293,.326,.599,.033,0xd49e67,true)
    ball(cabinet,x*.34,.474,.327,.025,.024,.034,steel)
  }
  const radio=group(cabinet,-.085,.92,.023)
  radio.rotation.y=-.264
  roundBox(radio,0,0,0,.499,.314,.201,.039,0x883b23,true)
  box(radio,0,.081,.101,.424,.067,.01,0xffdf9e,true)
  for (let i=0;i<22;i++) box(radio,-.192+i*.018,.087,.109,.005,i%5?.018:.037,.004,steel)
  for (let i=0;i<7;i++) box(radio,-.05,-.111+i*.021,.107,.32,.012,.018,pale)
  for (const y of [-.084,-.003]) rod(radio,[.157,y,.097],[.157,y,.134],.037,steel,12)
  rod(radio,[.16,.142,0],[.398,.62,0],.008,steel)
  const kettle=group(room,1.348,.157,-1.354)
  box(kettle,0,.48,0,.549,.96,.517,mint,true)
  rod(kettle,[0,.961,0],[0,1.296,0],.163,white,16,.136)
  rod(kettle,[0,1.284,0],[0,1.353,0],.147,steel,16,.124)
  rod(kettle,[-.116,1.171,0],[-.204,1.267,0],.056,white,8,.042)
  ring(kettle,.156,1.171,0,.091,.021,dark).scale.y=1.41
  const vine=group(room,-1.393,.16,-.654)
  rod(vine,[0,0,0],[0,.399,0],.151,0xbd633d,14,.229)
  rod(vine,[0,.356,0],[0,.424,0],.248,0xd87e51,14)
  rod(vine,[0,.422,0],[0,.43,0],.216,0x694533,14)
  for (let i=0;i<22;i++) {
    const a=i*2.368
    const r=.313*rand()
    const x=Math.sin(a)*r, z=Math.cos(a)*r, y=.62+rand()*.427-r*.71
    rod(vine,[0,.417,0],[x,y,z],.009,0x548050,5)
    const leaf=ball(vine,x,y,z,.075,.137,.029,[0x83ac47,0x548653,0xb3cb54,0x428961][i%4],7)
    leaf.rotation.set(.37+1.8*rand(),a,.058,'YXZ')
  }
}

function crateStack(room,x,z,count) {
  const stack=group(room,x,.11,z)
  shadow(stack,0,.004,0,.742,.48,.39)
  for(let i=0;i<count;i++) {
    const crate=group(stack,0,.279*i,0)
    crate.rotation.y=(rand()-.5)*.138
    const blue=i===1 || i===4
    const c=blue?0x398cc2:white
    box(crate,0,.145,0,.811,.253,.577,c,true)
    box(crate,0,.256,0,.839,.047,.599,blue?0x4dafe2:pale,true)
    box(crate,0,.283,0,.736,.009,.504,blue?0x1e6397:0xb8cacc)
    box(crate,0,.164,.293,.197,.043,.014,dark)
    box(crate,-.264,.129,.295,.07,.083,.011,i%2?gold:rust)
    for(let k=0;k<4;k++) box(crate,-.311+k*.202,.082,.298,.079,.012,.01,steel)
  }
}

function warehouseInterior(hall) {
  box(hall,0,.464,-1.991,5.474,.796,.089,mint)
  box(hall,0,.88,-1.954,5.495,.074,.098,steel)
  box(hall,0,1.827,-1.944,2.447,1.37,.105,wood,true)
  decal(hall,0,1.827,-1.889,2.369,1.286,(ctx,w,h)=>{
    ctx.fillStyle='#204b40'
    ctx.fillRect(0,0,w,h)
    print(ctx,'本日の競り値　円/kg',256,39,36,'#ffe68f')
    const types=['真 鯛','ア ジ','鰆','スルメイカ']
    const prices=['1,850','780','1,260','960']
    for(let j=0;j<4;j++) {
      const y=86+j*54
      ctx.fillStyle='#96b197'
      ctx.fillRect(23,y-26,w-46,1)
      print(ctx,types[j],134,y,32,'#f8f1db')
      print(ctx,prices[j],364,y,38,'#fbf2d9')
    }
    weathering(ctx,w,h,2000)
  },true)
  box(hall,-.37,1.159,-1.849,.223,.023,.042,pale)
  box(hall,.552,1.169,-1.847,.2,.078,.081,gold)
  const icebox=group(hall,-1.614,.11,-1.28)
  shadow(icebox,0,.007,0,1.177,.686,.4)
  roundBox(icebox,0,.487,0,1.9,.904,.872,.05,white,true)
  box(icebox,0,.924,0,1.93,.064,.894,steel,true)
  for(const s of [-1,1]) {
    roundBox(icebox,s*.48,.983,0,.941,.082,.894,.026,pale,true)
    box(icebox,s*.48,.94,.468,.301,.061,.058,dark)
  }
  for(let j=0;j<7;j++) box(icebox,-.634,.14+j*.028,.44,.395,.014,.008,steel)
  box(icebox,.593,.262,.44,.143,.104,.016,steel)
  box(icebox,.602,.274,.452,.083,.041,.013,gold)
  box(icebox,.044,.665,.44,1.819,.064,.021,mint)
  const scale=group(hall,.745,.11,.824)
  scale.rotation.y=-.31
  shadow(scale,0,.007,0,.638,.627,.4)
  roundBox(scale,0,.068,0,.746,.136,.684,.04,dark,true)
  box(scale,0,.17,.057,.672,.083,.654,0xd3d4c6,true)
  box(scale,0,.565,-.28,.096,.912,.092,steel,true)
  rod(scale,[0,1.098,-.349],[0,1.098,-.119],.288,0x368e87,24)
  rod(scale,[0,1.098,-.12],[0,1.098,-.096],.239,white,24)
  for(let i=0;i<28;i++) {
    const a=i*Math.PI/14
    box(scale,.2*Math.sin(a),1.098+.2*Math.cos(a),-.089,.009,i%4?.026:.052,.011,dark).rotation.z=-a
  }
  rod(scale,[0,1.098,-.075],[-.059,1.267,-.075],.011,0xe64e36,6)
  ball(scale,0,1.098,-.066,.025,.025,.025,dark)
  box(hall,1.929,2.244,-1.934,1.27,.089,.092,steel,true)
  for(let i=0;i<4;i++) {
    const x=1.497+i*.298
    const c=i<2?gold:0x387780
    rod(hall,[x,2.244,-1.951],[x,2.244,-1.71],.019,steel)
    box(hall,x,2.143,-1.733,.044,.231,.044,c)
    rod(hall,[x,1.579,-1.739],[x,2.061,-1.739],.086,c,10,.107)
    rod(hall,[x,2.029,-1.739],[x,2.087,-1.739],.111,dark,10)
    roundBox(hall,x,1.58,-1.668,.19,.169,.362,.065,c)
    box(hall,x,1.487,-1.668,.191,.033,.361,dark)
  }
  for (const [x,z,n] of [[-2,.442,4],[-1.12,.041,2],[2.165,.931,5],[2.022,-.229,3],[1.789,-1.37,3],[-1.674,1.489,2],[-1.722,2.621,2]]) {
    const outside=z>2.4
    const layer=group(hall,0,outside?-.109:0,0)
    crateStack(layer,x,z,n)
  }
  const wet=mat(0xb2dae0,{metalness:.19,roughness:.09})
  const ice=mat(0xe1feff,{transparent:true,opacity:.74,roughness:.18,depthWrite:false})
  for(const [x,z,r] of [[-.538,.834,.715],[.07,-.386,.499],[-.216,1.611,.372],[1.36,1.57,.36]]) {
    ball(hall,x,.112,z,r,.006,r*.585,wet,14).rotation.y=rand()*3
    ball(hall,x-.1,.12,z,r*.52,.002,.022,glint,8)
    for(let j=0;j<6;j++) {
      const dx=x+(rand()-.5)*r*1.69, dz=z+(rand()-.5)*r
      const cube=box(hall,dx,.152,dz,.052+rand()*.06,.057,.081,ice)
      cube.rotation.set(rand()*.53,rand()*Math.PI,rand()*.39)
      box(hall,dx,.182,dz,.04,.009,.043,lamp).rotation.copy(cube.rotation)
    }
  }
}

function dockTools(hall) {
  const basket=group(hall,2.285,.011,2.724)
  shadow(basket,0,0,0,.384,.3,.43)
  rod(basket,[0,0,0],[0,.394,0],.16,0x4997bf,16,.225)
  rod(basket,[0,.393,0],[0,.401,0],.209,0x246581,16)
  ring(basket,0,.4,0,.216,.019,white).rotation.x=Math.PI/2
  line(basket,[[-.221,.31,0],[-.201,.52,.1],[0,.59,.19],[.201,.52,.1],[.221,.31,0]],.011,dark,true)
  const pole=group(hall,2.641,.029,2.821)
  pole.rotation.set(-.267,.032,.126)
  rod(pole,[0,0,0],[0,1.521,0],.029,wood)
  rod(pole,[0,0,0],[0,.319,0],.038,dark)
  rod(pole,[0,1.365,0],[0,1.524,0],.041,steel)
  ring(pole,0,1.861,0,.347,.018,steel,24)
  for (let i=0;i<12;i++) {
    const angle=i*Math.PI/6
    const x=.343*Math.sin(angle), y=.343*Math.cos(angle)
    line(pole,[[x,1.86+y,0],[x*.65,1.806+y*.68,.185],[0,1.659,.312]],.006,steel,true)
  }
  for (let i=1;i<5;i++) ring(pole,0,1.86-i*.034,i*.061,.344-.042*i,.006,steel,16)
  const lampPost=group(hall,-2.46,2.54,2.184)
  line(lampPost,[[0,0,0],[0,.174,.098],[0,.174,.397],[0,.093,.428]],.029,dark,true)
  rod(lampPost,[0,.018,.428],[0,.12,.428],.188,steel,14,.065)
  ball(lampPost,0,.015,.428,.084,.078,.084,lamp)
  box(hall,-2.427,1.706,2.194,.514,.744,.056,steel,true)
  decal(hall,-2.427,1.706,2.225,.473,.691,(ctx,w,h)=>{
    ctx.fillStyle='#f5edcf'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#d04e30'
    ctx.fillRect(0,0,w,163)
    print(ctx,'関係者以外',w*.5,85,84,'#fffccd')
    print(ctx,'立 入',w*.5,329,184,'#204f64')
    print(ctx,'禁 止',w*.5,562,184,'#204f64')
    weathering(ctx,w,h,2000)
  })
}

function waterLight(hall,fx) {
  box(hall,0,3.364,0,5.41,.057,4.038,0xb8c6b9)
  const caustics = new THREE.ShaderMaterial({
    uniforms: { elapsed: {value:0}, strength: {value:1} },
    transparent:true, depthWrite:false, side:THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float elapsed, strength;
      void main(){
        float t=elapsed*.79;
        vec2 p=vUv*vec2(25.,35.);
        float n=sin(p.y+sin(p.x*.58+t)+t)+.54*cos(p.x-t*.7+sin(p.y+t));
        float a=smoothstep(.78,.98,n)*.25+smoothstep(1.26,1.38,n)*.3;
        gl_FragColor=vec4(.55,1.,.96,a*strength);
        #include <colorspace_fragment>
      }`
  })
  quad(hall,[[-2.7,3.329,2],[2.7,3.329,2],[2.7,3.329,-2],[-2.7,3.329,-2]],caustics)
  for(const x of [-1.875,-.626,.626,1.875]) box(hall,x,3.282,0,.063,.094,4.137,steel)
  const shaftTexture=paint(128,256,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,h)
    gradient.addColorStop(0,'#fff8c7')
    gradient.addColorStop(1,'#fff1b24d')
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,w,h)
    ctx.globalCompositeOperation='destination-in'
    const edge=ctx.createLinearGradient(0,0,w,0)
    edge.addColorStop(0,'#ffffff00')
    edge.addColorStop(.16,'#ffffff')
    edge.addColorStop(.83,'#ffffff')
    edge.addColorStop(1,'#ffffff00')
    ctx.fillStyle=edge
    ctx.fillRect(0,0,w,h)
  })
  const shaft=new THREE.MeshBasicMaterial({
    map:shaftTexture,transparent:true,side:THREE.DoubleSide,
    opacity:.121,depthWrite:false,blending:THREE.AdditiveBlending
  })
  // A ray entering the clerestory travels opposite to the key light.
  for (const x of [-1.04,-.27,.397,1.58]) {
    const end=x-1.207
    const w=rand()*.154+.108
    quad(hall,[[end-w,.12,.573],[end+w,.12,.573],[x+w,3.011,2.079],[x-w,3.011,2.079]],shaft)
    quad(hall,[[end-w,.126,.336],[end+w,.126,.336],[end+w,.126,.719],[end-w,.126,.719]],shaft)
  }
  fx.update.push(t=>{
    caustics.uniforms.elapsed.value=t
    caustics.uniforms.strength.value=fx.sun
    shaft.opacity=(.184+.033*Math.sin(t*.43))*fx.sun
  })
}
