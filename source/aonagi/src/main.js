import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { group, shadow } from './kit.js'
import { batch } from './batch.js'
import { sea } from './sea.js'
import { seabed } from './seabed.js'
import { docking } from './quay.js'
import { equipment } from './equipment.js'
import { village } from './village.js'
import { boats } from './boats.js'
import { buildings } from './buildings.js'
import { weather } from './weather.js'

// Keep indirect sky lighting smooth, but give direct sunlight a cel-painted terminator.
THREE.ShaderChunk.lights_physical_pars_fragment = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  'vec3 irradiance = dotNL * directLight.color;',
  'vec3 irradiance = mix(dotNL, .51*smoothstep(.035,.095,dotNL)+.36*smoothstep(.54,.6,dotNL),.67)*directLight.color;'
)
const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
renderer.setClearColor(0x000000,0)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=THREE.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(29,1,.065,270)
const controls = new OrbitControls(camera,renderer.domElement)
controls.enableDamping=true
controls.dampingFactor=.105
controls.minDistance=1.7
controls.maxDistance=240
controls.maxPolarAngle=Math.PI*.526
controls.zoomToCursor=true
controls.screenSpacePanning=true
controls.zoomSpeed=1.15
controls.rotateSpeed=.68

function home() {
  controls.enableDamping=false
  controls.update()
  controls.enableDamping=true
  controls.target.set(-.24,-.98,-.2)
  const dist=Math.max(66.8,79/camera.aspect)
  camera.position.set(1.04,.88,1).normalize().multiplyScalar(dist).add(controls.target)
  controls.update()
  controls.saveState()
}
function resize(){
  const isHome=controls.target.distanceToSquared(controls.target0)<.0001 &&
    camera.position.distanceToSquared(controls.position0)<.0001
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio*1.14,1.6,Math.sqrt(3000000/innerWidth/innerHeight)))
  renderer.setSize(innerWidth,innerHeight)
  if(isHome) home()
}
resize()
home()
addEventListener('resize',resize)
renderer.domElement.addEventListener('dblclick',home)

const sky=new THREE.HemisphereLight(0xe0f5ff,0xb4d4e6,2.12)
const key=new THREE.DirectionalLight(0xfff1ce,2.15)
key.position.set(10,19,-8)
key.castShadow=true
key.shadow.mapSize.set(3072,3072)
Object.assign(key.shadow.camera,{left:-20,right:20,top:19,bottom:-19,near:.8,far:56})
key.shadow.normalBias=.021
key.shadow.bias=-.000125
key.shadow.camera.updateProjectionMatrix()
scene.add(sky,key)
const fill=new THREE.DirectionalLight(0xd7f4ff,.43)
fill.position.set(-8,3,8)
scene.add(fill)

const fx={update:[],perches:[],drips:[],cabins:[],sun:1,rain:1}
const root=group(scene)
docking(root,fx)
const bed=seabed(root,fx)
buildings(root,fx)
village(root,fx)
boats(root,fx)
equipment(root,fx)
const reflect=sea(scene,fx)
const atmosphere=weather(scene,fx)
batch(root,fx)

const contact=shadow(scene,0,-3.586,.25,20.5,19,.33)
const baseShadow=shadow(scene,-.55,-3.57,1,20,18,.38)
const worldMin=new THREE.Vector3(-13,-2.5,-13)
const worldMax=new THREE.Vector3(13,8.6,13)
const clock = new THREE.Clock()
let time=0
function animate() {
  requestAnimationFrame(animate)
  const dt=Math.min(clock.getDelta(),.075)
  time+=dt
  controls.target.clamp(worldMin,worldMax)
  controls.update()
  const near=THREE.MathUtils.clamp((controls.getDistance()-28)*.024,.065,3)
  if(camera.near!==near){
    camera.near=near
    camera.updateProjectionMatrix()
  }
  camera.updateMatrixWorld()
  fx.sun=.906+.062*Math.sin(.241*time)+.032*Math.cos(.131*time)
  fx.rain=1-.89*THREE.MathUtils.smoothstep(5-Math.abs(time%137-106),0,2.8)
  key.intensity=2.05*fx.sun
  for(const update of fx.update) update(time,dt)
  bed.visible=atmosphere.visible=contact.visible=baseShadow.visible=false
  reflect(renderer,camera,time)
  bed.visible=atmosphere.visible=contact.visible=baseShadow.visible=true
  if(!key.shadow.map || time%1.4<dt) renderer.shadowMap.needsUpdate=true
  renderer.render(scene,camera)
}
animate()
