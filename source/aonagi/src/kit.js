import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const shared = new Map()
const materials = new Map()
const edgeCache = new WeakMap()
const axis = new THREE.Vector3(0, 1, 0)
const vector = point => point.isVector3 ? point : new THREE.Vector3(...point)

export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function mat(color, options) {
  if (color?.isMaterial) return color
  const solid = !options && !color?.isColor
  if (solid && materials.has(color)) return materials.get(color)
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...options })
  if (solid) {
    m.userData.solid = true
    materials.set(color, m)
  }
  return m
}

export function group(parent, x=0, y=0, z=0) {
  const node = new THREE.Group()
  node.position.set(x,y,z)
  parent.add(node)
  return node
}

function geometry(id, create) {
  if (!shared.has(id)) shared.set(id, create())
  return shared.get(id)
}

function place(parent, shape, color, x, y, z, outline) {
  const m = mat(color)
  const mesh = new THREE.Mesh(shape, m)
  mesh.position.set(x,y,z)
  mesh.castShadow = !m.transparent && !m.isMeshBasicMaterial
  mesh.receiveShadow = !m.isMeshBasicMaterial
  parent.add(mesh)
  if (outline) ink(mesh, typeof outline === 'number' ? outline : undefined)
  return mesh
}

const pens = new Map()
export function ink(mesh,opacity=0.32,threshold=30) {
  const key = mesh.geometry
  if (!edgeCache.has(key)) edgeCache.set(key,new Map())
  const variants = edgeCache.get(key)
  if (!variants.has(threshold)) variants.set(threshold,new THREE.EdgesGeometry(key,threshold))
  if (!pens.has(opacity)) pens.set(opacity,new THREE.LineBasicMaterial({color:0x163951,transparent:true,opacity,depthWrite:false}))
  const edges = new THREE.LineSegments(variants.get(threshold),pens.get(opacity))
  mesh.add(edges)
  return edges
}

export function box(parent,x,y,z,w,h,d,color,outline=false) {
  const geo = geometry(['box',w,h,d].join('/'),()=>new THREE.BoxGeometry(w,h,d))
  return place(parent,geo,color,x,y,z,outline)
}

export function roundBox(parent,x,y,z,w,h,d,r,color,outline=false) {
  const geo=geometry(['round',w,h,d,r].join('/'),()=>new RoundedBoxGeometry(w,h,d,1,r))
  return place(parent,geo,color,x,y,z,outline)
}

export function rod(parent,a,b,radius,color,segments=10,topRadius=radius) {
  const from=vector(a), to=vector(b)
  const dir=to.clone().sub(from)
  const center=from.clone().lerp(to,0.5)
  const geo=geometry(['rod',segments,topRadius,radius].join('/'),()=>new THREE.CylinderGeometry(topRadius,radius,1,segments))
  const mesh=place(parent,geo,color,center.x,center.y,center.z)
  mesh.scale.y=Math.max(0.00001,dir.length())
  mesh.quaternion.setFromUnitVectors(axis,dir.normalize())
  return mesh
}

export function ball(parent,x,y,z,rx,ry,rz,color,segments=10) {
  const geo=geometry('ball'+segments,()=>new THREE.SphereGeometry(1,segments,Math.max(4,Math.floor(segments*.65))))
  const mesh=place(parent,geo,color,x,y,z)
  mesh.scale.set(rx,ry,rz)
  return mesh
}

export function ring(parent,x,y,z,radius,tube,color,segments=20) {
  const geo=geometry(['torus',radius,tube,segments].join('/'),()=>new THREE.TorusGeometry(radius,tube,7,segments))
  return place(parent,geo,color,x,y,z)
}

export function line(parent,points,radius,color,smooth=false) {
  const curve=new THREE.CatmullRomCurve3(points.map(vector),false,'catmullrom',smooth ? 0.5 : 0.12)
  const geo=new THREE.TubeGeometry(curve,(points.length-1)*(smooth?5:1),radius,6,false)
  return place(parent,geo,color,0,0,0)
}

export function quad(parent,points,color) {
  const geo=new THREE.BufferGeometry().setFromPoints(points.map(vector))
  geo.setIndex([0,1,2,0,2,3])
  geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  geo.computeVertexNormals()
  const m=color?.isMaterial ? color : mat(color,{side:THREE.DoubleSide})
  return place(parent,geo,m,0,0,0)
}

export function paint(width,height,draw) {
  const canvas = document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  draw(canvas.getContext('2d'),width,height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=6
  return texture
}

let shadeMap
export function shadow(parent,x,y,z,rx,rz,opacity=0.28) {
  shadeMap ??= paint(96,96,(ctx)=>{
    const gradient=ctx.createRadialGradient(48,48,0,48,48,48)
    gradient.addColorStop(0,'#ffffff')
    gradient.addColorStop(.55,'#ffffff72')
    gradient.addColorStop(1,'#ffffff00')
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,96,96)
  })
  const key='shade'+opacity
  if(!materials.has(key)) materials.set(key,new THREE.MeshBasicMaterial({map:shadeMap,color:0x15364c,transparent:true,opacity,depthWrite:false}))
  const mesh=place(parent,geometry('shadow',()=>new THREE.PlaneGeometry(2,2)),materials.get(key),x,y,z)
  mesh.scale.set(rx,rz,1)
  mesh.rotation.x=-Math.PI/2
  return mesh
}
