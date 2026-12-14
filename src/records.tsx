import { useState } from 'react'
import { ArrowRight, Camera, Check, ChevronRight, Clock3, FileKey2, LockKeyhole, Network, Play, ShieldCheck, Smartphone } from 'lucide-react'
import { cipherHints, cipherNames, decrypt, expected, files } from './case'

export function AccessTable({corrected=false}:{corrected?:boolean}){
  return <div className="table-scroll"><table><thead><tr><th>Reader</th><th>Credential</th><th>{corrected?'Time (UTC)':'Recorded time'}</th></tr></thead><tbody>
    <tr><td>Auditorium</td><td>EV-14</td><td>19:42:12Z</td></tr>
    <tr><td>Media Lab</td><td>EV-14</td><td>{corrected?'19:42:14Z':'19:41:54'}</td></tr>
  </tbody></table></div>
}

export function ClockSync({offset,change,children}:{offset:number;change:(value:number)=>void;children:React.ReactNode}){
  const total=27+offset
  const time=`19:${total>=60?'43':'42'}:${String(total%60).padStart(2,'0')}`
  return <section className="paper quick-evidence clock-widget">
    <div className="section-head"><div><span className="eyebrow"><Clock3 size={15}/> Clock calibration</span><h2>Align the clocks</h2></div>{children}</div>
    <div className="clock-pair"><div><span>Auditorium Clock</span><strong>19:42:47</strong></div><div><span>Media Lab Clock</span><strong>{time}</strong></div></div>
    <label className="slider-label" htmlFor="clock-offset">Media Lab adjustment <output>+{offset}s</output></label>
    <input className="slider" id="clock-offset" type="range" min={0} max={40} value={offset} onChange={e=>change(Number(e.target.value))}/>
    <div className="slider-ends"><span>0s</span><span>+40s</span></div>
    <p className="status-line" aria-live="polite">{offset===20?<><Check size={17}/> Clocks aligned. The badge scans are two seconds apart.</>:`Clock difference: ${Math.abs(offset-20)} seconds`}</p>
    {offset===20&&<><AccessTable corrected/><p className="walk-time">Minimum walk between readers: 95 seconds.</p></>}
  </section>
}

