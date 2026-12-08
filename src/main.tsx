import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from "react-dom/client"
import { Activity, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, Clock, Crosshair, Fingerprint, FlaskConical, LockKeyhole, Network, Pin, Shield, TerminalSquare, Volume2, VolumeX, X } from 'lucide-react'
import { evidence, suspects, timeline } from './case'
import type { EvidenceId } from './case'
import { annotations, first, mixed, zero } from './english'
import { Interview } from './interaction'
import { musicModes, setAmbientMusic } from './ambient'
import type { MusicMode } from './ambient'
import { AccessTable, Campus, CipherDesk, ClockSync, Comparison } from './records'
import { SelectionTranslator } from './translate'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './style.css'

const chapters=[
  {title:'Incident',heading:'Operation Blackout',objective:'Align the two clocks, then compare when the badge was scanned.',Icon:Activity},
  {title:'Campus map',heading:'Campus security',objective:'Inspect the rooms and run the maintenance packet trace.',Icon:Network},
  {title:'Signal desk',heading:'Signal & log desk',objective:'Compare both transfers and verify the signed job manifest.',Icon:TerminalSquare},
  {title:'Cipher lab',heading:'Cipher & custody lab',objective:'Decode the message in three steps to unlock the custody log.',Icon:FlaskConical},
  {title:'Suspects',heading:'Suspect interviews',objective:'Listen to the interviews and cross-check the alibis.',Icon:Fingerprint},
  {title:'Verdict',heading:'Evidence board',objective:'Choose a suspect and assign two independent exhibits before filing.',Icon:Shield},
]
const storageKey='operation-blackout.case017.v1'
type Session={stage:number;english:boolean;pins:EvidenceId[];solved:number;visited:number[];accused:string;proof:(EvidenceId|null)[];verdict:boolean;trace:boolean;offset:number;logs:string[]}
const initial:Session={stage:0,english:false,pins:[],solved:0,visited:[0],accused:'',proof:[],verdict:false,trace:false,offset:0,logs:[]}
function load():Session {
  try{return {...initial,...JSON.parse(localStorage.getItem(storageKey)||'null')}}
  catch{return initial}
}

