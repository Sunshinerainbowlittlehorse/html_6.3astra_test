import * as THREE from 'three'
import {group,box,roundBox,rod,ball,ring,line,paint,mat,shadow,quad} from './kit.js'

const white = 0xfffcf2, cream = 0xf3e9cc, metal = 0xa1bec6, steel = 0x536c7e
const rubber = 0x243748, ink = 0x183851, gold = 0xeaaa4b, red = 0xf45928
const sides = [-1, 1], pi = Math.PI

const fleet = [
  {name:'朝凪丸', x:-3.88, z:-4.75, heading:0, dock:-1, beam:1.26, posts:[-8.15,-1.1],
    paint:0x17568f, trim:0x2faeca, roof:0x2c82b4, offset:.36, height:2.48},
  {name:'しおかぜ', x:-3.95, z:2.75, heading:pi, dock:1, beam:1.19, posts:[6.25,-1.1],
    paint:0x167b7e, trim:0x50c3ac, roof:0xf1f4e8, offset:.6, height:2.32},
  {name:'第八 海音丸', x:6, z:6.04, heading:pi/2, dock:-1, beam:1.30, posts:[2.5,9.55],
    paint:0x214977, trim:0xe96735, roof:0xfdfcf0, offset:.14, height:2.54}
]

// Local +z points towards the bow. Each station gives length, beam fraction and sheer.
const stations = [
  [-3.32,.76,.94],[-3.15,.86,.935],[-2.5,.95,.9],[-1.8,.98,.875],
  [-1,1,.86],[0,1,.88],[.82,.987,.91],[1.48,.94,.965],[2,.84,1.02],
  [2.45,.7,1.10],[2.85,.48,1.20],[3.14,.24,1.30],[3.36,.012,1.38]
]

function loft(parent, rows, colors) {
  const positions=[], tints=[], indices=[]
  for (let i=1; i<rows.length; i++) {
    const color = new THREE.Color(colors[i-1])
    const first = positions.length/3
    for(let j=0; j<rows[i].length; j++) {
      positions.push(...rows[i-1][j], ...rows[i][j])
      tints.push(color.r,color.g,color.b,color.r,color.g,color.b)
      if(j) {
        const p=first+2*j
        indices.push(p-2,p-1,p,p,p-1,p+1)
      }
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tints,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh=new THREE.Mesh(geo,mat(white,{side:THREE.DoubleSide,vertexColors:true}))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
}

function hull(boat, spec) {
  const outline = [...stations].reverse().map(([z,b,y])=>[-b*spec.beam,z,y])
  for(const [z,b,y] of stations) outline.push([b*spec.beam,z,y])
  outline.push(outline[0])
  const contour=(width,height,shorten=0)=>outline.map(([x,z,y])=>[
    x*width, typeof height==='function' ? height(y) : height, z*(1-shorten)])
  loft(boat,[
    contour(.001,-.62,.21),contour(.65,-.42,.16),contour(.85,-.15,.095),
    contour(.90,.095,.065),contour(.916,.18,.055),contour(.925,.212,.052),
    contour(.942,y=>y*.38,.043),contour(.99,y=>y-.112,.007),
    contour(1,y=>y-.067),contour(1,y=>y),contour(.895,y=>y,.034),
    contour(.87,.5,.046),contour(0,.5,.046)
  ],[0x1f495b,0x204c61,spec.paint,spec.paint,white,spec.trim,white,ink,white,white,0xc2d9d8,0x93b9c0])
  line(boat,contour(1,y=>y-.09),.028,rubber)
  line(boat,contour(.895,y=>y+.002,.034),.012,metal)
  for (const side of sides) {
    const rail = stations.slice(6).map(([z,b,y])=>[side*spec.beam*b*.956,y+.35,z*.981])
    line(boat,rail,.026,white,true)
    for (const [x,y,z] of rail.filter((_,i)=>i%2===0)) {
      rod(boat,[x,y-.385,z],[x,y,z],.019,steel,7)
      rod(boat,[x,y-.367,z],[x,y-.32,z],.04,metal)
    }
  }
  box(boat,0,.594,1.93,1.22,.18,1,white,true)
  roundBox(boat,0,.706,1.91,.87,.08,.68,.036,steel)
  box(boat,0,.75,1.91,.75,.022,.54,spec.paint)
}

function dockLine(root,fx,boat,start,to) {
  const post=new THREE.Vector3(...to)
  const end=start.clone().applyQuaternion(boat.quaternion).add(boat.position)
  const fixed=post.clone().lerp(end,.246)
  if(to[2]===7.98) fixed.z=7.514
  else fixed.x=-5.324
  fixed.y=1.155
  const guide=fixed.clone().lerp(post,.36)
  guide.y=1.194
  line(root,[post,guide,fixed],.029,0xe06939,true)
  const length=end.distanceTo(fixed)+.058
  const span=new THREE.Vector3()
  const forward=new THREE.Vector3(), right=new THREE.Vector3(), up=new THREE.Vector3()
  const count=20, segments=7
  const rope=rod(root,[0,0,0],[0,1,0],.03,0xe06939)
  rope.geometry=new THREE.CylinderGeometry(.029,.029,1,segments,count,true)
  rope.position.setScalar(0)
  rope.userData.moving=true
  rope.frustumCulled=false
  const {position,normal}=rope.geometry.attributes
  fx.update.push(()=>{
    end.copy(start).applyQuaternion(boat.quaternion).add(boat.position)
    span.subVectors(end,fixed)
    const slack=Math.sqrt(Math.max(.006, (length**2-span.lengthSq())*.17))
    right.set(-span.z,0,span.x).normalize()
    for(let j=0; j<=count; j++) {
      const t=j/count
      forward.copy(span)
      forward.y-=4*slack*(1-2*t)
      up.crossVectors(right,forward).normalize()
      for(let i=0; i<=segments; i++) {
        const a=i/segments*2*pi, c=Math.cos(a), s=Math.sin(a)
        const nx=right.x*c+up.x*s, ny=up.y*s, nz=right.z*c+up.z*s
        const k=j*(segments+1)+i
        normal.setXYZ(k,nx,ny,nz)
        position.setXYZ(k,fixed.x+t*span.x+.029*nx,
          fixed.y+t*span.y-4*slack*t*(1-t)+.029*ny,fixed.z+t*span.z+.029*nz)
      }
    }
    normal.needsUpdate=position.needsUpdate=true
  })
}

function glazing() {
  const map=paint(128,128,ctx=>{
    const wash=ctx.createLinearGradient(0,0,0,128)
    wash.addColorStop(0,'#1867979c')
    wash.addColorStop(.6,'#7bddd935')
    wash.addColorStop(1,'#28769770')
    ctx.fillStyle=wash
    ctx.fillRect(0,0,128,128)
    ctx.transform(1,0,-.51,1,0,0)
    ctx.fillStyle='#fffbe34a'
    ctx.fillRect(79,0,16,128)
    ctx.fillRect(99,0,4,128)
  })
  return new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide})
}

