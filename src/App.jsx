import {useState,useEffect,useRef} from 'react';
import Resume from './Resume.jsx';
import {Field,Basics,ListEditor} from './Form.jsx';
import {SECTION_KEYS,SECTION_TITLES,TEMPLATES,defaultState,serialize,validateImport} from './data.js';
import sample from '../sample-data/sample-resume.json?raw';

const KEY='resume-builder:v1';
const load=()=>{try{const r=validateImport(localStorage.getItem(KEY)||'');if(r.state)return r.state}catch{}return defaultState()};
const PAGE_PX=793.7; // 210mm at 96dpi

function Preview({st}){
 const box=useRef(null);const [z,setZ]=useState(1);
 useEffect(()=>{const f=()=>setZ(Math.min(1,(box.current.clientWidth-24)/PAGE_PX));f();const ro=new ResizeObserver(f);ro.observe(box.current);return()=>ro.disconnect()},[]);
 return <div className="pane-preview" ref={box}><div className="zoomer" style={{zoom:z}}><div className="sheet"><i className="guides" aria-hidden="true"/><Resume st={st}/></div></div>
  <p className="preview-note">Red lines show approximate A4 page breaks.</p></div>;
}

export default function App(){
 const [st,setSt]=useState(load);const [tab,setTab]=useState('form');const [toast,setToast]=useState('');const [errs,setErrs]=useState([]);
 const [drag,setDrag]=useState(null);const [live,setLive]=useState('');const file=useRef(null);
 useEffect(()=>{try{localStorage.setItem(KEY,serialize(st))}catch{}},[st]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(t)},[toast]);
 const setData=(k,v)=>setSt(s=>({...s,data:{...s.data,[k]:v}}));
 const moveSec=(from,to)=>{if(from==null||to<0||to>=st.order.length||from===to)return;const o=[...st.order];const [m]=o.splice(from,1);o.splice(to,0,m);
  setSt({...st,order:o});setLive(SECTION_TITLES[m]+' moved to position '+(to+1)+' of '+o.length)};
 const save=()=>{try{localStorage.setItem(KEY,serialize(st));setToast('Saved in this browser')}catch{setToast('Could not save: browser storage is unavailable')}};
 const exportJson=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize(st)],{type:'application/json'}));
  a.download=((st.data.basics.name||'resume').trim().replace(/\s+/g,'-').toLowerCase())+'.resume.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);setToast('JSON downloaded')};
 const apply=(text,label)=>{const r=validateImport(text);if(r.errors){setErrs([label+' could not be loaded:',...r.errors])}else{setSt(r.state);setErrs([]);setToast('Loaded '+label)}};
 const onFile=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;apply(await f.text(),f.name)};
 const pdf=()=>{setTab('preview');const old=document.title;document.title=(st.data.basics.name||'Resume')+' - Resume';
  setTimeout(()=>{window.print();document.title=old},150)};
 const reset=()=>{if(confirm('Clear all fields? Export JSON first if you want a backup.'))setSt(defaultState())};
 const b=st.data.basics;

 return <div className="app" data-tab={tab}>
  <header className="topbar"><h1>Resume Builder</h1>
   <div className="tpl" role="group" aria-label="Template">{TEMPLATES.map(t=><button key={t.id} type="button" aria-pressed={st.template===t.id} onClick={()=>setSt({...st,template:t.id})}>{t.name}</button>)}</div>
   <div className="actions"><button type="button" onClick={save}>Save</button><button type="button" onClick={()=>file.current.click()}>Load JSON</button>
    <button type="button" onClick={exportJson}>Export JSON</button><button type="button" className="primary" onClick={pdf}>Export PDF</button>
    <input ref={file} type="file" accept="application/json,.json" hidden onChange={onFile}/></div></header>
  <nav className="tabs" aria-label="View"><button type="button" aria-pressed={tab==='form'} onClick={()=>setTab('form')}>Edit</button><button type="button" aria-pressed={tab==='preview'} onClick={()=>setTab('preview')}>Preview</button></nav>
  {errs.length>0&&<div className="errors" role="alert"><ul>{errs.map((e,i)=><li key={i}>{e}</li>)}</ul><button type="button" className="sm" onClick={()=>setErrs([])}>Dismiss</button></div>}
  <div className="main">
   <div className="pane-form">
    <div className="btnrow"><button type="button" className="sm" onClick={()=>apply(sample,'the sample resume')}>Load sample resume</button><button type="button" className="sm danger" onClick={reset}>Clear all</button></div>
    <details open><summary>Section order</summary>
     <p className="muted">Drag a section, or use the arrow buttons.</p>
     <ol className="order">{st.order.map((k,i)=><li key={k} draggable onDragStart={()=>setDrag(i)} onDragOver={e=>e.preventDefault()} onDrop={()=>{moveSec(drag,i);setDrag(null)}} className={drag===i?'dragging':''}>
      <span className="grip" aria-hidden="true">⋮⋮</span><span className="nm">{SECTION_TITLES[k]}</span>
      <button type="button" className="sm" aria-label={'Move '+SECTION_TITLES[k]+' up'} disabled={i===0} onClick={()=>moveSec(i,i-1)}>↑</button>
      <button type="button" className="sm" aria-label={'Move '+SECTION_TITLES[k]+' down'} disabled={i===st.order.length-1} onClick={()=>moveSec(i,i+1)}>↓</button></li>)}</ol>
     <div className="sr" aria-live="polite">{live}</div></details>
    <details open><summary>Name and contact</summary><Basics b={b} set={v=>setData('basics',v)}/></details>
    <details open><summary>Professional summary</summary><Field label="Summary" area value={st.data.summary} onChange={v=>setData('summary',v)}/></details>
    {SECTION_KEYS.filter(k=>k!=='summary').map(k=><details key={k} open={k==='experience'}><summary>{SECTION_TITLES[k]} ({st.data[k].length})</summary><ListEditor k={k} items={st.data[k]} set={v=>setData(k,v)}/></details>)}
   </div>
   <Preview st={st}/>
  </div>
  {toast&&<div className="toast" role="status">{toast}</div>}
 </div>;
}
