import { createContext, lazy, Suspense, useContext, useEffect, useRef, useState } from 'react'
import { createRoot } from "react-dom/client"
import { Activity, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronRight, Clock, Crosshair, Fingerprint, FlaskConical, LockKeyhole, Network, Pin, Radio, Shield, TerminalSquare, Volume2, VolumeX, X } from 'lucide-react'
import { evidence, suspects, timeline } from './case'
import type { EvidenceId } from './case'
import { annotations, first, mixed, zero } from './english'
import { execute } from './terminal'
import { Cipher, Interview, Maze, roomTone, sound } from './interaction'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import './style.css'

const Scene = lazy(() => import('./scene').then(module => ({default:module.Scene})))

const chapters=[
  {title:'Incident',heading:'The exam files are gone.',Icon:Activity},
  {title:'Network vault',heading:'Follow the wire.',Icon:Network},
  {title:'Signal desk',heading:'Read the raw signal.',Icon:TerminalSquare},
  {title:'Forensics lab',heading:'Tune the recovered signal.',Icon:FlaskConical},
  {title:'Interrogations',heading:'Everyone has a story.',Icon:Fingerprint},
  {title:'Verdict',heading:'Make the case.',Icon:Shield},
]
const storageKey='operation-blackout.case017.v1'
type Session={stage:number;english:boolean;pins:EvidenceId[];solved:number;visited:number[];accused:string;proof:EvidenceId[];verdict:boolean;maze:boolean;logs:string[]}
const initial:Session={stage:0,english:false,pins:[],solved:0,visited:[0],accused:'',proof:[],verdict:false,maze:false,logs:[]}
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
      onPointerEnter={e=>{if(e.pointerType==='mouse')lens.open(part,e.currentTarget)}}
      onPointerLeave={lens.leave} onClick={e=>lens.open(part,e.currentTarget,true)}>{part}</button>:part)
}

type PinProps={pins:EvidenceId[];pin:(id:EvidenceId)=>void}
function PinButton({id,pins,pin,disabled=false}:PinProps&{id:EvidenceId;disabled?:boolean}) {
  const active=pins.includes(id)
  return <button aria-pressed={active} disabled={disabled&&!active} className="pin-button" onClick={()=>pin(id)}>{active?<Check size={17}/>:<Pin size={17}/>} {active?'Pinned':'Pin exhibit'}</button>
}

function Blueprint(){
  return <svg className="blueprint" viewBox="0 0 490 350" aria-hidden="true">
    <defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="currentColor" opacity=".25"/></pattern></defs>
    <rect x="1" y="1" width="488" height="348" fill="url(#grid)" stroke="currentColor" opacity=".5"/>
    <g fill="#132321" stroke="currentColor" strokeWidth="1.2"><path d="M42 120H153V179H189V106H312V148H373V102H442V265H330V223H293V268H160V224H42Z"/><path d="M153 120V163M153 188V224M189 180H218M268 180H373M330 148V191M373 180V265M218 106V150M218 207V268M293 223V192M407 102V149"/></g>
    <g fill="none" stroke="#93eac5" strokeWidth="2"><path className="pulse-route" d="M91 202H244V172H347V233H408"/><circle cx="91" cy="202" r="5"/><circle cx="244" cy="172" r="6"/></g>
    <g fill="none" stroke="#ed8a68"><circle cx="408" cy="233" r="24"/><circle cx="408" cy="233" r="12"/><path d="M373 233h70m-35-35v70"/></g>
    <g fill="currentColor" fontSize="11" fontFamily="monospace"><text x="51" y="145">MEDIA / M-07</text><text x="228" y="133">SW-CORE</text><text x="350" y="305">EXAM-01 / 99</text><text x="21" y="30">CHG-71</text><text x="21" y="325">19:42:24 UTC</text></g>
  </svg>
}