function wheelhouse(boat,spec,index,fx,glass) {
  const cab=group(boat,0,0,spec.offset)
  const roof=spec.height, glassTop=roof-.125, sill=1.365
  const slope=[.19,-.08,.28][index]
  const windshieldTop=.88-slope
  box(cab,0,.56,0,1.66,.13,1.86,steel,true)
  box(cab,0,.641,0,1.58,.035,1.8,0xb98c63)
  box(cab,0,1,.88,1.66,.71,.078,white,true)
  box(cab,0,1.27,.927,1.66,.086,.026,spec.trim)
  box(cab,0,sill,.88,1.69,.065,.109,ink)
  box(cab,0,glassTop,windshieldTop,1.58,.085,.09,ink)
  for (const s of sides) {
    box(cab,s*.794,1,0,.078,.71,1.82,white,true)
    box(cab,s*.841,1.27,0,.026,.086,1.82,spec.trim)
    box(cab,s*.79,sill,0,.11,.065,1.84,ink)
    box(cab,s*.73,glassTop,(windshieldTop-.87)/2,.10,.085,windshieldTop+.87,ink)
    for(const z of [-.876,.03,.88]) {
      const tz=z===.88?windshieldTop:z
      rod(cab,[s*.795,sill,z],[s*.726,glassTop,tz],.064,ink,8)
      rod(cab,[s*.822,sill,z],[s*.75,glassTop,tz],.055,white,8)
    }
    quad(cab,[[s*.794,sill,-.88],[s*.794,sill,.88],
      [s*.729,glassTop,windshieldTop],[s*.729,glassTop,-.88]],glass)
    quad(cab,[[0,sill,.88],[s*.79,sill,.88],[s*.728,glassTop,windshieldTop],[0,glassTop,windshieldTop]],glass)
    const bladeZ=windshieldTop+slope*.48
    rod(cab,[s*.66,sill+.01,.966],[s*.28,(sill+glassTop)/2,bladeZ+.095],.014,ink,6)
    rod(cab,[s*.17,glassTop-.18,windshieldTop+slope*.2+.096],
      [s*.39,sill+.18,.973-slope*.2],.021,steel,6)
    box(cab,s*.60,.979,-.89,.402,.65,.075,white,true)
    box(cab,s*.392,(.65+glassTop)/2,-.893,.058,glassTop-.65,.081,ink)
    quad(cab,[[s*.4,1.296,-.89],[s*.79,1.296,-.89],[s*.73,glassTop,-.89],[s*.4,glassTop,-.89]],glass)
    box(cab,s*.60,1.294,-.89,.407,.05,.078,ink)
    line(cab,[[.794*s,1.05,-.746],[.946*s,1.05,-.746],[.946*s,1.56,-.746],
      [.795*s,1.56,-.746]],.021,metal)
  }
  rod(cab,[0,sill,.89],[0,glassTop,windshieldTop],.046,ink,7)
  box(cab,0,glassTop,-.879,1.54,.1,.083,ink)
  box(cab,0,.675,-.903,.85,.063,.12,white)
  box(cab,.594,1,-.967,.4,.655,.07,spec.paint,true)
  rod(cab,[.44,1.025,-1.019],[.44,1.201,-1.019],.018,gold)
  const overhang=[1.11,1.02,1.29][index]
  roundBox(cab,0,roof-.072,-.06,1.885,.128,2*overhang,.059,spec.paint)
  roundBox(cab,0,roof+.008,-.06,1.936,.113,2*overhang+.028,.05,white)
  roundBox(cab,0,roof+.078,-.06,1.81,.069,2*overhang-.052,.032,spec.roof)
  for(const s of sides) {
    const x=s*.83
    for(const z of [-.8,0,.771]) rod(cab,[x,roof+.09,z],[x,roof+.242,z],.019,metal,7)
    rod(cab,[x,roof+.242,-.865],[x,roof+.242,.826],.022,white)
    box(cab,x,roof+.14,.74,.16,.114,.21,steel)
    ball(cab,x,roof+.214,.743,.062,.073,.091,s<0?0x1ccc97:red)
  }
  fx.perches.push(group(cab,.83,roof+.261,-.42))
  return cab
}