const rooms=[
  {name:'Auditorium',camera:'CAM-02',stamp:'19:41:15Z',description:'Last frame before the lighting transfer. Dovud signed the sound desk cue sheet, and the recorder stayed on.',record:'EV-14 · 19:42:12Z · Accepted',x:25,y:31},
  {name:'Library',camera:'CAM-05',stamp:'19:40:58Z',description:'LIB-02 last recorded Shohruh’s laptop before the maintenance window.',record:'LIB-02 · Device disconnected',x:76,y:31},
  {name:'Media Lab',camera:'CAM-07',stamp:'19:42:14Z',description:'The access reader recorded EV-14 on its local clock. Port M-07 carried the maintenance request.',record:'EV-14 · 19:41:54 local · Accepted',x:25,y:75},
  {name:'Server Room',camera:'CAM-09',stamp:'19:42:18Z',description:'EXAM-01 accepted job B017 through the approved VLAN 99 maintenance path.',record:'B017 · TCP 443 · Accepted',x:76,y:75},
]
const hops=[
  {name:'M-07',detail:'Media Lab · VLAN 20 · DHCP client RBT-7.'},
  {name:'SW-CORE',detail:'The core switch routed the request under the approved CHG-71 maintenance rule.'},
  {name:'EXAM-01',detail:'Restricted Server Room · VLAN 99 · Job B017 entered on TCP 443.'},
]
export function Campus({trace,run,children}:{trace:boolean;run:()=>void;children:React.ReactNode}){
  const [selected,setSelected]=useState(0)
  const [hop,setHop]=useState(0)
  const [replay,setReplay]=useState(0)
  const room=rooms[selected]
  return <>
    <div className="workspace-grid">
      <section className="instrument board-panel">
        <div className="section-head"><div><span className="eyebrow">Ground floor · Security plan</span><h2>Campus map</h2></div><Network size={20}/></div>
        <div className="plan-wrap">
          <svg className="floorplan" viewBox="0 0 640 350" aria-hidden="true">
            <defs><pattern id="plan-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="currentColor" opacity=".11"/></pattern><pattern id="seats" width="22" height="17" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="15" height="10" rx="2" fill="none" stroke="currentColor" opacity=".45"/></pattern></defs>
            <rect width="640" height="350" fill="url(#plan-grid)"/>
            <g className="plan-walls"><path d="M34 28H606V322H34Z M34 158H140 M172 158H312 M340 158H472 M504 158H606 M34 197H135 M167 197H312 M340 197H472 M504 197H606 M312 28V158 M340 28V158 M312 197V322 M340 197V322"/>
            <path className="plan-door" d="M140 158V126Q172 126 172 158 M472 158V126Q504 126 504 158 M135 197V229Q167 229 167 197 M472 197V229Q504 229 504 197"/>
            </g>
            <path d="M58 52H289V73H58Z" className="plan-fixture"/><rect x="64" y="80" width="214" height="67" fill="url(#seats)"/>
            <g className="plan-fixture">{[361,414,467,520,573].map(x=><rect key={x} x={x} y="50" width="16" height="66" rx="1"/>)}{[57,118,179,240].map(x=><rect key={x} x={x} y="278" width="43" height="25" rx="2"/>)}{[367,417,467,517,567].map(x=><rect key={x} x={x} y="283" width="23" height="22" rx="1"/>)}</g>
            <path d="M151 250V176H487V250" className="trace-guide"/>
            {trace&&<g key={replay}><path d="M151 250V176H487V250" className="trace-active"/><circle r="4" className="trace-pulse"><animateMotion dur="2.8s" repeatCount="indefinite" path="M151 250V176H487V250"/></circle></g>}
            {[[151,250],[320,176],[487,250]].map(([x,y],i)=><circle key={x} cx={x} cy={y} r={hop===i&&trace?6:4} className={trace?'trace-node active':'trace-node'}/>)}
          </svg>
          {rooms.map((entry,i)=><button key={entry.name} className="room" style={{left:entry.x+'%',top:entry.y+'%'}} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{entry.name}</button>)}
        </div>
        <div className="plan-footer"><span><i/> Room access point</span><span><i/> CHG-71 maintenance route</span></div>
      </section>
      <section className="instrument board-panel room-record" aria-live="polite">
        <div className="section-head"><div><span className="eyebrow"><Camera size={15}/> CCTV archive</span><h2>{room.name}</h2></div><span className="chip">{room.camera}</span></div>
        <div className={'cctv cctv-'+selected} role="img" aria-label={`Reconstructed CCTV view of the ${room.name}`}><span>{room.stamp}</span></div>
        <p>{room.description}</p><code>{room.record}</code>
      </section>
    </div>
    <section className="instrument board-panel">
      <div className="section-head"><div><span className="eyebrow">Packet trace · CHG-71</span><h2>VLAN 20 to VLAN 99</h2></div><button className="action" id="packet-trace" onClick={()=>{run();setReplay(n=>n+1)}}><Play size={17}/> {trace?'Replay trace':'Run packet trace'}</button></div>
      {trace&&<><div className="hop-list">{hops.map((item,i)=><button key={item.name} aria-pressed={i===hop} onClick={()=>setHop(i)}>{item.name}{i<hops.length-1&&<ChevronRight size={16}/>}</button>)}</div><p className="hop-detail" aria-live="polite">{hops[hop].detail}</p></>}
      {children}
    </section>
  </>
}

