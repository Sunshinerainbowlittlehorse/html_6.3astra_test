import * as THREE from 'three'
import {ball,box,group,ink,line,mat,paint,quad,random,ring,rod,roundBox,shadow} from './kit.js'

const rand=random(572)
const iron=0x324857, rust=0xaa5435, silver=0xb6ceca, rope=0xed6934, safety=0xffbd23
const pick=list=>list[Math.floor(rand()*list.length)]

function castStone(wet=false) {
  const map=paint(512,512,(ctx,w,h)=>{
    ctx.fillStyle=wet?'#bac8c7':'#e0e2dc'
    ctx.fillRect(0,0,w,h)
    for(let i=0;i<10500;i++){
      const size=i<420?2+rand()*32:.2+rand()*1.6
      ctx.fillStyle=pick(['#e9eeec','#64848d','#fffde7','#525868'])
      ctx.globalAlpha=rand()*(i<420?.056:.36)
      ctx.beginPath()
      ctx.ellipse(w*rand(),h*rand(),size,size*(.45+rand()*.55),rand()*3,0,6.29)
      ctx.fill()
    }
    ctx.globalAlpha=.16
    ctx.lineWidth=1.4
    ctx.strokeStyle='#65797b'
    for(let i=0;i<6;i++) {
      let x=w*rand(),y=h*rand()
      ctx.beginPath()
      ctx.moveTo(x,y)
      for(let j=0;j<10;j++){
        x+=rand()*10-3
        y+=rand()*9-5
        ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    const fade=ctx.createLinearGradient(0,0,0,h)
    fade.addColorStop(0,'#fffcec60')
    fade.addColorStop(.02,'#fffcec00')
    fade.addColorStop(.94,'#24365100')
    fade.addColorStop(1,'#3145572a')
    ctx.fillStyle=fade
    ctx.globalAlpha=1
    ctx.fillRect(0,0,w,h)
    if(wet){
      for(let i=0;i<70;i++){
        ctx.fillStyle=pick(['#203c4920','#34282114','#fff6de16'])
        ctx.fillRect(rand()*w,0,1+rand()*16,rand()*h)
      }
    }
  })
  return (color,roughness)=>mat(color,{map,roughness})
}

function hazardPaint(){
  return mat(0xffffff,{map:paint(1024,160,(ctx,w,h)=>{
    ctx.fillStyle='#ffbe20'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#243142'
    for(let i=-2;i<=10;i++){
      ctx.beginPath()
      ctx.moveTo(i*204,0)
      ctx.lineTo(i*204+100,0)
      ctx.lineTo(i*204+203,h)
      ctx.lineTo(i*204+103,h)
      ctx.fill()
    }
    for(let i=0;i<1250;i++) {
      ctx.fillStyle=pick(['#bcbdb5aa','#60453788','#a4b4af94'])
      ctx.fillRect(w*rand(),rand()<.55?rand()*14:rand()*h,rand()*9,rand()*6)
    }
    ctx.fillStyle='#f9edcc66'
    ctx.fillRect(0,0,w,5)
    ctx.fillStyle='#26303866'
    ctx.fillRect(0,h-8,w,8)
  })})
}

function anchorPost(root,fx,x,z) {
  const post=group(root,x,1.12,z)
  shadow(post,0,.008,0,.47,.39,.48)
  roundBox(post,0,.047,0,.5,.08,.44,.035,iron,true)
  for(const dx of [-.176,.176]) for(const dz of [-.15,.15])
    rod(post,[dx,.083,dz],[dx,.121,dz],.03,0xa18468,6)
  rod(post,[0,.09,0],[0,.45,0],.153,0x1b2c3d,16,.121)
  rod(post,[0,.385,0],[0,.512,0],.14,0x1c3142,16,.225)
  ball(post,0,.50,0,.231,.067,.23,0x293e4d,16)
  for(let i=0;i<3;i++){
    const loop=ring(post,0,.158+i*.07,0,.166,.037,i===0?0xa23722:rope,22)
    loop.rotation.x=1.57+.09*Math.cos(i+x)
  }
  fx.perches.push(group(post,0,.56,0))
}

function mooring(parent,x,y,z){
  const b=group(parent,x,y,z)
  box(b,0,0,.025,.32,.27,.052,0x5d5042,true)
  for(const dx of [-.11,.11])for(const dy of [-.08,.08]) ball(b,dx,dy,.06,.024,.024,.02,0xb26d44,6)
  rod(b,[0,0,0],[0,0,.16],.067,iron)
  ring(b,0,-.17,.167,.182,.037,iron).rotation.y=.24
  ring(b,.008,-.179,.169,.183,.026,rust).rotation.y=.26
}

function ladder(parent,x,y,z) {
  const g=group(parent,x,y,z)
  for(const s of [-1,1]){
    const u=s*.286
    line(g,[[u,0,-.32],[u,.25,-.32],[u,.37,-.13],[u,.37,.08],[u,.25,.205],[u,-.18,.205],[u,-2.9,.205]],.038,rust,true)
    for(const v of [-.52,-1.78,-2.71]){
      box(g,u,v,.01,.144,.18,.06,iron,true)
      rod(g,[u,v,0],[u,v,.205],.034,iron)
    }
    rod(g,[u,-1.45,.205],[u,-2.91,.205],.04,0x35616a)
    box(g,u,.012,-.32,.17,.06,.17,0x9d684e,true)
    rod(g,[u,.057,.205],[u,.25,.205],.042,safety)
  }
  for(let i=0;i<10;i++){
    const v=-i*.294-.07
    rod(g,[-.284,v,.2],[.284,v,.2],.034,i%3?0x864a31:0x56666a)
    if(i<4) rod(g,[-.12,v,.202],[.17,v,.202],.035,silver)
  }
}

function docking(parent,fx) {
  const concrete=castStone(true)
  const faces=[0xcfd2cf,0xd9d7c8,0xdee0da,0xc5ccc8,0xe1e0d5,0x9da39e,0xabb0a0,0xb1bbad,0x638e88,0x6a958d,0x558584,0x3d6769,0x49757b,0x395763].map(c=>concrete(c,.71))
  function wall(x,z,length,turn) {
    const g=group(parent,x,0,z)
    g.rotation.y=turn
    const rows=[.79,.175,-.13,-.82,-1.48,-2.32,-3.14]
    for(let i=0;i<rows.length-1;i++){
      const top=rows[i],base=rows[i+1]
      let start=0
      while(start<length-.01) {
        let width=1.7+.86*rand()
        if(start===0 && i%2) width*=.54
        if(start+width+.85>length) width=length-start
        const shade=pick([[0,1,2,3,4],[5,6,7],[8,9,10],[9,10,11],[11,12,13],[11,12,13]][i])
        const tile=roundBox(g,start+width/2,(top+base)*.5,-.074+rand()*.026,width-.015,top-base-.009,.163,.022,faces[shade])
        tile.castShadow=false
        if(i===0 || i===2)for(const side of [-1,1]){
          const u=start+width/2+(width*.5-.23)*side
          rod(g,[u,base+.23,.029],[u,base+.23,.039],.029,0x707f7d,7)
        }
        start+=width
      }
    }
    for(let i=0;i<length*12;i++){
      const u=rand()*length
      const v=rand()<.4?.17:-.11
      const h=.03+rand()**3*.26
      box(g,u,v-h*.26,.039,.02+rand()*.17,h,.008,pick([0x758d80,0x647c74,0x86a094])).castShadow=false
    }
    return g
  }
  const deck=castStone()
  const paving=[0xfffcf5,0xfcffff,0xebeef1,0xf9f9f9,0xf3f5f4,0xf4f2ec].map(c=>deck(c,.38))
  function slab(x1,z1,x2,z2,nx,nz){
    const w=(x2-x1)/nx, d=(z2-z1)/nz
    box(parent,(x1+x2)*.5,-1.087,(z1+z2)*.5,x2-x1-.09,4.136,z2-z1-.09,0x57767c)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      roundBox(parent,x1+(i+.5)*w,.949,z1+(j+.5)*d,w-.008,.342,d-.008,.022,pick(paving))
    }
  }
  slab(-13,-13,-5.4,7.6,3,7)
  slab(-13,7.6,10.03,13,9,2)
  slab(10.03,10.53,13,13,1,1)
  roundBox(parent,0,-3.299,0,26.02,.412,26.02,.066,0x345563,true)
  roundBox(parent,0,-3.473,0,25.83,.14,25.83,.038,0x203947)
  const front=wall(-13,13,26,0)
  wall(-5.4,-13,7.6,Math.PI)
  wall(-13,-13,26,-Math.PI/2)
  const left=wall(-5.4,7.6,20.6,Math.PI/2)
  const inner=wall(10.03,7.6,15.43,Math.PI)
  const end=wall(13,13,2.47,Math.PI/2)
  box(parent,11.515,-1.825,9.07,2.94,2.61,2.94,0x57767c)
  for(let i=0;i<8;i++){
    const z=7.783+i*.365, h=3.30+i*.103
    box(parent,11.52,-3.12+h/2,z,2.95,h,.36,faces[9])
  }
  for(const x of [1.42,8.36,16.31,22.01])mooring(front,x,.51,0)
  for(const x of [2.6,5.97,11.61,15.1])mooring(left,x,.54,0)
  for(const x of [1.9,5.25,8.4,13.48])mooring(inner,x,.48,0)
  mooring(end,1.84,.49,0)
  ladder(front,19.32,1.12,0)
  ladder(front,4.38,1.12,0)
  ladder(left,8.68,1.12,0)
  ladder(inner,9.46,1.12,0)
  for(const u of [2.18,10.16,14.64,23.85]){
    const y=.024+rand()*.12
    const tyre=ring(front,u,y,.151,.43,.119,0x263945,28)
    tyre.rotation.y=.055
    ring(front,u,y,.215,.429,.098,iron,30)
    for(const s of [-1,1]){
      line(front,[[u+.18*s,.7,.043],[u+.18*s,.64,.183],[u+.16*s,y+.336,.257],[u+.15*s,y+.31,.09]],.032,0xb68453,true)
      ball(front,u+.18*s,.7,.056,.048,.054,.038,rust)
    }
  }
  const stripe=hazardPaint()
  function curb(x,z,length,turn,n=1){
    const g=group(parent,x,1.12,z)
    g.rotation.y=turn
    for(let i=0;i<n;i++){
      const w=length/n-.094, u=(i+.5)*length/n
      roundBox(g,u,.133,0,w,.26,.292,.031,stripe)
      for(const s of [-1,1]){
        const dx=u+s*(w*.5-.11)
        rod(g,[dx,.25,0],[dx,.28,0],.036,0x47535a,6)
      }
    }
  }
  curb(-5.1,7.824,3.6,0,2)
  curb(2.98,7.82,6.07,0,3)
  curb(-5.634,5.55,5.98,Math.PI/2,3)
  curb(-5.634,-1.86,5.6,Math.PI/2,3)
  curb(10.395,10.71,2.37,0,1)
  for(const z of [-8.15,-1.1,6.25])anchorPost(parent,fx,-5.78,z)
  for(const x of [2.5,9.55])anchorPost(parent,fx,x,7.98)
  anchorPost(parent,fx,-9.85,12.47)
  line(parent,[[-9.7,1.35,12.47],[-9.24,1.15,12.87],[-9.16,.4,13.23],[-8.9,-.25,13.36],[-8.12,-.67,13.22],[-7.55,.85,13.13],[-7.47,1.16,12.84],[-8.4,1.15,12.29]],.044,0xba572c,true)
  for(let i=0;i<5;i++){
    const top=1.12-.16*(i+1)
    roundBox(parent,-.603,(top-2.9)/2,7.416-i*.362,1.58,top+2.9,.36,.018,paving[2],.23)
    box(parent,-.603,top+.006,7.29-i*.362,1.46,.009,.067,0xe4b245)
  }
  roundBox(parent,.329,-1.352,5.243,3.46,3.33,1.107,.04,faces[2],true)
  roundBox(parent,1.273,-1.35,6.7,1.58,3.32,1.797,.04,faces[0],true)
  for(const x of [-1.1,1.77]){
    rod(parent,[x,.32,4.99],[x,.63,4.99],.089,iron)
    rod(parent,[x,.592,4.99],[x,.67,4.99],.15,iron)
  }
  for(const z of [7.49,5.79,4.88])rod(parent,[.342,.32,z],[.342,1.947-(7.5-z)*.314,z],.033,silver)
  line(parent,[[.342,1.2,7.94],[.342,1.94,7.83],[.342,1.95,7.49],[.342,1.35,5.65],[.342,1.18,4.86],[.342,.4,4.8]],.04,silver,true)
  slipway(parent,paving[1])
}

function slipway(parent,concrete){
  const ramp=group(parent,11.514,1.116,10.54)
  ramp.rotation.x=-.274
  box(ramp,0,-.173,-3.59,2.976,.34,7.19,concrete,true)
  for(let i=0;i<33;i++){
    box(ramp,0,.002,-.21*i,2.91,.012,.037,i%4===0?0x959d97:0xb2bcb9)
  }
  for(const s of [-1,1]){
    box(ramp,s*1.398,.054,-3.37,.14,.14,6.7,0x9aaba8,true)
    box(ramp,s*.55,.049,-3.45,.091,.098,6.9,0x675644,true)
    for(let i=0;i<12;i++)box(ramp,s*1.398,.13,-.3-.53*i,.149,.013,.24,safety)
  }
  const stern=group(ramp,0,.096,-2.86)
  const beam=[.59,.73,.815,.84,.83,.775,.686,.514,.28,.052]
  for(const side of [-1,1]){
    function at(i,f) {
      const y=.49*f+.15*Math.pow((i-3)/6,2)
      return [side*beam[i]*(1-.48*f**1.63),y,-2.04+i*.453]
    }
    for(let i=0;i<beam.length-1;i++){
      for(let j=0;j<5;j++){
        const f=j/5
        const p=at(i,f), q=at(i+1,f)
        quad(stern,[p,q,at(i+1,f+.2),at(i,f+.2)],j===0?0x216272:j===1?0xefe1b7:j%2?0xb65c32:0xcb7642)
        rod(stern,p,q,.012,j===1?safety:0x844e32,5)
      }
      const a=at(i,1), b=at(i+1,1)
      quad(stern,[a,b,[0,b[1]+.06,b[2]],[0,a[1]+.06,a[2]]],0xc67542)
      rod(stern,[0,a[1]+.06,a[2]],[0,b[1]+.06,b[2]],.052,0x6c4833)
      if(i%3===1)line(stern,[at(i,0),at(i,.57),a,[0,a[1]+.06,a[2]]],.02,0x73412d,true)
    }
    for(const i of [0,9]){
      const a=at(i,0),b=at(i,1)
      quad(stern,[a,b,[0,b[1]+.058,b[2]],[0,a[1],a[2]]],0x854a32)
    }
  }
  line(ramp,[[0,.67,-.811],[.164,.186,-.42],[.71,.043,.44],[1,.033,.89]],.03,rope,true)
}

export {docking}