type LensApi={open:(token:string,target:HTMLElement,sticky?:boolean)=>void;leave:()=>void}
const Language=createContext<LensApi|null>(null)
const tokens=Object.keys(annotations).sort((a,b)=>b.length-a.length)
const pattern=new RegExp('(' + tokens.map(token=>token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|') + ')(?![\\w-])','g')
function Ink({text}:{text:string}) {
  const lens=useContext(Language)
  if(!lens)return text
  return text.split(pattern).map((part,i)=>Object.hasOwn(annotations,part)?
    <button type="button" className={'ink '+annotations[part].tone} key={i}
      onPointerEnter={e=>{if(e.pointerType==='mouse'&&!window.getSelection()?.toString().trim())lens.open(part,e.currentTarget)}}
      onPointerLeave={lens.leave} onClick={e=>{if(!window.getSelection()?.toString().trim())lens.open(part,e.currentTarget,true)}}>{part}</button>:part)
}

type PinProps={pins:EvidenceId[];pin:(id:EvidenceId)=>void}
function PinButton({id,pins,pin,disabled=false}:PinProps&{id:EvidenceId;disabled?:boolean}) {
  const active=pins.includes(id)
  return <button aria-pressed={active} disabled={disabled&&!active} className="pin-button" onClick={()=>pin(id)}>{active?<Check size={17}/>:<Pin size={17}/>} {active?'Pinned':'Pin exhibit'}</button>
}

const moments=[timeline[0],timeline[2],timeline[3],timeline[5],timeline[6],timeline[8]]
function Incident({offset,change,...props}:PinProps&{offset:number;change:(value:number)=>void}){
  const [index,setIndex]=useState(2)
  const event=moments[index]
  return <div className="workspace-grid incident-grid">
    <div className="column">
      <section className="paper incident-brief">
        <div className="brief-heading"><span className="eyebrow">Incident report</span><span className="tag"><i/> Open investigation</span></div>
        <h2>The exam files are gone.</h2>
        <p><Ink text="It all began when... the team opened a maintenance window. The national Olympiad and final exam files had been sealed on EXAM-01."/></p>
        <p><Ink text="Little did they know that a time-stamped badge scan would send them after the wrong person."/></p>
        <div className="brief-fields"><div><span>Maintenance window</span><strong>19:40–19:45 UTC</strong></div><div><span>Restricted server</span><strong>EXAM-01 / VLAN 99</strong></div><div><span>Transfer reference</span><strong>B017</strong></div></div>
      </section>
      <section className="instrument board-panel">
        <div className="section-head"><div><span className="eyebrow">Device and reference clocks</span><h2>Incident timeline</h2></div><Clock size={20}/></div>
        <div className="timeline">{moments.map(([time,source],i)=><button key={time} aria-pressed={i===index} onClick={()=>setIndex(i)}><strong>{time}</strong><span>{source}</span></button>)}</div>
        <div className="event-readout" aria-live="polite"><span className="chip">{event[3]}</span><p>{event[2]}</p></div>
      </section>
    </div>
    <div className="column">
      <ClockSync offset={offset} change={change}><PinButton {...props} id="clock" disabled={offset!==20}/></ClockSync>
      <section className="instrument board-panel">
        <div className="section-head"><h2>Badge access</h2><span className="chip">EV-14</span></div>
        <AccessTable/>
        <p><Ink text={first}/></p>
        <details><summary>Reporter’s notes</summary><p><Ink text="Not only did the relay record the flow, but the switch kept a copy. A catastrophic leak could disqualify every candidate."/></p><p><Ink text="We’ll look into what turned out to be a scheduled camera outage."/></p></details>
      </section>
    </div>
  </div>
}

function Vault({trace,run,...props}:PinProps&{trace:boolean;run:()=>void}){
  return <Campus trace={trace} run={run}>
    <div className="route-note"><p><Ink text={zero}/></p><PinButton {...props} id="route" disabled={!trace}/></div>
    <details><summary>Engineering notes</summary><p><Ink text="The groundbreaking, fault-tolerant design kept its legacy badge reader, an inefficient bottleneck. The supplier promised a seamless, state-of-the-art handover."/></p><p><Ink text="An open-source collector uses multi-threading for real-time capture. The front-end team changed the user-interface layout so volunteers can troubleshoot faults."/></p></details>
  </Campus>
}

const commands=[
  {id:'ntp',label:'Scan NTP'},
  {id:'arp',label:'Inspect ARP'},
  {id:'flow',label:'Compare B017 vs G029'},
  {id:'auth',label:'Verify Digital Signature'},
  {id:'rfid',label:'Read Badge Scans'},
]
function SignalDesk({logs,record,...props}:PinProps&{logs:string[];record:(id:string)=>void}){
  const [current,setCurrent]=useState('')
  return <>
    <section className="instrument board-panel">
      <div className="section-head"><h2>Compare records</h2><span className="chip">{commands.filter(c=>logs.includes(c.id)).length} / {commands.length} opened</span></div>
      <div className="command-chips">{commands.map(c=><button aria-pressed={current===c.id} key={c.id} onClick={()=>{setCurrent(c.id);record(c.id)}}>{logs.includes(c.id)&&<Check size={15}/>} {c.label}</button>)}</div>
      <div aria-live="polite"><Comparison record={current}/></div>
    </section>
    <div className="paper quick-evidence"><div className="section-head"><h2>Same size. Different direction.</h2><PinButton {...props} id="signature" disabled={!logs.includes('flow')||!logs.includes('auth')}/></div><p><Ink text="It was the direction of the traffic that separated the two transfers."/></p><p><Ink text="The supplier called the log tamper-proof. The author of the unsigned handoff must have reused the reader’s display time."/></p></div>
  </>
}

function Lab({solved,advance,...props}:PinProps&{solved:number;advance:()=>void}){
  return <>
    <CipherDesk solved={solved} advance={advance}/>
    <div className="paper quick-evidence"><div className="section-head"><h2>The recovered handoff</h2><PinButton {...props} id="forgery" disabled={solved<3}/></div>
      <p><Ink text="Unexpectedly... we came across a clandestine note in the archive."/></p>
      {solved===3&&<p>B017 named M-LAB and a +20s correction. The custody log is open.</p>}
      {solved===3&&<PinButton {...props} id="custody"/>}
    </div>
  </>
}

const checks=[
  'AUD scan 19:42:12Z. Recorded reply 19:42:15Z. Cue sheet signed 19:42:16Z. The lab is at least 95 seconds away.',
  'The signed publishing receipt places Maya on S-12 at 19:42:21. Her key is absent from exam authentication.',
  'The controller logged read-only diagnostics. CHG-71 already allowed the maintenance route.',
  'LIB-02 last saw Noor at 19:40:58Z. The MAC later appeared on wired M-07 while the lease still named RBT-7.',
  'RBT-7 checkout 19:41:47Z. Tariq’s fingerprint authorized K91 at 19:42:17Z. Key returned 19:43:03Z.',
  'The tablet ran 72 seconds fast. Its 13,824-byte transfer was G029, an inbound timetable download.',
]
const interviewExtras=[
  'Had it not been for... the sound desk recording, I couldn’t have proved I was there.',
  'I didn’t make up the upload. The editor can account for it.',
  'The legacy switch has been on my replacement list all term.',
  'That address rings a bell. But I left campus before the maintenance window.',
  'I wanted them to look into the deadline change. My team had missed it.',
  'Looking back... I should have checked the tablet against the wall clock.',
]
function Dossiers({solved,...props}:PinProps&{solved:number}){
  const [selected,setSelected]=useState(0)
  const suspect=suspects[selected]
  const locked=selected===4&&solved<3
  return <>
    <div className="suspect-strip">{suspects.map((s,i)=><button className="suspect-tile" key={s.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span>0{i+1}</span><strong>{s.name}</strong><small>{s.role}</small></button>)}</div>
    <div className="interview-grid">
      <div className="instrument"><Interview key={suspect.name} name={suspect.name} index={selected} script={suspect.alibi+' '+interviewExtras[selected]} transcript={<><p><Ink text={suspect.alibi}/></p><p><Ink text={interviewExtras[selected]}/></p></>}/></div>
      <div className="paper quick-evidence dossier"><div className="section-head"><h2>Cross-check</h2>{locked?<LockKeyhole size={20}/>:<Fingerprint size={20}/>}</div>
        <span className="eyebrow"><Ink text={suspect.traits}/></span><p>{locked?'Verify the clock correction to open the custody annex.':checks[selected]}</p>
        <details><summary>Device & possible motive</summary><p className="mono">{suspect.ip} / {suspect.port}<br/>{suspect.mac}</p><p><Ink text={suspect.motive}/></p></details>
        {selected===0&&<><p><Ink text="Ethan couldn’t have crossed the campus in two seconds."/></p><PinButton {...props} id="badge"/></>}
        {selected===4&&<PinButton {...props} id="custody" disabled={locked}/>}
      </div>
    </div>
  </>
}

function VerdictDecision({correct,ethan}:{correct:boolean;ethan:boolean}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{dialog.current?.showModal()},[])
  return <>
    <button className="pin-button" onClick={()=>dialog.current?.showModal()}>View board decision</button>
    <dialog ref={dialog} className={'decision-dialog '+(correct?'upheld':'')} aria-labelledby="decision-heading">
      <div className="section-head"><span className="eyebrow"><Shield size={17}/> Case 017 / Board decision</span><button aria-label="Close decision" onClick={()=>dialog.current?.close()}><X size={19}/></button></div>
      <h2 id="decision-heading">{correct?'Verdict upheld.':ethan?'Accusation dismissed.':'Inquiry reopened.'}</h2>
      <p><Ink text={correct?'In the end, this resulted in... a corrected report and a replacement exam. The independent K91 record made the B017 link to Tariq irrefutable.':ethan?mixed:'Link the outbound bytes to a credential, then independently prove who controlled it.'}/></p>
      {correct&&<p><Ink text="The supplier called its reader revolutionary. The school asked for fail-safe clock checks instead."/></p>}
      {ethan&&<p>The badge scans are two seconds apart. Check the distance and the sound desk recording.</p>}
      <button className="action" onClick={()=>dialog.current?.close()}>Return to evidence board <ArrowRight size={16}/></button>
    </dialog>
  </>
}

function Verdict({session,update}: {session:Session;update:(change:Partial<Session>)=>void}){
  const correct=session.accused==='Tariq Alimov'&&session.proof.includes('signature')&&session.proof.includes('custody')
  const ethan=session.accused==='Ethan Vale'
  const proofCount=session.proof.filter(Boolean).length
  function place(id:EvidenceId,index?:number){
    if(!session.pins.includes(id))return
    const next=[session.proof[0]??null,session.proof[1]??null]
    const prior=next.indexOf(id)
    if(index===undefined){
      if(prior>=0)next[prior]=null
      else {
        const vacant=next.indexOf(null)
        if(vacant<0)return
        next[vacant]=id
      }
    }else {
      if(prior>=0)next[prior]=next[index]
      next[index]=id
    }
    update({proof:next,verdict:false})
  }
  return <>
    <div className="paper quick-evidence"><h2>Who moved the exam files?</h2><p><Ink text="Looking back... which claim survives when the records are cross-referenced? File a data-driven verdict with two independent exhibits."/></p>
      <div className="suspect-strip">{suspects.map(s=><button key={s.name} aria-pressed={session.accused===s.name} onClick={()=>update({accused:s.name,verdict:false})}>{s.name}</button>)}</div>
    </div>
    <div className="instrument verdict-proof"><div className="section-head"><h2>Two decisive exhibits</h2><span className="chip">{proofCount} / 2</span></div>
      {session.pins.length===0&&<p>Pin exhibits as you investigate. They will appear here.</p>}
      <div className="evidence-slots">{[0,1].map(i=>{
        const exhibit=evidence.find(e=>e.id===session.proof[i])
        return <div key={i} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();place(e.dataTransfer.getData('application/x-case-exhibit') as EvidenceId,i)}}>
          <span className="eyebrow">Evidence slot {i+1}</span>
          {exhibit?<><strong>{exhibit.name}</strong><button aria-label={`Remove ${exhibit.name}`} onClick={()=>place(exhibit.id)}><X size={17}/></button></>:<p>Drag an exhibit here or tap it below.</p>}
        </div>
      })}</div>
      <div className="proof-grid">{evidence.filter(e=>session.pins.includes(e.id)).map(e=><button key={e.id} type="button" draggable aria-pressed={session.proof.includes(e.id)} aria-disabled={proofCount===2&&!session.proof.includes(e.id)} onDragStart={event=>{event.dataTransfer.setData('application/x-case-exhibit',e.id);event.dataTransfer.effectAllowed='move'}} onClick={()=>place(e.id)}><span className="eyebrow">{e.source}</span><strong>{e.name}</strong><small>{e.detail}</small></button>)}</div>
      <button className="action" disabled={!session.accused||proofCount!==2||session.solved<3} onClick={()=>update({verdict:true})}>File verdict <ArrowRight size={19}/></button>
      {session.solved<3&&<p className="signal">Finish the decoder before filing.</p>}
    </div>
    {session.verdict&&<VerdictDecision key={session.accused+session.proof.join(',')} correct={correct} ethan={ethan}/>}
  </>
}

