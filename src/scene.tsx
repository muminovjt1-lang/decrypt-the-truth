import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'

type Model = 'vault' | 'badge' | 'key' | 'camera'
type Spot = {label:string; xyz:T.Vector3; text:string}
const cream = 0xbaa984
const green = 0x8ffed3
const amber = 0xf8ba78
const dark = 0x252e31
function block(parent:T.Object3D,w:number,h:number,d:number,color:number,x=0,y=0,z=0,lit=false) {
  const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.52,metalness:.3,emissive:lit?color:0,emissiveIntensity:lit?.72:0}))
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}

function build(root:T.Group,model:Model):Spot[] {
  const point=(label:string,x:number,y:number,z:number,text:string)=>({label,xyz:new T.Vector3(x,y,z),text})
  if(model==='vault') {
    block(root,12,.25,8,0x243434,0,-.18)
    const grid=new T.GridHelper(12,24,0x889989,0x354f4b)
    grid.scale.z=.67
    root.add(grid)
    const rooms=[[-4,-2,0x324742],[0,-2,0x3d534c],[4,-2,0x4d5744],[-4,2,0x364651],[0,2,0x34403e],[4,2,0x573a35]]
    for(const [x,z,color] of rooms) {
      block(root,3.72,.12,3.65,color,x,0,z)
      block(root,3.72,.9,.1,color,x,.45,z-1.8)
      block(root,.1,.7,3.65,color,x-1.81,.35,z)
    }
    for(let i=0;i<4;i++) {
      block(root,2.85,.3,.45,0x544d42,-4,.19,-1.1-i*.53)
      for(let j=0;j<5;j++) block(root,.36,.19,.29,cream,-5.1+j*.55,.4,-1.1-i*.53)
    }
    for(let i=0;i<4;i++) {
      block(root,.3,.86,2.68,cream,-5.2+i*.72,.5,2)
      for(let j=0;j<6;j++) block(root,.34,.24,.25,j%2?0xbe775d:0x658675,-5.2+i*.72,.81,.98+j*.4)
    }
    for(const [x,z] of [[-.7,-2],[.7,-2],[4,1.5],[5,1.5],[4.5,2.6],[0,2.1],[.9,2.1]]) {
      block(root,.7,1.7,.72,dark,x,.91,z)
      for(let i=0;i<7;i++) {
        block(root,.58,.13,.08,0x5c696b,x,.22+i*.21,z+.38)
        block(root,.055,.045,.085,x>3?amber:green,x+.19,.22+i*.21,z+.43,true)
      }
    }
    block(root,1,.16,.63,green,-.7,.16,-.86,true)
    block(root,1.3,.36,.62,dark,4,.25,-2)
    for(let i=0;i<6;i++) block(root,.09,.07,.04,i===4?green:cream,3.57+i*.17,.27,-1.67,i===4)
    const curve=new T.CatmullRomCurve3([[-.7,.14,-.7],[-.7,.14,.47],[.65,.14,.47],[.65,.14,1.48],[3.7,.14,1.48],[4,.14,1.54]].map(p=>new T.Vector3(...p as [number,number,number])))
    root.add(new T.Mesh(new T.TubeGeometry(curve,46,.048,7,false),new T.MeshStandardMaterial({color:green,emissive:green,emissiveIntensity:.8})))
    return [
      point('Auditorium',-4,.72,-2,'AUD logged EV-14 at 19:42:12Z. The sound desk kept an independent recording.'),
      point('Library',-4,.95,2,'LIB-02 last saw Noor’s genuine laptop at 19:40:58Z.'),
      point('M-07 · Media',-.7,.8,-1,'M-07 retained DHCP client RBT-7 when the observed MAC changed.'),
      point('SW-CORE',.8,1.76,2.1,'The Layer-3 switch carried CHG-71 maintenance traffic into VLAN 99.'),
      point('EXAM-01',4.65,1.86,1.6,'Restricted server · VLAN 99 · 10.99.0.17 · TCP 443. B017 originated here on its outbound leg.'),
      point('Patch cable',2.1,.3,1.48,'The recorded path crosses the approved maintenance trunk. Patch audit found no physical reroute.'),
      point('EDGE-01',4,.55,-2,'The core router recorded B017 going outbound at 19:42:24Z. Its mirrored capture is at the Signal desk.'),
    ]
  }
  if(model==='badge') {
    block(root,2.9,.12,1.83,0x7a6351)
    block(root,2.8,.04,1.75,cream,0,.08)
    block(root,.32,.025,.32,amber,-.88,.12,.02)
    block(root,1.1,.018,.08,0x3b3731,.51,.115,-.4)
    block(root,.85,.018,.055,0x6b5143,.38,.115,-.23)
    for(let i=0;i<4;i++) {
      const scratch=block(root,.37,.012,.015,0x383539,1.05+i*.034,.113,.32+i*.061)
      scratch.rotation.y=.36
    }
    return [point('EV-14',-.87,.23,.02,'Both readers recorded credential EV-14. A recorded credential can be copied.'),point('Housing marks',1.12,.24,.43,'The recovered shell has four diagonal tool marks. The gate witness logged a smooth shell.')]
  }
  if(model==='key') {
    block(root,2.14,.42,.93,0x234f46,-.25)
    block(root,.76,.29,.59,0xaca697,1.18)
    for(let i=0;i<4;i++) block(root,.34,.018,.066,amber,1.38,.16,-.22+i*.14)
    block(root,.61,.05,.47,0x121815,-.23,.24)
    block(root,.12,.027,.13,green,-1.05,.24,.22,true)
    return [point('RBT-7',-.25,.32,0,'The protected key signed B017. Its case identifier matches the kiosk record.'),point('Presence sensor',-1.05,.32,.22,'Prompt K91 required a fresh physical-presence check. Verify its timestamp against the manifest.')]
  }
  block(root,2,.75,.91,0x9eaaa7,0,.3)
  block(root,.88,.13,.78,dark,.35,-.14)
  const lens=new T.Mesh(new T.CylinderGeometry(.37,.29,.29,24),new T.MeshStandardMaterial({color:0x222b30,metalness:.65,roughness:.2}))
  lens.rotation.z=Math.PI/2
  lens.position.set(1.02,.32,0)
  root.add(lens)
  block(root,.15,.07,.08,amber,1.08,.53,.32,true)
  return [point('CAM-02',1.13,.37,0,'Camera coverage ends at the mixing desk. Audio-only recording continued.'),point('Circuit A2',.02,.65,.47,'Power dropped at 19:41:16 during the lighting transfer.')]
}