function rig(cab,spec,index,fx) {
  const base=group(cab,0,spec.height+.109,-.27)
  const height=[1.64,1.16,1.93][index]
  const lean=-.13*height
  rod(base,[0,0,0],[0,height,lean],.064,white,10,.041)
  rod(base,[0,0,0],[0,.32,-.0416],.084,steel,10)
  rod(base,[-.718,height*.71,lean*.71],[.718,height*.71,lean*.71],.03,metal)
  for(const side of sides) {
    const end=[side*.71,height*.71,lean*.71]
    rod(base,end,[0,height*.4,lean*.4],.014,steel,6)
    rod(base,end,[end[0],end[1]+.102,end[2]],.039,white)
    line(base,[end,[side*.77,.64,-.34],[side*.82,.1,-.543]],.0085,steel,true)
    const top=[side*.63,.039+(side===1?height+.31:height*.61),-.683]
    rod(base,[side*.603,0,-.421],top,.019,ink,6,.009)
    rod(base,[side*.603,0,-.421],[side*.605,.178,-.451],.041,metal)
    ball(base,...top,.023,.043,.023,red,7)
  }
  rod(base,[0,height,lean],[0,height+.086,lean],.085,steel)
  rod(base,[0,height+.086,lean],[0,height+.208,lean],.066,0xffd778)
  ball(base,0,height+.213,lean,.074,.035,.074,white)
  // A light pennant tied to the raked mast. Its wind direction stays in port coordinates.
  const cloth=new THREE.PlaneGeometry(1,1,10,2)
  const pennant=new THREE.Mesh(cloth,mat([red,gold,0xf44632][index],{side:THREE.DoubleSide}))
  pennant.userData.moving=true
  pennant.position.set(0,height-.056,lean)
  pennant.rotation.y=.31-spec.heading
  base.add(pennant)
  const pos=cloth.attributes.position
  fx.update.push(t=>{
    const phase=t*4.2+index*1.3
    pennant.rotation.y=.28+.17*Math.sin(.91*t)-spec.heading
    for(let i=0;i<pos.count;i++){
      const u=i%11/10, v=Math.floor(i/11)/2
      pos.setXYZ(i,.89*u,-.275*v*(1-.93*u)-.22*u+.061*u*Math.sin(phase-5*u),
        u*(.105*Math.cos(phase-6*u)+.03*Math.sin(t*9-9*u)))
    }
    pos.needsUpdate=true
    cloth.computeVertexNormals()
  })
  const dome=group(base,index===1 ? .17 : 0,0,.55)
  rod(dome,[0,0,0],[0,.13,0],.141,steel)
  rod(dome,[0,.13,0],[0,.262,0],.277,white,24,.267)
  rod(dome,[0,.172,0],[0,.201,0],.277,spec.paint,24)
  ball(dome,0,.246,0,.268,.133,.268,white,20)
  if(index===2) {
    box(base,0,.6,.075,.356,.11,.303,steel)
    box(base,0,.693,.076,1.21,.106,.147,white,true)
    box(base,0,.691,.154,.827,.054,.016,spec.trim)
  }
  if(index===0) {
    rod(base,[0,.757,-.15],[0,.757,.26],.098,steel,12,.156)
    rod(base,[0,.757,.26],[0,.757,.281],.127,cream,12)
  }
}