type Lens={token:string;x:number;y:number;sticky:boolean}
function App(){
  const [session,setSession]=useState(load)
  const live=useRef(session)
  const [musicOn,setMusicOn]=useState(false)
  const [musicMode,setMusicMode]=useState<MusicMode>('Peace')
  const musicRequested=useRef(false)
  const [lens,setLens]=useState<Lens|null>(null)
  const timeout=useRef(0)
  const [saveError,setSaveError]=useState(false)
  const chapter=chapters[session.stage]??chapters[0]
  useEffect(()=>()=>{
    clearTimeout(timeout.current)
    void setAmbientMusic(false)
  },[])
  useEffect(()=>{
    const dismiss=(event:KeyboardEvent)=>{if(event.key==='Escape')setLens(null)}
    window.addEventListener('keydown',dismiss)
    return ()=>window.removeEventListener('keydown',dismiss)
  },[])
  function update(change:Partial<Session>){
    const next={...live.current,...change}
    live.current=next
    setSession(next)
    try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{setSaveError(true)}
  }
  function go(stage:number){
    setLens(null)
    update({stage,visited:[...new Set([...live.current.visited,stage])]})
    window.scrollTo(0,0)
  }
  function pin(id:EvidenceId){
    const current=live.current
    update(current.pins.includes(id)?
      {pins:current.pins.filter(p=>p!==id),proof:current.proof.map(p=>p===id?null:p),verdict:false}:
      {pins:[...current.pins,id]})
  }
  function updateMusic(enabled:boolean,mode:MusicMode){
    musicRequested.current=enabled
    setMusicOn(enabled)
    void setAmbientMusic(enabled,mode).then(playing=>{
      if(enabled&&!playing&&musicRequested.current){
        musicRequested.current=false
        setMusicOn(false)
      }
    })
  }
  const annotationsApi:LensApi={
    open(token,target,sticky=false){
      clearTimeout(timeout.current)
      const rect=target.getBoundingClientRect()
      setLens(old=>old?.sticky&&!sticky?old:{token,sticky,x:Math.max(8,Math.min(rect.left,innerWidth-348)),y:Math.max(72,Math.min(rect.bottom+10,innerHeight-232))})
    },
    leave(){
      clearTimeout(timeout.current)
      timeout.current=window.setTimeout(()=>setLens(old=>old?.sticky?old:null),320)
    },
  }
  const item=lens?annotations[lens.token]:null
  const pins={pins:session.pins,pin}
  return <Language.Provider value={session.english?annotationsApi:null}>
    <header className="mast"><div className="frame mast-inner"><button className="brand" onClick={()=>go(0)}><span><Crosshair size={23}/></span><b>Decrypt The Truth<small>OPERATION BLACKOUT</small></b></button>
      <div className="mast-actions">
        <div className="music-controls">
          <button title={musicOn?'Mute music':'Unmute music'} aria-label="Ambient music" aria-pressed={musicOn} onClick={()=>updateMusic(!musicRequested.current,musicMode)}>
            {musicOn?<Volume2 size={20}/>:<VolumeX size={20}/>}
          </button>
          <div className="music-modes" role="group" aria-label="Music mode">
            {musicModes.map(mode=><button key={mode} aria-pressed={musicMode===mode} onClick={()=>{
              if(musicMode===mode)return
              setMusicMode(mode)
              if(musicRequested.current)updateMusic(true,mode)
            }}>{mode}</button>)}
          </div>
        </div>
        <button className="english-toggle" aria-label="English Focus" aria-pressed={session.english} onClick={()=>{setLens(null);update({english:!session.english})}}><BookOpen size={18}/><span>English Focus</span></button>
      </div>
    </div></header>
    <main className="frame">
      <nav className="chapter-strip" aria-label="Investigation stages">{chapters.map(({title,Icon},i)=><button aria-current={i===session.stage?'step':undefined} onClick={()=>go(i)} key={title}><span><Icon size={19}/> <small>0{i+1}</small></span><strong>{title}</strong></button>)}</nav>
      {saveError&&<p role="status">Browser storage is unavailable. Keep this tab open to retain progress.</p>}
      {session.english&&<div className="english-key"><span><BookOpen size={16}/> Teacher Mode</span><span className="grammar">Grammar</span><span className="vocab">Vocabulary</span><span className="compound">Compounds</span><span className="story">Storytelling</span></div>}
      <section className="objective" aria-label="Current Objective">
        <div><span>Current Objective</span><p>{chapter.objective}</p></div>
        <div className="objective-progress"><span>Step {session.stage+1} of 6</span><progress max={6} value={session.stage+1} aria-label="Current investigation step"/></div>
      </section>
      <div className="stage" key={session.stage}>
        <div className="chapter-head"><span className="eyebrow">Case 017 / {chapter.title}</span><h1>{chapter.heading}</h1></div>
        {session.stage===0&&<Incident {...pins} offset={session.offset} change={offset=>update({offset})}/>}
        {session.stage===1&&<Vault {...pins} trace={session.trace} run={()=>update({trace:true})}/>}
        {session.stage===2&&<SignalDesk {...pins} logs={session.logs} record={id=>update({logs:[...new Set([...live.current.logs,id])]})}/>}
        {session.stage===3&&<Lab {...pins} solved={session.solved} advance={()=>update({solved:Math.min(3,live.current.solved+1)})}/>}
        {session.stage===4&&<Dossiers {...pins} solved={session.solved}/>}
        {session.stage===5&&<Verdict session={session} update={update}/>}
      </div>
      <footer className="case-footer"><div>{session.stage>0&&<button onClick={()=>go(session.stage-1)}><ArrowLeft size={18}/> Previous</button>}</div><button onClick={()=>go(5)}><Pin size={18}/> {session.pins.length} pinned</button><div>{session.stage<5&&<button className="action" onClick={()=>go(session.stage+1)}>Next stage <ArrowRight size={18}/></button>}</div></footer>
    </main>
    <SelectionTranslator key={session.stage} stage={session.stage}/>
    {lens&&item&&createPortal(<aside aria-label="Forensic Linguistic Card" className="lens" style={{left:lens.x,top:lens.y}} onPointerEnter={()=>clearTimeout(timeout.current)} onPointerLeave={annotationsApi.leave}>
      <div className="section-head"><span className={'eyebrow '+item.tone}>{item.category}</span><button aria-label="Close annotation" onClick={()=>setLens(null)}><X size={17}/></button></div>
      <strong>{lens.token}</strong><p>{item.meaning}</p><small>{item.source}</small>
      <button className="pronounce" onClick={()=>{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const u=new SpeechSynthesisUtterance(lens.token);u.lang='en-GB';u.rate=.83;window.speechSynthesis.speak(u)}}}><AudioLines size={17}/> Hear pronunciation</button>
    </aside>,document.querySelector('dialog[open]') ?? document.body)}
  </Language.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
