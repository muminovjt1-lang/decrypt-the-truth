import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Pause, Play, RotateCcw } from 'lucide-react'
import { cipherHints, cipherNames, expected, files } from './case'

let audio: AudioContext | undefined
let drone: OscillatorNode | undefined
function context() {
  if (!window.AudioContext) return undefined
  audio ??= new AudioContext()
  void audio.resume().catch(()=>{})
  return audio
}
export function sound(kind:'click'|'static'='click') {
  const ctx=context()
  if(!ctx) return
  const length=kind==='static'?.23:.034
  const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length)*.16
  const source=ctx.createBufferSource()
  source.buffer=buffer
  const filter=ctx.createBiquadFilter()
  filter.type='bandpass'
  filter.frequency.value=kind==='static'?1600:3100
  source.connect(filter).connect(ctx.destination)
  source.start()
}
export function roomTone(enabled:boolean) {
  if(!enabled){drone?.stop();drone=undefined;return}
  const ctx=context()
  if(!ctx||drone) return
  drone=ctx.createOscillator()
  drone.frequency.value=53
  drone.type='triangle'
  const level=ctx.createGain()
  level.gain.value=.022
  drone.connect(level).connect(ctx.destination)
  drone.start()
}

const tiles=[
  ['edge','EDGE-01'],['relay','Relay'],['',''],['guest','Guest'],['v99','VLAN 99'],
  ['diag','Diagnostics'],['',''],['sw','SW-CORE'],['trunk','CHG-71'],['exam','EXAM-01'],
  ['m07','M-07'],['media','Media patch'],['v20','VLAN 20'],['',''],['printer','Printer'],
] as const
const route=['m07','media','v20','sw','trunk','exam']
const directions=[{step:-5,label:'Up',Icon:ArrowUp},{step:-1,label:'Left',Icon:ArrowLeft},{step:5,label:'Down',Icon:ArrowDown},{step:1,label:'Right',Icon:ArrowRight}]
export function Maze({done,finish,fx}:{done:boolean;finish:()=>void;fx:boolean}) {
  const [path,setPath]=useState(['m07'])
  const [deadline,setDeadline]=useState(0)
  const [seconds,setSeconds]=useState(45)
  const [message,setMessage]=useState('')
  const current=tiles.findIndex(([id])=>id===path.at(-1))
  useEffect(()=>{
    if(!deadline||done) return
    const timer=window.setInterval(()=>setSeconds(Math.max(0,Math.ceil((deadline-Date.now())/1000))),125)
    return ()=>clearInterval(timer)
  },[deadline,done])
  function start(){
    setSeconds(45);setDeadline(Date.now()+45000);setPath(['m07']);setMessage('Follow the maintenance path.')
  }
  function move(next:number){
    if(!deadline||seconds===0||done) return
    const [id,label]=tiles[next] ?? ['','']
    const adjacent=Math.abs(next-current)===5 || (Math.floor(next/5)===Math.floor(current/5)&&Math.abs(next-current)===1)
    if(!adjacent||!id)return
    if(fx)sound()
    if(id===path.at(-2)){setPath(path.slice(0,-1));setMessage('Backtracked one hop.');return}
    if(id!==route[path.length]){setMessage(label+' blocked this probe. Try another adjacent node.');return}
    setPath([...path,id])
    setMessage(label+' accepted the probe.')
    if(id==='exam') finish()
  }
  return <div className="maze">
    <div className="section-head"><div><span className="eyebrow">CHG-71 / ROUTE REPLAY</span><h2>Firewall maze</h2></div><strong className="tick">{done?'CLEARED':`${seconds}s`}</strong></div>
    <p>Take the probe from M-07 to EXAM-01. Tap adjacent nodes or use the arrows.</p>
    <div className="route-grid">{tiles.map(([id,label],i)=>id?<button key={id} onClick={()=>move(i)} aria-current={i===current?'step':undefined} className={(path.includes(id)||(done&&route.includes(id)))?'traced':''}><span/>{label}</button>:<span className="empty-node" key={i}/>)}</div>
    <div className="maze-footer"><div className="direction-pad">{directions.map(({step,label,Icon})=><button aria-label={label} key={label} disabled={!deadline||seconds===0||done} onClick={()=>move(current+step)}><Icon size={19}/></button>)}</div>
      {!done&&<button className="action" onClick={start}>{deadline?<RotateCcw size={17}/>:<Play size={17}/>} {deadline?'Restart trace':'Start 45s trace'}</button>}</div>
    <div className="signal" aria-live="polite">{done?'M-07 → Media patch → VLAN 20 → SW-CORE → CHG-71 → EXAM-01':deadline&&seconds===0?'Trace expired. Restart whenever you are ready.':message}</div>
  </div>
}