function fenders(boat,spec,index,fx) {
  for(const side of sides) {
    const x=spec.beam*side
    for(const z of [-1.85,.78]) {
      const pivot=group(boat,.981*x,.915,z)
      pivot.rotation.y=side*pi/2
      const tyre=group(pivot,0,-.432,.116)
      ring(tyre,0,0,0,.239,.092,rubber,24)
      ring(tyre,0,0,.042,.24,.063,0x3c4a50,24)
      ring(tyre,0,0,.088,.216,.012,0x657076,24)
      for(const offset of sides) {
        const u=offset*.089
        line(pivot,[[u,.004,-.167],[u,.02,.014],[u,-.063,.196],
          [u,-.294,.209],[u,-.327,.043],[u,-.093,.054]],.018,0xc38647,true)
      }
      if(side===spec.dock) {
        pivot.userData.moving=true
        const normal=new THREE.Vector3(), origin=new THREE.Vector3()
        const orientation=new THREE.Quaternion()
        fx.update.push(t=>{
          pivot.rotation.set(-.03-.045*Math.cos(2.1*t+z+index),
            side*pi/2,.07*Math.sin(1.56*t+index+z),'YXZ')
          // The rubber compresses against the wall as the hull rolls in.
          origin.copy(pivot.position).applyQuaternion(boat.quaternion).add(boat.position)
          const gap=index===2 ? 7.6-origin.z : origin.x+5.4
          orientation.multiplyQuaternions(boat.quaternion,pivot.quaternion).invert()
          normal.set(index===2 ? 0 : -1,0,index===2 ? 1 : 0).applyQuaternion(orientation)
          const edge=.239*Math.hypot(normal.x,normal.y)-.432*normal.y
          const strap=.095*Math.abs(normal.x)+Math.max(-.29*normal.y,-.065*normal.y)
          pivot.scale.z=Math.min(1,(gap-edge)/(.222*normal.z),(gap-strap)/(.243*normal.z))
        })
      }
    }
    const buoy=group(boat,x+side*.054,.808,-.493)
    buoy.rotation.y=side*pi/2
    ring(buoy,0,0,0,.302,.075,red,32)
    ring(buoy,0,0,0,.395,.013,cream,32)
    for(let i=0;i<4;i++) {
      const tape=group(buoy)
      tape.rotation.z=pi*(.25+i*.5)
      rod(tape,[-.055,.301,0],[.055,.301,0],.079,white,12)
      rod(tape,[0,.356,0],[0,.41,0],.018,cream,6)
    }
    for(const s of sides) {
      line(buoy,[[s*.14,.258,.078],[s*.14,.342,.054],[s*.14,.315,-.054],
        [s*.14,.068,-.17]],.015,steel,true)
    }
  }
}