const moments=[timeline[0],timeline[2],timeline[3],timeline[5],timeline[6],timeline[8]]
function Incident(props:PinProps){
  const [index,setIndex]=useState(2)
  const event=moments[index]
  return <>
    <div className="opening">
      <div><span className="eyebrow danger"><i/> CASE 017 / ACTIVE INCIDENT</span><h1>Operation<br/><em>Blackout</em></h1>
        <p><Ink text="It all began when... the team opened a maintenance window. The national Olympiad and final exam files had been sealed on EXAM-01."/></p>
        <p><Ink text="Little did they know that a time-stamped badge scan would send them after the wrong person."/></p>
      </div>
      <Blueprint/>
    </div>
    <div className="timeline-section">
      <div className="section-head"><div><span className="eyebrow">UTC + DEVICE CLOCKS</span><h2>Reconstruct the incident</h2></div><Clock size={22}/></div>
      <div className="timeline">{moments.map(([time,source],i)=><button key={time} aria-pressed={i===index} onClick={()=>setIndex(i)}><i/><strong>{time}</strong><span>{source}</span></button>)}</div>
      <div className="event-readout"><div><span className="eyebrow">{event[1]} / {event[3]}</span><p>{event[2]}</p></div><strong>{event[0]}</strong></div>
    </div>
    <div className="paper quick-evidence"><div className="section-head"><h2>Two clocks. One badge.</h2><PinButton {...props} id="clock"/></div><div className="clock-pair"><div><span>M-LAB DISPLAY</span><strong>19:42:27</strong></div><ArrowRight size={24}/><div><span>REFERENCE UTC</span><strong>19:42:47</strong></div></div>
      <p><Ink text={first}/></p><details><summary>Reporter’s notes</summary><p><Ink text="Not only did the relay record the flow, but the switch kept a copy. A catastrophic leak could disqualify every candidate."/></p><p><Ink text="We’ll look into what turned out to be a scheduled camera outage."/></p></details>
    </div>
  </>
}

function Vault({maze,finish,fx,...props}:PinProps&{maze:boolean;finish:()=>void;fx:boolean}){
  const [tab,setTab]=useState('scene')
  return <>
    <div className="tabs"><button aria-pressed={tab==='scene'} onClick={()=>setTab('scene')}><Network size={18}/> 3D campus</button><button aria-pressed={tab==='maze'} onClick={()=>setTab('maze')}><Crosshair size={18}/> Firewall maze {maze&&<Check size={16}/>}</button></div>
    {tab==='scene'?<div className="instrument"><Scene model="vault"/></div>:<div className="instrument"><Maze done={maze} finish={finish} fx={fx}/></div>}
    <div className="paper quick-evidence"><div className="section-head"><h2>The maintenance path</h2><PinButton {...props} id="route" disabled={!maze}/></div><p><Ink text={zero}/></p>
      <details><summary>Engineering notes</summary><p><Ink text="The groundbreaking, fault-tolerant design kept its legacy badge reader, an inefficient bottleneck. The supplier promised a seamless, state-of-the-art handover."/></p><p><Ink text="An open-source collector uses multi-threading for real-time capture. The front-end team changed the user-interface layout so volunteers can troubleshoot faults."/></p></details>
    </div>
  </>
}

const commands=[
  {id:'ntp',label:'Scan NTP',command:'grep NTP syslog'},
  {id:'arp',label:'Inspect ARP',command:'arp -a'},
  {id:'flow',label:'Trace B017',command:'cat pcap.txt'},
  {id:'auth',label:'Verify Signature',command:'cat auth.log'},
  {id:'acl',label:'Read Firewall',command:'cat firewall.rules'},
  {id:'rfid',label:'Read Badge Scans',command:'grep EV-14 syslog'},
  {id:'note',label:'Recover Envelope',command:'cat note.b64'},
]
function SignalDesk({logs,record,fx,...props}:PinProps&{logs:string[];record:(id:string)=>void;fx:boolean}){
  const [current,setCurrent]=useState('ntp')
  const [seen,setSeen]=useState(false)
  const cmd=commands.find(c=>c.id===current)??commands[0]
  return <>
    <div className="instrument console">
      <div className="section-head"><span className="eyebrow"><Radio size={16}/> CASE ARCHIVE / OFFLINE REPLAY</span><span className="chip">{logs.length}/{commands.length} OPENED</span></div>
      <div className="command-chips">{commands.map(c=><button aria-pressed={seen&&current===c.id} key={c.id} onClick={()=>{setCurrent(c.id);setSeen(true);record(c.id);if(fx)sound()}}>{logs.includes(c.id)?<Check size={15}/>:<ChevronRight size={15}/>} {c.label}</button>)}</div>
      <div className="console-view" aria-live="polite">{seen?<><code>&gt; {cmd.command}</code><pre>{execute(cmd.command)}</pre></>:<p>Tap a command chip to inspect its archived record.</p>}</div>
    </div>
    <div className="paper quick-evidence"><div className="section-head"><h2>Same size. Different direction.</h2><PinButton {...props} id="signature" disabled={!logs.includes('flow')||!logs.includes('auth')}/></div><p><Ink text="It was the direction of the traffic that separated the two transfers."/></p><p><Ink text="The supplier called the log tamper-proof. The author of the unsigned handoff must have reused the reader’s display time."/></p></div>
  </>
}

