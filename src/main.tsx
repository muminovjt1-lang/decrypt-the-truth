import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, ClipboardList, Crosshair, FileText, Fingerprint, FlaskConical, LockKeyhole, Network, Pin, Radio, Shield, TerminalSquare, X } from 'lucide-react'
import { cipherHints, cipherNames, evidence, expected, files, nodes, stages, suspects, timeline } from './case'
import type { EvidenceId } from './case'
import { annotations, first, zero } from './english'
import { execute } from './terminal'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import './style.css'

const stageIcons = [ClipboardList,Network,TerminalSquare,FlaskConical,Fingerprint,Pin]
const storageKey = 'operation-blackout.case017.v1'
type Session = {stage: number; english: boolean; pins: EvidenceId[]; solved: number; visited: number[]; accused: string; proof: EvidenceId[]; verdict: boolean; note: string}
const initial: Session = {stage:0,english:false,pins:[],solved:0,visited:[0],accused:'',proof:[],verdict:false,note:''}
function load(): Session {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    return saved ? {...initial,...saved} : initial
  } catch {
    return initial
  }
}

const Language = createContext<((token: string) => void) | null>(null)
const tokens = Object.keys(annotations).sort((a,b) => b.length-a.length)
const languagePattern = new RegExp('(' + tokens.map(token => token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|') + ')(?![\\w-])','g')
function Ink({text}: {text:string}) {
  const explain = useContext(Language)
  if (!explain) return text
  return text.split(languagePattern).map((part,index) => Object.hasOwn(annotations,part)
    ? <button type="button" className={'annotation '+annotations[part].tone} key={index} onClick={() => explain(part)}>{part}</button>
    : part)
}

function Sheet({children, className = ''}: {children:ReactNode;className?:string}) {
  return <section className={'sheet '+className}>{children}</section>
}

function Incident({pin,pins}: {pin:(id:EvidenceId)=>void;pins:EvidenceId[]}) {
  const [filter,setFilter] = useState(false)
  return <>
    <Sheet className="brief">
      <div className="brief-top"><span><FileText size={15}/> INCIDENT BRIEF</span><span>REF / EX-017</span></div>
      <h2>The exam files are gone.</h2>
      <p><Ink text="It all began when... the network team opened a scheduled maintenance window. The national Olympiad and final examination files had been sealed on the restricted exam server. Six people were in a position to know what happened next." /></p>
      <p><Ink text="Little did they know that a time-stamped handoff would send the investigation in the wrong direction. Your job is to look into the outbound transfer and establish which records can be trusted." /></p>
      <div className="brief-meta">
        <div><span>MAINTENANCE WINDOW</span><strong>19:40–19:45 UTC</strong></div>
        <div><span>RESTRICTED SEGMENT</span><strong>VLAN 99 / EXAM-01</strong></div>
        <div><span>PERSONS OF INTEREST</span><strong>06 identified</strong></div>
      </div>
    </Sheet>
    <section className="log-panel">
      <div className="panel-title"><div><Activity size={18}/><h2>Incident timeline</h2></div><button className={'control '+(filter?'active':'')} aria-pressed={filter} onClick={()=>setFilter(!filter)}>{filter?'Show all':'Flagged only'}</button></div>
      <p className="caption">Collector sequence. The clock column preserves the timestamp each source supplied.</p>
      <div className="scroll-table"><table><thead><tr><th>Source clock</th><th>Source</th><th>Event record</th><th>Flag</th></tr></thead><tbody>
        {timeline.filter(row=>!filter || ['Critical','Unverified','Review','Disruption'].includes(row[3])).map(([time,source,entry,status])=><tr key={time}><td className="mono">{time}</td><td className="source">{source}</td><td>{entry}</td><td><span className={'flag '+status.toLowerCase()}>{status}</span></td></tr>)}
      </tbody></table></div>
    </section>
    <Sheet><div className="panel-title"><div><Radio size={18}/><h2>Clock calibration</h2></div><PinButton id="clock" pin={pin} pins={pins}/></div>
      <p className="mono">M-LAB local 19:42:27 · reference 19:42:47Z</p>
      <p><Ink text={first}/></p>
      <p><Ink text="Not only did the relay record the flow, but an independent switch collector kept a copy. A catastrophic leak could disqualify every candidate. The camera outage turned out to have its own circuit record." /></p>
    </Sheet>
  </>
}

type PinProps = {pin:(id:EvidenceId)=>void;pins:EvidenceId[]}
function PinButton({id,pin,pins,blocked=false}:PinProps & {id:EvidenceId;blocked?:boolean}) {
  const pinned = pins.includes(id)
  return <button className={'control '+(pinned?'active':'')} disabled={blocked} aria-pressed={pinned} onClick={()=>pin(id)}>{pinned?<Check size={15}/>:<Pin size={15}/>} {pinned?'Pinned':'Pin evidence'}</button>
}

function Topology(props:PinProps) {
  const [selected,setSelected] = useState('SW-CORE')
  const node = nodes.find(n=>n.id===selected)
  const endpoint = suspects.find(s=>s.port===selected)
  const title = node?.id ?? endpoint?.port
  const drawNode = (id:string, label:string, kind='')=><button key={id} onClick={()=>setSelected(id)} aria-pressed={selected===id} className={'map-node '+kind}><span>{id}</span><small>{label}</small></button>
  return <>
    <section className="log-panel">
      <div className="panel-title"><div><Network size={19}/><h2>Captured network layout</h2></div><span className="kicker">CHG-71</span></div>
      <div className="network-map">
        {drawNode('EDGE-01','Core router')}
        <span className="wire"/>
        {drawNode('SW-CORE','Layer-3 switch')}
        <span className="wire"/>
        <div className="branches">{nodes.slice(2,6).map(n=><div className="branch" key={n.id}>
          {drawNode(n.id,n.role,n.id==='VLAN 99'?'restricted':'')}
          <span className="wire"/>
          {suspects.filter(s=>s.vlan===Number(n.id.slice(5))).map(s=>drawNode(s.port,s.name.split(' ')[0]))}
          {n.id==='VLAN 99' && drawNode('EXAM-01','Exam server','restricted')}
        </div>)}</div>
      </div>
    </section>
    <Sheet>
      <div className="panel-title"><div><Crosshair size={19}/><h2>{title}</h2></div><PinButton {...props} id="route" blocked={selected!=='VLAN 20' && selected!=='M-07' && selected!=='VLAN 99'}/></div>
      <dl className="facts"><div><dt>IP address</dt><dd>{node?.ip ?? endpoint?.ip}</dd></div><div><dt>MAC address</dt><dd>{node?.mac ?? endpoint?.mac}</dd></div><div><dt>Recorded services</dt><dd>{node?.ports ?? 'No inbound services observed'}</dd></div></dl>
      <p><Ink text={node?.note ?? (selected==='M-07'?'Lease client RBT-7 remained on the same switch port after the observed MAC changed.':selected==='GUEST-AP'?'Guest records show an inbound transfer and no path to EXAM-01.':'Endpoint listed in the archived device inventory.')}/></p>
    </Sheet>
    <Sheet><h2>Engineering notebook</h2>
      <p><Ink text="The school commissioned a groundbreaking, fault-tolerant design, but the legacy badge reader became a bottleneck. The vendor promised a seamless handoff and called its controller state-of-the-art." /></p>
      <p><Ink text="The open-source collector uses multi-threading for real-time capture. The front-end team revised the user-interface layout to help volunteers troubleshoot the inefficient export process." /></p>
      <p><Ink text={zero}/></p>
    </Sheet>
  </>
}

type Entry = {input:string;output:string}
function Console({entries,setEntries,...props}:PinProps & {entries:Entry[];setEntries:(entries:Entry[])=>void}) {
  const [input,setInput] = useState('')
  const [recall,setRecall] = useState(0)
  const output = useRef<HTMLDivElement>(null)
  const captureRead = entries.some(e=>e.output.includes('APPLICATION BYTES'))
  const manifestRead = entries.some(e=>e.output.includes('signature=valid'))
  useEffect(()=>{if(output.current) output.current.scrollTop = output.current.scrollHeight},[entries])
  function run(command:string) {
    if (!command.trim()) return
    setEntries(command.trim().toLowerCase()==='clear' ? [] : [...entries.slice(-79),{input:command,output:execute(command)}])
    setInput('')
    setRecall(0)
  }
  return <>
    <section className="terminal">
      <div className="panel-title"><div><TerminalSquare size={19}/><h2>Exhibit console</h2></div><span className="kicker">OFFLINE CAPTURE</span></div>
      <div className="terminal-scroll" ref={output} aria-live="polite"><pre>CASE 017 / read-only archive{'\n'}Type help for commands.</pre>
      {entries.map(({input,output},i)=><div key={i}><pre className="prompt">analyst@case017:~$ {input}</pre><pre>{output}</pre></div>)}</div>
      <form className="console-form" onSubmit={e=>{e.preventDefault();run(input)}}><label htmlFor="command">analyst@case017:~$</label><input id="command" aria-label="Terminal command" autoComplete="off" spellCheck={false} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{
        if(e.key!=='ArrowUp' && e.key!=='ArrowDown') return
        e.preventDefault()
        const next = Math.max(0,Math.min(entries.length,recall+(e.key==='ArrowUp'?1:-1)))
        setRecall(next)
        setInput(next?entries[entries.length-next].input:'')
      }}/><button className="control" type="submit">Run <ArrowRight size={14}/></button></form>
      <div className="shortcuts">{['help','ls','logs','cat pcap.txt','cat auth.log','arp -a'].map(cmd=><button key={cmd} className="control mono" onClick={()=>run(cmd)}>{cmd}</button>)}</div>
    </section>
    <Sheet><div className="panel-title"><div><FileText size={19}/><h2>Packet comparison</h2></div><PinButton {...props} id="signature" blocked={!captureRead||!manifestRead}/></div>
      <p><Ink text="It was the direction of the traffic that separated the two transfers. Compare the capture with the signed audit manifest before you pin your finding."/></p>
      <p><Ink text="The archive was advertised as tamper-proof. The author of the unsigned handoff must have reused the reader’s displayed timestamp and marked it as UTC." /></p>
    </Sheet>
  </>
}