function batchBlocks(root:T.Group) {
  const groups=new Map<string,T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]>()
  for(const mesh of root.children) {
    if(!(mesh instanceof T.Mesh)||!(mesh.geometry instanceof T.BoxGeometry)) continue
    const material=mesh.material as T.MeshStandardMaterial
    const key=material.color.getHex()+':'+material.emissiveIntensity
    const group=groups.get(key)??[]
    group.push(mesh)
    groups.set(key,group)
  }
  for(const group of groups.values()) {
    if(group.length===1) continue
    const material=group[0].material
    const geometries=group.map(mesh=>{
      mesh.updateMatrix()
      root.remove(mesh)
      if(mesh.material!==material) mesh.material.dispose()
      return mesh.geometry.applyMatrix4(mesh.matrix)
    })
    const merged=mergeGeometries(geometries)
    for(const geometry of geometries) geometry.dispose()
    if(merged) root.add(new T.Mesh(merged,material))
    else material.dispose()
  }
}

export function Scene({model}: {model:Model}) {
  const mount=useRef<HTMLDivElement>(null)
  const labels=useRef<HTMLDivElement>(null)
  const actions=useRef<(action:string)=>void>(()=>{})
  const [spots,setSpots]=useState<Spot[]>([])
  const [active,setActive]=useState('')
  const [fallback,setFallback]=useState(false)
  useEffect(()=>{
    const target=mount.current
    if(!target) return
    const scene=new T.Scene()
    const camera=new T.PerspectiveCamera(37,1,.1,100)
    const vault=model==='vault'
    const home=new T.Vector3(...(vault?[11,12,14]:[4,3.8,5]) as [number,number,number])
    camera.position.copy(home)
    const root=new T.Group()
    scene.add(root,new T.HemisphereLight(0xe6fff5,0x8d6750,2.6))
    const sun=new T.DirectionalLight(0xffdcb7,3)
    sun.position.set(3,8,5)
    scene.add(sun)
    const next=build(root,model)
    batchBlocks(root)
    let renderer:T.WebGLRenderer
    try {renderer=new T.WebGLRenderer({antialias:false,alpha:true})}
    catch {
      queueMicrotask(()=>{setSpots(next);setFallback(true)})
      return
    }
    queueMicrotask(()=>{setSpots(next);setFallback(false)})
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.domElement.setAttribute('aria-hidden','true')
    target.append(renderer.domElement)
    const orbit=new OrbitControls(camera,renderer.domElement)
    orbit.enableDamping=true
    orbit.enablePan=false
    orbit.minDistance=vault?7:2
    orbit.maxDistance=vault?35:12
    orbit.maxPolarAngle=vault?1.55:2.8
    let dirty=true
    let positioned=false
    actions.current=(action)=>{
      dirty=true
      if(action==='reset'){camera.position.copy(home);orbit.update();return}
      const spherical=new T.Spherical().setFromVector3(camera.position)
      if(action==='left') spherical.theta-=Math.PI/7
      if(action==='right') spherical.theta+=Math.PI/7
      if(action==='in') spherical.radius=Math.max(orbit.minDistance,spherical.radius*.8)
      if(action==='out') spherical.radius=Math.min(orbit.maxDistance,spherical.radius*1.23)
      camera.position.setFromSpherical(spherical)
      orbit.update()
    }
    const resize=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=target
      if(!w||!h) return
      camera.aspect=w/h
      camera.updateProjectionMatrix()
      renderer.setSize(w,h)
      dirty=true
    })
    resize.observe(target)
    const projected=new T.Vector3()
    renderer.setAnimationLoop(()=>{
      const changed=orbit.update()
      if(!dirty&&!changed&&positioned) return
      dirty=false
      positioned=labels.current?.children.length===next.length
      renderer.render(scene,camera)
      next.forEach((spot,i)=>{
        const button=labels.current?.children[i] as HTMLElement | undefined
        if(!button) return
        projected.copy(spot.xyz).project(camera)
        button.style.left=`${(projected.x+1)*50}%`
        button.style.top=`${(1-projected.y)*50}%`
        button.style.visibility=Math.abs(projected.x)>.9||Math.abs(projected.y)>.88?'hidden':'visible'
      })
    })
    return ()=>{
      resize.disconnect()
      renderer.setAnimationLoop(null)
      orbit.dispose()
      root.traverse(object=>{
        if(object instanceof T.Mesh){object.geometry.dispose();object.material.dispose()}
        if(object instanceof T.GridHelper) object.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  },[model])
  const inspected=spots.find(spot=>spot.label===active) ?? spots[0]
  return <div className="scene">
    <div className={'viewport '+(fallback?'fallback':'')}><div className="three-canvas" ref={mount}/><div className="hotspots" ref={labels}>{spots.map(spot=><button key={spot.label} aria-pressed={inspected===spot} onClick={()=>setActive(spot.label)}>{spot.label}</button>)}</div>
      {fallback&&<p>3D is unavailable on this device. Open a hotspot to inspect its record.</p>}
    </div>
    {!fallback&&<div className="camera-controls"><span>Drag to orbit</span>{([{id:'left',label:'Rotate left',Icon:RotateCcw},{id:'right',label:'Rotate right',Icon:RotateCw},{id:'in',label:'Zoom in',Icon:Plus},{id:'out',label:'Zoom out',Icon:Minus}]).map(({id,label,Icon})=><button key={id} aria-label={label} onClick={()=>actions.current(id)} title={label}><Icon size={19}/></button>)}<button onClick={()=>actions.current('reset')}>Reset view</button></div>}
    {inspected&&<div className="inspection" aria-live="polite"><strong>{inspected.label}</strong><span>{inspected.text}</span></div>}
  </div>
}