const specimens=[{id:'badge',label:'EV-14 badge'},{id:'key',label:'RBT-7 key'},{id:'camera',label:'CAM-02 camera'}] as const
function Bench(){
  const [model,setModel]=useState<typeof specimens[number]['id']>('badge')
  return <div className="instrument bench"><div className="tabs">{specimens.map(s=><button key={s.id} aria-pressed={model===s.id} onClick={()=>setModel(s.id)}>{s.label}</button>)}</div><Scene key={model} model={model}/></div>
}
function Lab({solved,advance,fx,...props}:PinProps&{solved:number;advance:()=>void;fx:boolean}){
  return <>
    <div className="lab-grid"><div className="instrument"><Cipher step={solved} advance={advance} fx={fx}/></div><Bench/></div>
    <div className="paper quick-evidence"><div className="section-head"><h2>The recovered note</h2><PinButton {...props} id="forgery" disabled={solved<3}/></div>
      <p><Ink text="Unexpectedly... we came across a clandestine note in the archive."/></p>
      {solved===3&&<p>B017 named M-LAB and a +20s correction. The signed custody annex is open.</p>}</div>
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
function Dossiers({solved,fx,...props}:PinProps&{solved:number;fx:boolean}){
  const [selected,setSelected]=useState(0)
  const suspect=suspects[selected]
  const locked=selected===4&&solved<3
  return <>
    <div className="suspect-strip">{suspects.map((s,i)=><button className="suspect-tile" key={s.name} aria-pressed={selected===i} onClick={()=>{setSelected(i);if(fx)sound()}}><span>0{i+1}</span><strong>{s.name}</strong><small>{s.role}</small></button>)}</div>
    <div className="interview-grid">
      <div className="instrument"><Interview key={suspect.name} name={suspect.name} index={selected} script={suspect.alibi+' '+interviewExtras[selected]} fx={fx} transcript={<><p><Ink text={suspect.alibi}/></p><p><Ink text={interviewExtras[selected]}/></p></>}/></div>
      <div className="paper quick-evidence dossier"><div className="section-head"><h2>Cross-check</h2>{locked?<LockKeyhole size={20}/>:<Fingerprint size={20}/>}</div>
        <span className="eyebrow"><Ink text={suspect.traits}/></span><p>{locked?'Verify the clock correction to open the custody annex.':checks[selected]}</p>
        <details><summary>Device & possible motive</summary><p className="mono">{suspect.ip} / {suspect.port}<br/>{suspect.mac}</p><p><Ink text={suspect.motive}/></p></details>
        {selected===0&&<><p><Ink text="Ethan couldn’t have crossed the campus in two seconds."/></p><PinButton {...props} id="badge"/></>}
        {selected===4&&<PinButton {...props} id="custody" disabled={locked}/>}
      </div>
    </div>
  </>
}

function Verdict({session,update}: {session:Session;update:(change:Partial<Session>)=>void}){
  const correct=session.accused==='Tariq Alimov'&&session.proof.includes('signature')&&session.proof.includes('custody')
  const ethan=session.accused==='Ethan Vale'
  return <>
    <div className="paper quick-evidence"><h2>Who moved the exam files?</h2><p><Ink text="Looking back... which claim survives when the records are cross-referenced? File a data-driven verdict with two independent exhibits."/></p>
      <div className="suspect-strip">{suspects.map(s=><button key={s.name} aria-pressed={session.accused===s.name} onClick={()=>update({accused:s.name,verdict:false})}>{s.name}</button>)}</div>
    </div>
    <div className="instrument verdict-proof"><div className="section-head"><h2>Two decisive exhibits</h2><span className="chip">{session.proof.length} / 2</span></div>
      {session.pins.length===0&&<p>Pin exhibits as you investigate. They will appear here.</p>}
      <div className="proof-grid">{evidence.filter(e=>session.pins.includes(e.id)).map(e=><button key={e.id} aria-pressed={session.proof.includes(e.id)} disabled={session.proof.length===2&&!session.proof.includes(e.id)} onClick={()=>update({proof:session.proof.includes(e.id)?session.proof.filter(id=>id!==e.id):[...session.proof,e.id],verdict:false})}><span className="eyebrow">{e.source}</span><strong>{e.name}</strong><small>{e.detail}</small></button>)}</div>
      <button className="action" disabled={!session.accused||session.proof.length!==2||session.solved<3} onClick={()=>update({verdict:true})}>File verdict <ArrowRight size={19}/></button>
      {session.solved<3&&<p className="signal">Finish the decoder before filing.</p>}
    </div>
    {session.verdict&&<div className={'paper quick-evidence decision '+(correct?'upheld':'')} role="status"><span className="eyebrow">BOARD DECISION</span><h2>{correct?'Verdict upheld.':ethan?'Accusation dismissed.':'Inquiry reopened.'}</h2>
      <p><Ink text={correct?'In the end, this resulted in... a corrected report and a replacement exam. The independent K91 record made the B017 link to Tariq irrefutable.':ethan?mixed:'Link the outbound bytes to a credential, then independently prove who controlled it.'}/></p>
      {correct&&<p><Ink text="The supplier called its reader revolutionary. The school asked for fail-safe clock checks instead."/></p>}
      {ethan&&<p>The badge scans are two seconds apart. Check the distance and the sound desk recording.</p>}
    </div>}
  </>
}

type Lens={token:string;x:number;y:number;sticky:boolean}
function App(){
  const [session,setSession]=useState(load)
  const live=useRef(session)
  const [fx,setFx]=useState(false)
  const [lens,setLens]=useState<Lens|null>(null)
  const timeout=useRef(0)
  const [saveError,setSaveError]=useState(false)
  const chapter=chapters[session.stage]??chapters[0]
  useEffect(()=>()=>{
    clearTimeout(timeout.current)
    roomTone(false)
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
    if(fx)sound()
    update({stage,visited:[...new Set([...live.current.visited,stage])]})
    window.scrollTo(0,0)
  }
  function pin(id:EvidenceId){
    const current=live.current
    if(fx)sound()
    update(current.pins.includes(id)?
      {pins:current.pins.filter(p=>p!==id),proof:current.proof.filter(p=>p!==id),verdict:false}:
      {pins:[...current.pins,id]})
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
      <div className="mast-actions"><button title="Toggle room tone and interface sounds" aria-label="Sound effects" aria-pressed={fx} onClick={()=>{roomTone(!fx);setFx(!fx);if(!fx)sound()}}>{fx?<Volume2 size={20}/>:<VolumeX size={20}/>}</button><button aria-pressed={session.english} onClick={()=>{setLens(null);update({english:!session.english})}}><BookOpen size={18}/> English Focus</button></div>
    </div></header>
    <main className="frame">
      <nav className="chapter-strip" aria-label="Investigation stages">{chapters.map(({title,Icon},i)=><button aria-current={i===session.stage?'step':undefined} onClick={()=>go(i)} key={title}><span><Icon size={19}/> <small>0{i+1}</small></span><strong>{title}</strong></button>)}</nav>
      {saveError&&<p role="status">Browser storage is unavailable. Keep this tab open to retain progress.</p>}
      {session.english&&<div className="english-key"><span><BookOpen size={16}/> Teacher Mode</span><span className="grammar">Grammar</span><span className="vocab">Vocabulary</span><span className="compound">Compounds</span><span className="story">Storytelling</span></div>}
      <div className="stage" key={session.stage}><Suspense fallback={<p role="status">Loading 3D exhibits…</p>}>
        {session.stage!==0&&<div className="chapter-head"><span className="eyebrow">CASE 017 / 0{session.stage+1} {chapter.title.toUpperCase()}</span><h1>{chapter.heading}</h1></div>}
        {session.stage===0&&<Incident {...pins}/>}
        {session.stage===1&&<Vault {...pins} maze={session.maze} finish={()=>update({maze:true})} fx={fx}/>}
        {session.stage===2&&<SignalDesk {...pins} logs={session.logs} fx={fx} record={id=>update({logs:[...new Set([...live.current.logs,id])]})}/>}
        {session.stage===3&&<Lab {...pins} solved={session.solved} advance={()=>update({solved:Math.min(3,live.current.solved+1)})} fx={fx}/>}
        {session.stage===4&&<Dossiers {...pins} solved={session.solved} fx={fx}/>}
        {session.stage===5&&<Verdict session={session} update={update}/>}
      </Suspense></div>
      <footer className="case-footer"><div>{session.stage>0&&<button onClick={()=>go(session.stage-1)}><ArrowLeft size={18}/> Previous</button>}</div><button onClick={()=>go(5)}><Pin size={18}/> {session.pins.length} pinned</button><div>{session.stage<5&&<button className="action" onClick={()=>go(session.stage+1)}>Next stage <ArrowRight size={18}/></button>}</div></footer>
    </main>
    {lens&&item&&<aside aria-label="Forensic Linguistic Card" className="lens" style={{left:lens.x,top:lens.y}} onPointerEnter={()=>clearTimeout(timeout.current)} onPointerLeave={annotationsApi.leave}>
      <div className="section-head"><span className={'eyebrow '+item.tone}>{item.category}</span><button aria-label="Close annotation" onClick={()=>setLens(null)}><X size={17}/></button></div>
      <strong>{lens.token}</strong><p>{item.meaning}</p><small>{item.source}</small>
      <button className="pronounce" onClick={()=>{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const u=new SpeechSynthesisUtterance(lens.token);u.lang='en-GB';u.rate=.83;window.speechSynthesis.speak(u)}}}><AudioLines size={17}/> Hear pronunciation</button>
    </aside>}
  </Language.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