const formats=['Plain text','Base64','Hex']
const rotor=(text:string,shift:number)=>text.replace(/[a-z]/gi,char=>{
  const base=char<='Z'?65:97
  return String.fromCharCode(base+(char.charCodeAt(0)-base+shift)%26)
})
export function Cipher({step,advance,fx}:{step:number;advance:()=>void;fx:boolean}) {
  const [value,setValue]=useState(0)
  const [feedback,setFeedback]=useState('')
  const [hint,setHint]=useState(false)
  const limit=[3,26,32][step]??1
  const change=(n:number)=>{
    const next=(n+limit)%limit
    if(next!==value&&fx)sound()
    setValue(next)
  }
  function pointer(e:React.PointerEvent<HTMLDivElement>) {
    const {left,top,width,height}=e.currentTarget.getBoundingClientRect()
    const angle=Math.atan2(e.clientX-left-width/2,top+height/2-e.clientY)
    change(Math.round(angle/(2*Math.PI)*limit))
  }
  if(step>=3)return <div className="reveal"><Check size={26}/><div><h2>Clock correction verified</h2><p>M-LAB ran 20 seconds slow. The custody annex is now open.</p></div></div>
  const output=step===0?(value===1?expected[0]:value===2?'No valid hex pairs':files['note.b64']):step===1?rotor(expected[0],value):`+${value} seconds`
  return <div className="lab-machine">
    <div className="section-head"><div><span className="eyebrow">DECODER / 0{step+1} OF 03</span><h2>{cipherNames[step]}</h2></div><span className="chip">{['ENVELOPE','ALPHABET','CLOCK'][step]}</span></div>
    <div className="tuner-body">
      <div className="dial-column"><div className="dial" aria-hidden="true" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pointer(e)}}>
        <div className="dial-rotor" style={{transform:`rotate(${value/limit*360}deg)`}}/><div className="dial-center">{String(value).padStart(2,'0')}</div>
      </div><div className="dial-steps"><button aria-label="Previous setting" onClick={()=>change(value-1)}><ArrowLeft size={18}/></button><button aria-label="Next setting" onClick={()=>change(value+1)}><ArrowRight size={18}/></button></div></div>
      <div className="dial-readout"><label htmlFor="tuner">{['Envelope format','Alphabet rotation','Clock offset (seconds)'][step]}</label>
        {step===0?<div className="format-options" id="tuner">{formats.map((format,i)=><button aria-pressed={value===i} key={format} onClick={()=>change(i)}>{format}</button>)}</div>:<input id="tuner" aria-label={step===1?'Alphabet rotation':'Clock offset (seconds)'} type="range" min={0} max={limit-1} value={value} onChange={e=>change(Number(e.target.value))}/>}
        {step===1&&<div className="frequency" aria-label="Letter frequency of decoded candidate">{'ETAOINSHRDLU'.split('').map(letter=><div key={letter}><i style={{height:`${Math.max(2,output.split(letter).length*6-4)}px`}}/><span>{letter}</span></div>)}</div>}
        <span className="eyebrow">INPUT</span><code>{[files['note.b64'],expected[0],'0x14'][step]}</code>
        <span className="eyebrow">SIGNAL</span><output>{output}</output>
      </div>
    </div>
    <div className="maze-footer"><button aria-expanded={hint} onClick={()=>setHint(!hint)}> {hint?'Hide hint':'Show hint'}</button><button className="action" onClick={()=>{
      if(value!==[1,13,20][step]){setFeedback('Signal rejected. Adjust the setting and verify again.');return}
      setValue(0);setFeedback('');setHint(false);if(fx)sound('static');advance()
    }}>Verify signal <ArrowRight size={18}/></button></div>
    {hint&&<p>{cipherHints[step]}</p>}{feedback&&<p className="signal" role="status">{feedback}</p>}
  </div>
}

