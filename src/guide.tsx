import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Lightbulb, NotebookPen, Pin, X } from 'lucide-react'
import { evidence } from './case'
import type { EvidenceId } from './case'

export const guidance=[
  {target:'clock-offset',action:'Align clocks',hint:'Use the auditorium as your reference. Move the Media Lab slider until both clocks show the same time.',nextHint:'Compare the corrected badge scans with the minimum walking time.'},
  {target:'packet-trace',action:'Run trace',hint:'In the packet trace, watch where the packet starts and where it ends. The room records show what happened at each location.',nextHint:'Follow the trace from the media workstation to the restricted server. Keep the route as an exhibit.'},
  {target:'signal-flow',action:'Compare transfers',hint:'The transfers are the same size. Compare their directions, then open Verify Digital Signature.',nextHint:'Write down the job and key identifiers from the signed manifest.'},
  {target:'cipher-task',action:'Open decoder',hint:'Start with the envelope format. Each verified result reveals the next input.',nextHint:'Look for a shared identifier in the kiosk log and the signed manifest.'},
  {target:'suspect-list',action:'Review interviews',hint:'Compare what each suspect says with the records under Cross-check. The transcript is available below the player.',nextHint:'Think about which record identifies a person and which only identifies a device.'},
  {target:'verdict-task',action:'Build verdict',hint:'Pick a suspect and two exhibits. One should connect the transfer to a key. The other should show who handled that key.',nextHint:'Read the board decision, then review your reasoning in the notebook.'},
]

const sourceStage:Record<EvidenceId,number>={clock:0,route:1,signature:2,forgery:3,badge:4,custody:3}
export function Notebook({pins,notes,save,close,go}:{
  pins:EvidenceId[];notes:string;save:(notes:string)=>void;close:()=>void;go:(stage:number)=>void
}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{dialog.current?.showModal()},[])
  return <dialog className="notebook-dialog" ref={dialog} onClose={close} aria-labelledby="notebook-title">
    <div className="section-head"><h2 id="notebook-title"><NotebookPen size={22}/> Case notebook</h2><button className="notebook-close" aria-label="Close notebook" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
    <label htmlFor="case-notes">Working theory</label>
    <textarea id="case-notes" value={notes} onChange={event=>save(event.target.value)} placeholder="What happened? Which records support your theory?" maxLength={2000} rows={4}/>
    <div className="section-head"><h3>Pinned exhibits</h3><span className="chip">{pins.length}</span></div>
    {pins.length===0?<p>Pin an exhibit in any stage to keep it here.</p>:<ul className="notebook-exhibits">{evidence.filter(item=>pins.includes(item.id)).map(item=><li key={item.id}>
      <div><Pin size={16}/><strong>{item.name}</strong></div><p>{item.detail}</p>
      <button onClick={()=>{close();go(sourceStage[item.id])}}>Review source <ArrowUpRight size={14}/></button>
    </li>)}</ul>}
  </dialog>
}

const deductions={
  clock:{question:'Could one person have made both scans?',options:['Yes, the scan times are far apart.','No, the corrected times are too close.'],answer:1,explain:'The corrected scans are two seconds apart. The walk takes at least 95 seconds.'},
  transfer:{question:'Which transfer could have carried the stolen files?',options:['B017, the outbound exam transfer.','G029, the inbound guest transfer.'],answer:0,explain:'The payload sizes match. Only B017 moved out of the exam server.'},
}

export function Deduction({kind,solved,solve}:{kind:keyof typeof deductions;solved:boolean;solve:()=>void}){
  const [wrong,setWrong]=useState(false)
  const {question,options,answer,explain}=deductions[kind]
  return <section className="instrument deduction">
    <div className="section-head"><h3><Lightbulb size={17}/> Test your theory</h3>{solved&&<span className="deduction-pass"><Check size={15}/> Checked</span>}</div>
    <p>{question}</p>
    {!solved&&<div className="choice-row">{options.map((option,index)=><button key={option} onClick={()=>{if(index===answer){setWrong(false);solve()}else setWrong(true)}}>{option}</button>)}</div>}
    <span className="deduction-result" aria-live="polite">{solved?explain:wrong?'Look at the records again and try the other explanation.':''}</span>
  </section>
}