export function Comparison({record}:{record:string}){
  if(record==='rfid') return <AccessTable/>
  const data:Record<string,{left:string;right:string;rows:[string,string,string][];note:string}>={
    ntp:{left:'Auditorium NTP',right:'Media Lab reader',rows:[['Clock sample','19:42:47Z','19:42:27'],['Clock domain','UTC reference','Local device time'],['Correction','0s','+20s']],note:'Apply the same correction to the recorded Media Lab badge scan.'},
    arp:{left:'DHCP lease · 19:42:09Z',right:'ARP observation · 19:42:13Z',rows:[['Switch port','M-07','M-07'],['IPv4','10.20.0.44','10.20.0.44'],['Client ID','RBT-7','RBT-7'],['Observed MAC','02:17:20:00:00:44','02:17:10:00:00:45']],note:'The address changed. The port and client ID stayed the same.'},
    flow:{left:'B017 · Exam transfer',right:'G029 · Guest transfer',rows:[['Direction','Outbound','Inbound'],['Source','EXAM-01','Guest portal'],['Destination','203.0.113.77','10.30.0.19'],['Payload','4,096 + 4,096 + 4,096 + 1,536','13,824 bytes']],note:'Both flows total 13,824 bytes. Only B017 carried the exam data out.'},
    auth:{left:'Signed job manifest',right:'Unsigned handoff',rows:[['Time','19:42:24Z','19:42:31Z'],['Reference','B017 · 13,824 bytes','EV-14 · claimed 19:41:54Z'],['Credential','RBT-7 · K91','Unverified'],['Signature','Valid','Invalid']],note:'Match the signed nonce to the independent custody record.'},
  }
  const artifact=data[record]
  if(!artifact)return <p>Select an action to compare two records.</p>
  return <><div className="comparison-grid">{[artifact.left,artifact.right].map((heading,i)=><article key={heading}><h3>{heading}</h3><dl>{artifact.rows.map(([label,left,right])=><div key={label}><dt>{label}</dt><dd>{i===0?left:right}</dd></div>)}</dl></article>)}</div><p className="comparison-note">{artifact.note}</p></>
}
export function CipherDesk({solved,advance}:{solved:number;advance:()=>void}){
  const [selected,setSelected]=useState('')
  const [message,setMessage]=useState('')
  const options=[['Plain text','Base64','Hexadecimal'],['ROT5','ROT13','ROT21'],['+14 seconds','+20 seconds','+24 seconds']]
  const input=[files['note.b64'],expected[0],'0x14']
  const answer=['Base64','ROT13','+20 seconds']
  return <div className="workspace-grid lab-workspace">
    <section className="instrument board-panel" id="cipher-task" tabIndex={-1}>
      <div className="section-head"><div><span className="eyebrow"><FileKey2 size={15}/> Recovered message</span><h2>Decode the handoff</h2></div><span className="chip">{solved} / 3 verified</span></div>
      <ol className="decode-list">{cipherNames.map((name,i)=><li key={name} className={i===solved?'current':''}>
        <div className="section-head"><div><span className="step-index">0{i+1}</span><strong>{name}</strong></div>{i<solved?<Check size={18}/>:i>solved?<LockKeyhole size={16}/>:null}</div>
        {i<solved&&<code className="artifact-text" lang="en">{expected[i]}</code>}
        {i===solved&&<><code className="artifact-text">{input[i]}</code><p>{cipherHints[i]}</p>
          <div className="choice-row">{options[i].map(option=><button key={option} aria-pressed={selected===option} onClick={()=>{setSelected(option);setMessage('')}}>{option}</button>)}</div>
          <button className="action" disabled={!selected} onClick={()=>{
            if(selected!==answer[i]||decrypt(i,input[i])!==expected[i]){setMessage('That setting does not match the evidence. Try another.');return}
            setMessage('');setSelected('');advance()
          }}>Verify step <ArrowRight size={16}/></button>{message&&<p role="status">{message}</p>}
        </>}
      </li>)}</ol>
    </section>
    <section className="instrument board-panel phone-panel">
      {solved<3?<><div className="section-head"><div><span className="eyebrow"><Smartphone size={15}/> Phone extraction</span><h2>Maintenance thread</h2></div><LockKeyhole size={20}/></div>
        <div className="phone"><div className="phone-top"><strong>Maintenance relay</strong><span>19:42Z</span></div><div className="message">Sending the handoff record.</div><div className="message outgoing">Use reader time.</div><div className="message encrypted"><LockKeyhole size={15}/><code>{files['note.b64']}</code></div></div>
      </>:<><div className="section-head"><div><span className="eyebrow"><ShieldCheck size={15}/> Biometric custody</span><h2>Kiosk access log</h2></div><span className="chip">RBT-7</span></div>
        <div className="table-scroll"><table><thead><tr><th>UTC</th><th>Record</th></tr></thead><tbody><tr><td>19:41:47Z</td><td>Fingerprint-verified checkout</td></tr><tr><td>19:42:17Z</td><td>K91 · Akobir · Fingerprint match</td></tr><tr><td>19:43:03Z</td><td>Key returned</td></tr></tbody></table></div><p>The kiosk recorded K91 one second before B017 began.</p></>}
    </section>
  </div>
}