function Lab({solved,solve,...props}:PinProps & {solved:number;solve:()=>void}) {
  const [answer,setAnswer] = useState('')
  const [message,setMessage] = useState('')
  const [hint,setHint] = useState(false)
  const clue = [files['note.b64'],expected[0],expected[1].split('OFFSET=')[1]]
  function validate(e:FormEvent) {
    e.preventDefault()
    const cleaned = answer.trim().replace(/\s+/g,' ')
    const accepted = solved===2 ? /^(?:\+?20)(?: seconds?)?$/i.test(cleaned) : cleaned===expected[solved]
    if (!accepted) {setMessage('The submitted value does not match this exhibit. Check the format and try again.');return}
    solve()
    setAnswer('')
    setMessage('')
    setHint(false)
  }
  return <>
    <Sheet><div className="panel-title"><div><FlaskConical size={19}/><h2>Recovered maintenance note</h2></div><span className="kicker">{solved} / 3 VERIFIED</span></div>
    <p><Ink text="Unexpectedly... the archive contained a clandestine note. An analyst came across it while checking the handoff. Decode it in order, then compare its clock correction with syslog."/></p></Sheet>
    {cipherNames.map((name,i)=><section className={'puzzle '+(i===solved?'current':'')} key={name}>
      <div className="panel-title"><div><span className="mono gold">0{i+1}</span><h2>{name}</h2></div>{i<solved?<Check size={18}/>:i>solved?<LockKeyhole size={17}/>:null}</div>
      {i<solved?<output className="cipher mono">{expected[i]}</output>:i===solved?<><pre className="cipher">{clue[i]}</pre>
        <form className="lab-form" onSubmit={validate}><label htmlFor="answer">Decoded value</label><div><input autoComplete="off" id="answer" value={answer} onChange={e=>setAnswer(e.target.value)} required/><button className="primary" type="submit">Verify <ArrowRight size={15}/></button></div></form>
        <button className="text-button" aria-expanded={hint} onClick={()=>setHint(!hint)}><CircleHelp size={15}/> {hint?'Hide hint':'Show hint'}</button>
        {hint && <p className="caption">{cipherHints[i]}</p>}{message && <p role="status" className="error">{message}</p>}
      </>:null}
    </section>)}
    {solved===3 && <Sheet><div className="panel-title"><div><Check size={19}/><h2>Handoff challenged</h2></div><PinButton {...props} id="forgery"/></div><p><Ink text="The note links replay job B017 to M-LAB and its +20-second correction. The unsigned handoff names EV-14 at 19:41:54Z, but M-LAB recorded local time. The source time was 19:42:14Z." /></p><p>The verified custody annex is now available in Suspect dossiers.</p></Sheet>}
  </>
}