function cabinArt() {
  // A single atlas keeps all six cockpit illustrations in one draw per boat.
  const map=paint(768,512,ctx=>{
    const rect=(x,y,w,h,color)=>{
      ctx.fillStyle=color
      ctx.fillRect(x,y,w,h)
    }
    const stroke=(points,width,color)=>{
      ctx.beginPath()
      for(const [x,y] of points) ctx.lineTo(x,y)
      ctx.lineWidth=width
      ctx.strokeStyle=color
      ctx.stroke()
    }
    const ellipse=(x,y,w,h,color)=>{
      ctx.fillStyle=color
      ctx.beginPath()
      ctx.ellipse(x,y,w,h,0,0,2*pi)
      ctx.fill()
    }
    const label=(x,y,str,size,color)=>{
      ctx.fillStyle=color
      ctx.font='bold '+size+'px sans-serif'
      ctx.fillText(str,x,y)
    }
    rect(0,0,256,256,'#064549')
    for(const r of [30,55,82,107]) {
      ctx.lineWidth=2
      ctx.strokeStyle='#50cfa8'
      ctx.beginPath()
      ctx.arc(128,128,r,0,2*pi)
      ctx.stroke()
    }
    for(const p of [0,1,2,3]) {
      ctx.save()
      ctx.translate(128,128)
      ctx.rotate(p*pi/4)
      stroke([[-114,0],[114,0]],1,'#96f8d9')
      ctx.restore()
    }
    for(let i=0;i<24;i++) stroke([[128,128],[168+2.8*i,33+1.9*i]],3,'#5cffca69')
    for(const p of [[51,122],[61,143],[166,62],[203,164],[118,118]]) ellipse(...p,6,4,'#fcee68')
    label(5,19,'1.5 NM',15,'#67ffbf')
    rect(256,0,256,256,'#104473')
    for(let y=14;y<256;y+=24) rect(256,y,256,1,'#439dd7')
    for(let x=256;x<512;x+=2) {
      const bed=162+17*Math.sin(x*.084)+4*Math.sin(3.4*x)
      rect(x,bed,2,80,'#f36931')
      rect(x,bed-13,2,12,'#f5e951')
      rect(x,bed-19,2,6,'#72ffbe')
      rect(x,bed+19,2,256-bed-19,'#97334d')
    }
    label(268,42,'16.8 m',37,'#f8ffff')
    for(const [x,y] of [[297,123],[396,91],[410,86],[350,79]]) stroke([[x-10,y+4],[x,y],[x+10,y+3]],5,'#78edcf')
    rect(512,0,256,256,'#afe9ed')
    ctx.beginPath()
    for(const p of [[512,0],[628,0],[599,38],[673,84],[608,86],[575,159],[622,193],[512,210]]) ctx.lineTo(...p)
    ctx.fillStyle='#f5e39e'
    ctx.fill()
    for(let i=0;i<=8;i++) {
      rect(512,32*i,256,1,'#6ea0ac')
      rect(512+32*i,0,1,256,'#6ea0ac')
    }
    stroke([[622,115],[684,104],[727,167],[628,221]],4,'#ee7330')
    ellipse(685,104,5,5,'#ef5b29')
    rect(0,256,256,256,'#fff9df')
    label(53,301,'潮 汐 表',32,'#2d436a')
    for(let y=323;y<499;y+=23) {
      rect(7,y,242,2,'#6096a5')
      label(12,y+19,'06:37   156     16:05   68',17,'#335378')
    }
    stroke([[80,320],[80,503]],2,'#c2472c')
    stroke([[203,320],[203,503]],2,'#c2472c')
    rect(256,256,256,256,'#fffae6')
    rect(268,267,232,126,'#86d8ee')
    rect(268,393,232,96,'#1667a9')
    ellipse(449,307,24,24,'#ffd483')
    stroke([[436,380],[477,348],[466,384],[477,411],[436,389]],12,'#ca4b31')
    ellipse(375,375,80,44,'#ef765a')
    ellipse(375,391,72,25,'#ffcf9e')
    ellipse(327,374,12,12,'#272934')
    label(328,474,'鯛  68cm',26,'#ffffff')
    rect(512,256,256,256,'#bf392c')
    for(const x of [525,743]) rect(x,263,9,242,'#ffe7ae')
    label(546,355,'航海',89,'#ffeaac')
    label(546,477,'安全',89,'#ffeaac')
  })
  const material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide})
  return (parent,col,row,x,y,z,w,h,rotation=pi)=>{
    const page=group(parent,x,y,z)
    page.rotation.y=rotation
    const panel=quad(page,[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],material)
    const uv=panel.geometry.attributes.uv
    for(let i=0;i<4;i++) uv.setXY(i,(col+.015+.97*uv.getX(i))/3,(1-row+.015+.97*uv.getY(i))/2)
    return page
  }
}

