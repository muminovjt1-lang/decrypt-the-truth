import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Languages, X } from 'lucide-react'
import entries from './uzbek.json'

const normalize=(s:string)=>s.normalize('NFKC').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim().toLowerCase()
const dictionary=new Map(Object.entries(entries).map(([source,target])=>[normalize(source),target]))
const verified:Record<string,string>={
  'evidence':'dalil','badge':'ruxsatnoma kartasi','clock':'soat','drift':'soat og‘ishi','clock drift':'soat og‘ishi',
  'case':'tergov ishi','suspect':'gumonlanuvchi','verdict':'qaror','witness':'guvoh','alibi':'alibi',
  'pin exhibit':'Dalilni doskaga qo‘shish','open investigation':'Tergov davom etmoqda',
  'the exam files are gone.':'Imtihon fayllari yo‘qolgan.',
  'auditorium clock':'Majlislar zali soati','media lab clock':'Media laboratoriyasi soati',
  'current objective':'Joriy vazifa','show transcript':'Matnni ko‘rsatish','hide transcript':'Matnni yashirish',
  'minimum walk between readers: 95 seconds.':'Ikki o‘quvchi qurilmasi orasida piyoda yurish uchun kamida 95 soniya kerak.',
  'digital signature':'raqamli imzo','packet trace':'paket yo‘nalishini kuzatish',
  'it all began when...':'Hammasi shundan boshlandiki…','unexpectedly...':'Kutilmaganda…',
  'had it not been for...':'Agar … bo‘lmaganida…','in the end, this resulted in...':'Oxir-oqibat bu …ga olib keldi.',
  'looking back...':'Ortga nazar tashlasak…',
}
for(const [source,target] of Object.entries(verified))dictionary.set(source,target)
function lookup(text:string){
  const key=normalize(text)
  return dictionary.get(key)??dictionary.get(key.replace(/^"|"$/g,''))
}
function offline(text:string){
  const exact=lookup(text)
  if(exact)return {text:exact,complete:true}
  const sentences=text.match(/[^.!?…]+(?:\.{3}|[.!?…]+|$)/g)??[]
  const matches=sentences.map(lookup)
  if(matches.length&&matches.every(Boolean))return {text:matches.join(' '),complete:true}
  const words=Array.from(new Set(text.match(/[\p{L}]+(?:[-’'][\p{L}]+)*/gu)??[]))
  const known=words.map(word=>[word,lookup(word)]).filter(([,value])=>value).slice(0,28)
  return {text:known.map(([word,value])=>`${word} — ${value}`).join('\n'),complete:false}
}

async function online(text:string,signal:AbortSignal){
  const words=text.match(/\S+\s*/g)??[]
  const chunks:string[]=[]
  let part=''
  for(const word of words){
    if(part&&encodeURIComponent(part+word).length>4300){chunks.push(part);part=''}
    part+=word
  }
  if(part)chunks.push(part)
  const results=[]
  for(const chunk of chunks){
    const params=new URLSearchParams({client:'gtx',sl:'en',tl:'uz',dt:'t',q:chunk})
    const response=await fetch('https://translate.googleapis.com/translate_a/single?'+params,{signal})
    if(!response.ok)throw new Error('Translation unavailable')
    const result=await response.json() as [Array<[string|null]>]
    const translated=result[0]?.map(([value])=>value??'').join('').trim()
    if(!translated)throw new Error('Translation unavailable')
    results.push(translated)
  }
  return results.join(' ')
}

type Selection={text:string;x:number;y:number;bottom:number}
type Result={selection:Selection;text:string;label:string;loading?:boolean}
const translateLabel='Translate to Uzbek'
export function SelectionTranslator({stage}:{stage:number}){
  const [selection,setSelection]=useState<Selection|null>(null)
  const [result,setResult]=useState<Result|null>(null)
  const request=useRef<AbortController|null>(null)
  const activeText=useRef('')
  const layer=useRef<HTMLDivElement>(null)
  const shown=result?.selection??selection
  useEffect(()=>{
    let frame=0
    const update=()=>{
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        const range=window.getSelection()
        const text=range?.toString().trim()
        if(!text||!range?.rangeCount){setSelection(null);return}
        if(layer.current?.contains(range.anchorNode)||layer.current?.contains(range.focusNode))return
        if(activeText.current&&activeText.current!==text){
          request.current?.abort()
          activeText.current=''
          setResult(null)
        }
        const rect=range.getRangeAt(0).getBoundingClientRect()
        if((!rect.width&&!rect.height)||rect.bottom<0||rect.top>innerHeight){setSelection(null);return}
        setSelection({text,x:rect.left+rect.width/2,y:rect.top,bottom:rect.bottom})
      })
    }
    document.addEventListener('selectionchange',update)
    window.addEventListener('scroll',update,{capture:true,passive:true})
    window.addEventListener('resize',update)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('selectionchange',update)
      window.removeEventListener('scroll',update,true)
      window.removeEventListener('resize',update)
      request.current?.abort()
    }
  },[stage])
  useEffect(()=>{
    function escape(event:KeyboardEvent){if(event.key==='Escape'){request.current?.abort();setResult(null);window.getSelection()?.removeAllRanges()}}
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[])
  async function translate(){
    if(!selection)return
    const captured=selection
    activeText.current=captured.text
    request.current?.abort()
    const controller=new AbortController()
    request.current=controller
    const fallback=offline(captured.text)
    if(fallback.complete){
      setResult({selection:captured,text:fallback.text,label:'Offline phrasebook'})
      return
    }
    setResult({selection:captured,text:'',label:'Translating…',loading:true})
    const timeout=window.setTimeout(()=>controller.abort('timeout'),6500)
    try{
      const text=await online(captured.text,controller.signal)
      if(!controller.signal.aborted)setResult({selection:captured,text,label:'Online translation'})
    }catch{
      if(!controller.signal.aborted||controller.signal.reason==='timeout'){
        setResult({selection:captured,text:fallback.text,label:fallback.text?'Offline glossary · partial translation':'Translation unavailable offline'})
      }
    }finally{clearTimeout(timeout)}
  }
  if(!shown)return null
  const width=result?Math.min(innerWidth-20,430):180
  const x=Math.max(10,Math.min(shown.x-width/2,innerWidth-width-10))
  const y=result?Math.min(Math.max(12,shown.y-45),Math.max(12,innerHeight-275)):shown.y>=52?shown.y-48:Math.min(shown.bottom+9,innerHeight-46)
  return createPortal(<div className="translate-layer" ref={layer} style={{left:x,top:y,width}}>
    {!result?<button className="translate-pill" onPointerDown={e=>e.preventDefault()} onClick={()=>{void translate()}}><Languages size={17}/> {translateLabel}</button>:
      <section className="translation-card" aria-label="Uzbek translation">
        <div className="section-head"><strong><Languages size={18}/> Uzbek translation</strong><button aria-label="Close translation" onClick={()=>{request.current?.abort();setResult(null);setSelection(null);window.getSelection()?.removeAllRanges()}}><X size={19}/></button></div>
        <span className="eyebrow" role="status">{result.label}</span>
        {result.text?<p lang="uz">{result.text}</p>:!result.loading&&<p>Reconnect to translate this selection.</p>}
        {!result.loading&&<details><summary>Show English selection</summary><p lang="en">{result.selection.text}</p></details>}
      </section>}
  </div>,document.querySelector('dialog[open]') ?? document.body)
}