function Dossiers({solved,...props}:PinProps & {solved:number}) {
  const [selected,setSelected] = useState(0)
  const s = suspects[selected]
  const annexLocked = selected===4 && solved<3
  return <>
    <div className="suspect-nav" aria-label="Choose a suspect">{suspects.map((suspect,i)=><button className="control" key={suspect.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{suspect.name}</button>)}</div>
    <Sheet>
      <div className="brief-top"><span><Fingerprint size={15}/> WITNESS INTERVIEW / 0{selected+1}</span><span>CASE 017</span></div>
      <h2 className="display">{s.name}</h2><p className="role">{s.role} · <Ink text={s.traits}/></p>
      <blockquote><Ink text={s.alibi}/></blockquote>
      <dl className="facts"><div><dt>IP / segment</dt><dd>{s.ip} · VLAN {s.vlan}</dd></div><div><dt>Hardware address</dt><dd>{s.mac}</dd></div><div><dt>Access point</dt><dd>{s.port}</dd></div></dl>
      {selected===4 && <p>Robotics stores USB diagnostic adapters. Tariq has physical server-room clearance, and he acknowledged signing the capture adapter out before maintenance.</p>}
      <details><summary>Interview note · Possible motive</summary><p><Ink text={s.motive}/></p></details>
      <h3>Independent corroboration</h3>
      {selected===5 && <p><Ink text="The transfer size rings a bell, but the guest portal can account for every byte."/></p>}
      {selected===1 && <p><Ink text="The editor said Maya had been at her desk throughout the upload. A signed receipt gives the team something to check if either witness did make up an account."/></p>}
      <p><Ink text={annexLocked?'The verified custody annex is sealed. Finish the clock correction in the Forensics lab to open it.':s.check}/></p>
      {selected===0 && <><p><Ink text="Had it not been for... the stage recording, the class would have relied on a single badge scan. Ethan couldn’t have crossed the campus in two seconds."/></p><PinButton {...props} id="badge"/></>}
      {selected===4 && <PinButton {...props} id="custody" blocked={annexLocked}/>}
    </Sheet>
    <section className="log-panel"><div className="panel-title"><div><ClipboardList size={18}/><h2>False evidence matrix</h2></div></div>
      <div className="scroll-table"><table><thead><tr><th>Exhibit</th><th>Surface reading</th><th>Cross-check</th></tr></thead><tbody>
        <tr><td>EV-14 at M-LAB</td><td>Ethan entered the lab.</td><td>Clock sample, second gate, auditorium recording</td></tr>
        <tr><td>Noor’s MAC</td><td>Noor accessed the exam network.</td><td>DHCP client ID, physical port and last association</td></tr>
        <tr><td>Guest transfer</td><td>Elena moved 13,824 bytes.</td><td>Direction, endpoints and flow identifier</td></tr>
        <tr><td>CAM-02 offline</td><td>The auditorium alibi cannot be checked.</td><td>Independent audio and signed stage cue sheet</td></tr>
        <tr><td>Maya’s SSH key</td><td>Used for the exam server.</td><td>Publishing receipt, exam service and auth audit</td></tr>
        <tr><td>Leo’s trunk diagnostics</td><td>Created the cross-VLAN route.</td><td>Read-only controller log, CHG-71 approval</td></tr>
      </tbody></table></div>
    </section>
  </>
}

function Verdict({session,update}: {session:Session;update:(change:Partial<Session>)=>void}) {
  const correct = session.accused==='Tariq Alimov' && session.proof.includes('signature') && session.proof.includes('custody')
  const falseLead = session.accused==='Ethan Vale'
  const summary = correct?'The board upheld your findings.':falseLead?'The board dismissed the accusation against Ethan.':'The board asked you to reopen the inquiry.'
  return <>
    <Sheet><div className="panel-title"><div><Pin size={18}/><h2>Pinned exhibits</h2></div><span className="kicker">{session.pins.length} / {evidence.length}</span></div>
      {session.pins.length===0?<p>Pin evidence from the investigation to use it in your verdict.</p>:<ul className="exhibits">{evidence.filter(e=>session.pins.includes(e.id)).map(e=><li key={e.id}><strong>{e.name}</strong><small>{e.source}</small><p>{e.detail}</p></li>)}</ul>}
      <label className="note-label" htmlFor="note">Team notebook</label><textarea id="note" placeholder="Record your claim, corroboration and remaining doubts." value={session.note} onChange={e=>update({note:e.target.value})}/>
    </Sheet>
    <Sheet><div className="panel-title"><div><Shield size={18}/><h2>Submit the team’s verdict</h2></div></div>
      <p><Ink text="Looking back... which claim survives when the records are cross-referenced? Give a data-driven report: identify the actor and cite two independent exhibits." /></p>
      <form onSubmit={e=>{e.preventDefault();update({verdict:true})}}>
        <label className="note-label" htmlFor="accused">Person of interest</label>
        <select id="accused" value={session.accused} onChange={e=>update({accused:e.target.value,verdict:false})}><option value="">Choose a suspect</option>{suspects.map(s=><option key={s.name}>{s.name}</option>)}</select>
        <fieldset><legend>Decisive evidence ({session.proof.length}/2)</legend>{evidence.filter(e=>session.pins.includes(e.id)).map(item=><label className="check-option" key={item.id}><input type="checkbox" checked={session.proof.includes(item.id)} disabled={session.proof.length>=2 && !session.proof.includes(item.id)} onChange={e=>update({proof:e.target.checked?[...session.proof,item.id]:session.proof.filter(id=>id!==item.id),verdict:false})}/>{item.name}</label>)}</fieldset>
        {session.solved<3 && <p>Verify the three cipher steps before submitting.</p>}
        <button className="primary" disabled={!session.accused || session.proof.length!==2 || session.solved<3}>File verdict <ArrowRight size={16}/></button>
      </form>
    </Sheet>
    {session.verdict&&<Sheet className={correct?'outcome upheld':'outcome'}><div role="status"><p className="kicker">BOARD DECISION</p><h2>{summary}</h2>
      <p><Ink text={correct?'In the end, this resulted in... a corrected report and a replacement exam. The signed B017 manifest placed the packet stream on RBT-7. The independent custody record tied its physical signing prompt to Tariq. The board regarded the combined evidence as irrefutable. The double scan exposed a cloned RFID credential, and the client ID and port exposed Noor’s spoofed MAC.':falseLead?'If the recorder had failed, Ethan would still be our only lead. His witnessed auditorium scan and live response survived the camera failure. Compare the clock domains before treating EV-14 as proof of identity.':'The board needs a link from the stolen bytes to a specific credential and separate evidence of who controlled that credential at the time.'}/></p>
      {correct && <p><Ink text="The supplier had called the reader revolutionary. The school instead asked for a fail-safe audit process with independent timestamps." /></p>}</div>
      <button className="control" onClick={()=>update({verdict:false})}>Reopen findings</button>
    </Sheet>}
  </>
}

function App() {
  const [session,setSession] = useState(load)
  const [token,setToken] = useState('')
  const [entries,setEntries] = useState<Entry[]>([])
  const [storageError,setStorageError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = stages[session.stage]
  const annotation = annotations[token]
  const currentSession = useRef(session)
  function save(change:(current:Session)=>Session) {
    const next = change(currentSession.current)
    currentSession.current = next
    setSession(next)
    try {localStorage.setItem(storageKey,JSON.stringify(next))}
    catch {setStorageError(true)}
  }
  useEffect(()=>{
    if (token && !dialog.current?.open) dialog.current?.showModal()
  },[token])
  function update(change:Partial<Session>) {save(current=>({...current,...change}))}
  function navigate(next:number) {
    save(current=>({...current,stage:next,visited:[...new Set([...current.visited,next])]}))
    window.scrollTo({top:0,behavior:'instant'})
  }
  function pin(id:EvidenceId) {
    save(current=>current.pins.includes(id)
      ? {...current,pins:current.pins.filter(pin=>pin!==id),proof:current.proof.filter(proof=>proof!==id),verdict:false}
      : {...current,pins:[...current.pins,id]})
  }
  const pinProps = {pin,pins:session.pins}
  return <Language.Provider value={session.english?setToken:null}>
    <a href="#case-content" className="skip">Skip to case content</a>
    <header className="topbar"><div className="topbar-inner">
      <button className="brand" onClick={()=>navigate(0)}><span className="brand-icon"><Crosshair size={23}/></span><span>Decrypt The Truth<small>CASE FILE / 017</small></span></button>
      <div className="header-actions"><span className="live"><span/> INVESTIGATION OPEN</span>
      <button className="english-toggle" aria-pressed={session.english} onClick={()=>update({english:!session.english})}><BookOpen size={17}/><span>English Focus <small>(Teacher Mode)</small></span><span className="toggle-track" aria-hidden="true"/></button></div>
    </div></header>
    <div className="layout">
      <aside className="sidebar">
        <div className="case-stamp"><span className="stamp-icon"><Fingerprint size={24}/></span><div><span className="kicker">CASE 017</span><strong>Operation Blackout</strong></div></div>
        <nav aria-label="Investigation stages"><p className="nav-label">INVESTIGATION</p>
          {stages.map(([name],i)=>{
            const Icon = stageIcons[i]
            return <button className="nav-item" aria-current={session.stage===i?'step':undefined} onClick={()=>navigate(i)} key={name}><Icon size={17}/><span>{name}</span>{session.stage===i?<ChevronRight size={15}/>:<span className="nav-index">0{i+1}</span>}</button>
          })}
        </nav>
        <div className="sidebar-progress"><div><span>STAGES VISITED</span><b>{session.visited.length} / 6</b></div><progress value={session.visited.length} max="6"/></div>
        <span className="offline"><Shield size={14}/> Offline training archive</span>
      </aside>
      <main id="case-content">
        {storageError&&<p role="status" className="error">Local storage is unavailable. Progress will last until this tab is closed or reloaded.</p>}
        {session.english && <div className="teacher-bar"><BookOpen size={16}/><strong>English Focus</strong><span className="legend grammar">Grammar</span><span className="legend vocab">Vocabulary</span><span className="legend compound">Compounds</span><span className="legend story">Storytelling</span></div>}
        {session.stage===0 ? <section className="hero">
          <div className="hero-art" aria-hidden="true"><div/><div/><div/><span className="target-dot one"/><span className="target-dot two"/><span className="target-dot three"/><Crosshair size={28}/></div>
          <div className="hero-text"><div className="hero-kicker"><span/> CASE 017 <b>/</b> RESTRICTED INVESTIGATION</div>
          <h1>Operation<br/><em>Blackout</em></h1>
          <p>Trace the breach. Reconstruct the evidence.<br className="wide-break"/> Decide what really happened.</p></div>
          <div className="hero-coord mono">EXAM-01 / VLAN 99 <Crosshair size={13}/></div>
        </section> : <section className="stage-heading"><span className="kicker gold">CASE 017 / STAGE 0{session.stage+1}</span><h1>{stage[0]}</h1><p>{stage[1]}</p></section>}
        <div className="workspace">
          <div className="work-main">
            {session.stage===0&&<Incident {...pinProps}/>}
            {session.stage===1&&<Topology {...pinProps}/>}
            {session.stage===2&&<Console {...pinProps} entries={entries} setEntries={setEntries}/>}
            {session.stage===3&&<Lab {...pinProps} solved={session.solved} solve={()=>save(current=>({...current,solved:Math.min(3,current.solved+1)}))}/>}
            {session.stage===4&&<Dossiers {...pinProps} solved={session.solved}/>}
            {session.stage===5&&<Verdict session={session} update={update}/>}
            <div className="stage-navigation">{session.stage>0&&<button className="control" onClick={()=>navigate(session.stage-1)}><ArrowLeft size={15}/> Previous stage</button>}{session.stage<5&&<button className="primary" onClick={()=>navigate(session.stage+1)}>Next stage <ArrowRight size={15}/></button>}</div>
          </div>
          <aside className="right-rail">
            <section className="rail-block"><div className="rail-heading"><span className="rail-icon"><Crosshair size={17}/></span><h2>Team objectives</h2></div>
              <ol><li><span>01</span>Reconstruct the incident timeline.</li><li><span>02</span>Trace the transfer across the network.</li><li><span>03</span>Identify the culprit with two decisive exhibits.</li></ol>
            </section>
            <section className="rail-block"><div className="rail-heading"><span className="rail-icon"><Pin size={17}/></span><h2>Evidence board</h2><span className="counter">{session.pins.length}</span></div>
              {session.pins.length===0?<p>No exhibits pinned yet. Pin findings as you investigate.</p>:<ul>{evidence.filter(e=>session.pins.includes(e.id)).map(e=><li key={e.id}><Pin size={13}/>{e.name}</li>)}</ul>}
              <button className="text-button" onClick={()=>navigate(5)}>Open evidence board <ArrowDownRight size={15}/></button>
            </section>
            {session.stage===0 && <button className="rail-jump" onClick={()=>document.querySelector('.log-panel')?.scrollIntoView({behavior:'smooth'})}><ArrowDown size={16}/> Jump to event log</button>}
          </aside>
        </div>
        <footer><span>CASE 017 / OPERATION BLACKOUT</span><span>CLASSROOM INVESTIGATION</span></footer>
      </main>
    </div>
    <dialog ref={dialog} onClose={()=>setToken('')} className="language-dialog" aria-labelledby="annotation-title" onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      {annotation&&<div className="language-inner"><div className="panel-title"><span className={'legend '+annotation.tone}>{annotation.category}</span><button className="icon-button" onClick={()=>dialog.current?.close()} aria-label="Close annotation"><X size={21}/></button></div><h2 id="annotation-title">{token}</h2><p>{annotation.meaning}</p><small>{annotation.source}</small></div>}
    </dialog>
  </Language.Provider>
}

createRoot(document.getElementById('root')!).render(<App/>)