function interior(cab,spec,print) {
  const dash=group(cab,0,1.284,.628)
  box(dash,0,-.262,0,1.43,.52,.39,steel)
  box(dash,0,0,0,1.47,.09,.436,0x94603c,true)
  const helm=group(dash,.24,.102,-.43)
  helm.rotation.x=.44
  rod(helm,[0,0,0],[0,0,.36],.055,steel)
  ring(helm,0,0,0,.212,.026,rubber,24)
  rod(helm,[0,0,-.047],[0,0,.071],.068,gold)
  for(let i=0;i<6;i++) {
    const a=i*pi/3
    rod(helm,[0,0,0],[.22*Math.cos(a),.22*Math.sin(a),0],.014,metal,6)
  }
  ball(helm,.19,.079,-.044,.029,.029,.067,0x903e24,8)
  for(const i of [0,1]) {
    const g=group(dash,i===0 ? -.224 : .242,.248,-.007)
    g.rotation.x=.155
    box(g,0,-.14,.066,.08,.17,.08,rubber)
    roundBox(g,0,0,0,.405,.332,.113,.021,ink)
    print(g,i,0,.021,0,-.06,.292,.28)
    for(let j=0;j<5;j++) box(g,-.16,.103-j*.051,-.061,.032,.028,.014,j===0?red:metal)
  }
  const board=group(cab,-.699,1.627,.212)
  board.rotation.y=pi/2
  box(board,0,0,0,.59,.409,.02,0x8e623f,true)
  print(board,2,0,-.077,0,.011,.412,.38,0)
  print(board,0,1,.157,-.047,.014,.23,.264,0).rotation.z=-.08
  box(board,0,.19,.023,.18,.065,.036,metal)
  print(cab,1,1,.706,1.68,.023,.251,.216,-pi/2).rotation.z=.14
  const charm=group(cab,.054,spec.height-.46,.644)
  line(charm,[[-.028,.096,0],[-.027,.332,0],[.012,.332,0],[.027,.096,0]],.008,red)
  box(charm,0,0,0,.105,.191,.025,red)
  print(charm,2,1,0,0,-.014,.103,.182)
  rod(charm,[0,-.095,0],[0,-.164,0],.007,red,7,.018)
  const desk=group(cab,.6,1.165,-.473)
  box(desk,0,0,0,.317,.066,.622,0x9e6846)
  rod(desk,[0,.033,-.116],[0,.436,-.116],.086,metal,16)
  rod(desk,[0,.397,-.116],[0,.506,-.116],.088,spec.paint,16)
  rod(desk,[0,.032,.118],[0,.177,.118],.077,white,16)
  rod(desk,[0,.175,.118],[0,.19,.118],.08,ink,16)
  rod(desk,[0,.19,.118],[0,.194,.118],.067,0x69351e,16)
  ring(desk,-.092,.116,.118,.043,.012,white)
  const coat=group(cab,-.62,1.908,-.62)
  coat.rotation.y=.35
  rod(coat,[0,.035,0],[0,spec.height-2.013,0],.017,metal)
  ball(coat,0,-.066,0,.115,.126,.108,0xe9a01a)
  rod(coat,[0,-.862,0],[0,-.155,0],.149,0xffbd20,8,.118).scale.x=.71
  for(const s of sides) {
    rod(coat,[0,-.144,.121*s],[.062,-.648,.182*s],.074,0xffce32,8,.052)
    rod(coat,[.102,-.181,.064*s],[.117,-.813,.072*s],.012,0xe2981a,6)
  }
  rod(coat,[.094,-.188,0],[.111,-.859,0],.009,ink,6)
  const seat=group(cab,.151,.655,-.314)
  rod(seat,[0,0,0],[0,.419,0],.038,steel)
  rod(seat,[0,0,0],[0,.049,0],.129,metal)
  roundBox(seat,0,.43,0,.388,.11,.362,.05,0x9d512e)
  roundBox(seat,0,.61,-.178,.388,.337,.087,.038,0xb3643c).rotation.x=-.105
}