const profiles=[{pitch:.84,rate:.86},{pitch:1.19,rate:1.05},{pitch:.77,rate:1.01},{pitch:1.27,rate:.94},{pitch:.67,rate:.94},{pitch:1.05,rate:.83}]
export function Interview({name,index,script,fx,transcript}:{name:string;index:number;script:string;fx:boolean;transcript:React.ReactNode}) {
  const [show,setShow]=useState(false)
  const [state,setState]=useState<'idle'|'playing'|'paused'>('idle')
  const [message,setMessage]=useState('')
  const utterance=useRef<SpeechSynthesisUtterance|null>(null)
  const fallback=useRef<HTMLAudioElement>(null)
  const useRecording=useRef(false)
  useEffect(()=>()=>{if(utterance.current){utterance.current=null;window.speechSynthesis?.cancel()}},[])
  function playRecording(){
    const player=fallback.current
    if(!player)return
    useRecording.current=true
    setState('playing')
    void player.play().catch(()=>{setState('idle');setMessage('Playback is unavailable. Open the transcript.')})
  }
  function play(){
    const engine=window.speechSynthesis
    if(state==='playing'){
      if(useRecording.current)fallback.current?.pause()
      else engine.pause()
      setState('paused')
      return
    }
    if(state==='paused'){
      if(useRecording.current)playRecording()
      else {engine.resume();setState('playing')}
      return
    }
    setMessage('')
    if(fx)sound('static')
    const voices=engine?.getVoices().filter(voice=>voice.lang.startsWith('en'))??[]
    if(!voices.length||!window.SpeechSynthesisUtterance){playRecording();return}
    useRecording.current=false
    engine.cancel()
    const spoken=new SpeechSynthesisUtterance(script.replace(/RBT-7/g,'R B T seven').replace(/19:42/g,'nineteen forty-two'))
    utterance.current=spoken
    spoken.voice=voices[index%voices.length]
    spoken.lang=spoken.voice.lang
    Object.assign(spoken,profiles[index])
    spoken.onend=()=>{if(utterance.current===spoken){utterance.current=null;setState('idle')}}
    spoken.onerror=()=>{if(utterance.current===spoken){utterance.current=null;playRecording()}}
    setState('playing')
    engine.speak(spoken)
  }
  return <div className="player"><audio ref={fallback} src={`${import.meta.env.BASE_URL}interviews/${index+1}.mp3`} preload="none" onEnded={()=>setState('idle')}/><span className="eyebrow">INTERVIEW TAPE / 0{index+1}</span><h2>{name}</h2>
    <div className="player-controls"><button className="round-play" aria-label={state==='playing'?'Pause interview':state==='paused'?'Resume interview':'Play interview'} onClick={play}>{state==='playing'?<Pause size={22}/>:<Play size={22}/>}</button>
      <div className={'wave '+(state==='playing'?'playing':'')} aria-hidden="true">{Array.from({length:49},(_,i)=><i key={i} style={{height:`${12+((i*37+i*i*9)%87)}%`,animationDelay:`${i*-27}ms`}}/>)}</div></div>
    <button className="transcript-toggle" aria-expanded={show} onClick={()=>setShow(!show)}>{show?'Hide transcript':'Show transcript'}</button>
    {message&&<p className="signal" role="status">{message}</p>}
    {show&&<div className="transcript">{transcript}</div>}
  </div>
}
