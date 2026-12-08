import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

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