function stern(boat,spec,index) {
  const deck=group(boat,0,.5,-2.028)
  box(deck,0,.035,-.366,1.67,.07,1.405,0x78989c,true)
  for(let j=0;j<9;j++) box(deck,(j-4)*.177,.085,-.364,.166,.033,1.306,0xccab7a)
  shadow(deck,-.4,.108,-.35,.61,.51)
  roundBox(deck,-.437,.315,-.395,.728,.449,.565,.054,spec.paint)
  roundBox(deck,-.437,.565,-.395,.787,.116,.604,.033,white,true)
  for(const s of sides) {
    box(deck,-.437+s*.23,.49,-.696,.084,.163,.021,metal)
    const x=s*spec.beam*.86
    for(const z of [-.781,.608]) rod(deck,[x,.36,z],[x,.791,z],.024,metal)
    rod(deck,[x,.791,-.779],[x,.791,.686],.025,white)
  }
  if(index===1) {
    const drum=group(deck,.34,.619,.049)
    for(const side of sides) {
      const x=side*.358
      rod(drum,[x,-.519,-.135],[x,0,0],.038,steel)
      rod(drum,[x,-.519,.135],[x,0,0],.038,steel)
      rod(drum,[x,0,0],[x*1.08,0,0],.371,0x368b98,18)
      rod(drum,[x*1.08,0,0],[x*1.28,0,0],.086,gold)
    }
    rod(drum,[-.36,0,0],[.36,0,0],.278,0x316975,18)
    for(let i=0;i<10;i++) {
      const band=ring(drum,-.312+i*.068,0,0,.274,.028,i%3?0x4f9390:0x75b3a5,16)
      band.rotation.y=pi/2
    }
    for(let j=0;j<5;j++) ball(deck,.516, .329+j%2*.147,-.438-j*.113,.143,.147,.197,j%2?cream:red)
    for(const side of sides) {
      const x=side*.926
      rod(deck,[x,.417,-.673],[x,1.952,-.968],.031,metal)
      rod(deck,[x,.418,.643],[x,1.94,-.965],.022,steel)
    }
    rod(deck,[-.926,1.946,-.967],[.926,1.946,-.967],.032,metal)
    for(let i=-2;i<=2;i++) {
      rod(deck,[i*.394,1.941,-.966],[i*.394,1.82,-.966],.054,steel)
      ball(deck,i*.394,1.763,-.966,.085,.105,.085,0xffda78)
    }
  } else {
    const y=spec.height-.659
    for(const side of sides) {
      const x=side*.956
      rod(deck,[x,.407,-.771],[x,y,-.577],.029,metal)
      rod(deck,[x,.456,.646],[x,y,-.574],.017,steel)
      rod(deck,[x,y,-.624],[x,y+.062,1.348],.026,metal)
      line(deck,[[x,.792,.256],[x,.857,.411],[x,1.227,.419],[x,1.435,.206]],.022,steel)
    }
    for(const z of [-.578,.044,.66,1.25]) {
      line(deck,[[-.963,y,z],[0,y+.134,z],[.963,y,z]],.031,white,true)
    }
    if(index===0) {
      for(const side of sides) {
        quad(deck,[[0,y+.166,-.606],[side*.989,y+.02,-.606],
          [side*.989,y+.087,1.263],[0,y+.214,1.263]],spec.roof)
      }
      box(deck,0,y-.019,-.607,1.932,.12,.026,spec.paint)
    } else {
      rod(deck,[-.976,y+.097,-.56],[.976,y+.097,-.56],.115,0x507f9d,14)
      for(const x of [-.728,0,.728]) rod(deck,[x-.036,y+.097,-.56],[x+.036,y+.097,-.56],.12,white,14)
    }
    for(let i=0;i<3;i++) {
      const pole=group(deck,.6-i*.119,.156,-.734)
      pole.rotation.set(-.144,.0,-.052+i*.062)
      rod(pole,[0,0,0],[0,.664,0],.041,metal)
      rod(pole,[0,.664,0],[0,2.12+.112*i,0],.017,ink,6,.008)
      ball(pole,0,.704,0,.042,.083,.042,i===1?red:gold)
    }
  }
  const motor=group(deck,0,.251,-1.354)
  roundBox(motor,0,.188,0,.435,.564,.352,.087,rubber)
  box(motor,0,.211,-.18,.377,.046,.018,spec.trim)
  rod(motor,[0,-.052,0],[0,-.98,.072],.126,steel,8,.073)
  rod(motor,[0,-.951,.051],[0,-.955,-.147],.073,ink)
  for(let j=0;j<3;j++) {
    const blade=group(motor,0,-.955,-.107)
    blade.rotation.z=2*pi*j/3
    ball(blade,0,.115,0,.076,.112,.019,gold,7).rotation.y=.41
  }
}

function lettering(boat,spec) {
  const map=paint(512,128,ctx=>{
    ctx.fillStyle='#183959'
    ctx.font='bold 102px serif'
    ctx.textAlign='center'
    ctx.fillText(spec.name,256,101,501)
  })
  const label=mat(white,{map,alphaTest:.37,side:THREE.DoubleSide})
  for(const s of sides) {
    for(const j of [7,8,9]) {
      const corners=[]
      for(const i of [j,j+1]) {
        const [z,b,y]=stations[i]
        for(const drop of [.471,.202]) {
          const t=(drop-.112)/(.62*y-.112)
          corners.push([s*(b*spec.beam*(.99-.048*t)+.009),y-drop,z*(.993-.036*t)])
        }
      }
      const panel=quad(boat,[corners[0],corners[2],corners[3],corners[1]],label)
      const uv=panel.geometry.attributes.uv
      for(let k=0;k<4;k++) {
        const u=(j-7+uv.getX(k))/3
        uv.setX(k,s<0?u:1-u)
      }
    }
  }
  quad(boat,[[.67,.569,-3.245],[-.67,.569,-3.245],[-.67,.799,-3.305],[.67,.799,-3.305]],label)
}

function cabinLight(fx) {
  const shafts=paint(192,256,(ctx,w,h)=>{
    const edge=ctx.createLinearGradient(0,0,w,0)
    edge.addColorStop(0,'#fff0ad00')
    edge.addColorStop(.28,'#fff0adca')
    edge.addColorStop(.78,'#fff0adff')
    edge.addColorStop(1,'#fff0ad00')
    ctx.fillStyle=edge
    ctx.fillRect(0,0,w,h)
  })
  const beam=new THREE.MeshBasicMaterial({map:shafts,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending})
  const caustics=new THREE.ShaderMaterial({
    transparent:true,side:THREE.DoubleSide,depthWrite:false,
    uniforms:{time:{value:0},sun:{value:1}},
    vertexShader:`
      varying vec2 point;
      void main() {
        point=uv*vec2(14.,24.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time,sun;
      varying vec2 point;
      void main() {
        float swell=sin(point.x+cos(time+point.y*.47)+time*.86);
        float wave=cos(point.y+sin(point.x*.63-time*.7)-time*.97);
        float glint=smoothstep(.68,1.5,swell+.86*wave);
        gl_FragColor=vec4(.42,.95,1.,sun*(.13+glint*.39));
        #include <colorspace_fragment>
      }`
  })
  fx.update.push(t=>{
    caustics.uniforms.time.value=t
    caustics.uniforms.sun.value=fx.sun
    beam.opacity=(.101+.036*Math.cos(.63*t))*fx.sun
  })
  return (cab,spec,index)=>{
    const h=spec.height-.149
    quad(cab,[[-.76,h,-.91],[.76,h,-.91],[.76,h,.662],[-.76,h,.662]],caustics)
    const side=index===0 ? 1 : -1
    for (const z of [-.38,.19]) {
      const end=z+(index===0 ? .49 : -.49)
      quad(cab,[[-.024,.71,end-.109],[-.024,.71,end+.109],
        [side*.725,h-.079,z+.083],[side*.725,h-.079,z-.083]],beam)
    }
  }
}

export function boats(root,fx) {
  const light=cabinLight(fx)
  const print=cabinArt()
  const glass=glazing()
  fleet.forEach((spec,index)=>{
    const boat=group(root,spec.x,0,spec.z)
    boat.name=spec.name
    boat.rotation.y=spec.heading
    boat.userData.moving=true
    const phase=index*2.27
    fx.update.push(t=>{
      const sway=.06*Math.sin(.89*t+phase)+.024*Math.sin(1.83*t)
      boat.position.set(spec.x+sway*Math.cos(spec.heading)*spec.dock,
        .043*Math.sin(1.42*t+phase)+.013*Math.cos(2.49*t+phase),
        spec.z-sway*Math.sin(spec.heading)*spec.dock)
      boat.rotation.set(.017*Math.cos(1.14*t+phase),spec.heading+.009*Math.sin(.81*t+phase),
        .025*Math.sin(1.75*t+phase),'YXZ')
    })
    hull(boat,spec)
    const cab=wheelhouse(boat,spec,index,fx,glass)
    fx.cabins.push(cab)
    rig(cab,spec,index,fx)
    interior(cab,spec,print)
    light(cab,spec,index)
    fenders(boat,spec,index,fx)
    stern(boat,spec,index)
    lettering(boat,spec)
    for(const side of sides) {
      fx.drips.push(group(boat,side*spec.beam, .825, -.94))
      fx.drips.push(group(boat,side*spec.beam*.945,.91,1.48))
    }
    spec.posts.forEach((post,i)=>{
      const to=index===2 ? [post,1.38,7.98] : [-5.78,1.38,post]
      const x=spec.dock*spec.beam*(i ? .664 : .863)
      const z=i?2.39:-2.71, y=i?1.105:.93
      rod(boat,[x,y-.06,z],[x,y+.08,z],.054,steel)
      rod(boat,[x,y+.08,z-.145],[x,y+.08,z+.145],.033,metal)
      const start=new THREE.Vector3(x,y+.055,z)
      dockLine(root,fx,boat,start,to)
    })
  })
}

