import {useId} from 'react';
import {BASICS,LIST_SCHEMA,SECTION_TITLES,uid} from './data.js';
export function Field({label,value,onChange,area}){
 const id=useId();const P=area?'textarea':'input';
 return <div className="field"><label htmlFor={id}>{label}</label><P id={id} value={value} rows={area?3:undefined} onChange={e=>onChange(e.target.value)}/></div>;
}
export function Basics({b,set}){return <div className="grid2">{BASICS.map(([k,l])=><Field key={k} label={l} value={b[k]} onChange={v=>set({...b,[k]:v})}/>)}</div>}
export function ListEditor({k,items,set}){
 const upd=(i,f,v)=>set(items.map((e,j)=>j===i?{...e,[f]:v}:e));
 const move=(i,d)=>{const n=[...items];const t=i+d;if(t<0||t>=n.length)return;[n[i],n[t]]=[n[t],n[i]];set(n)};
 const label='entry';
 return <div>
  {items.length===0&&<p className="muted">No entries yet.</p>}
  {items.map((e,i)=><fieldset className="entry-card" key={e.id}><legend>{SECTION_TITLES[k]} entry {i+1}</legend>
   <div className="grid2">{LIST_SCHEMA[k].map(([f,l,a])=><div key={f} className={a?'full':''}><Field label={l} area={a} value={e[f]} onChange={v=>upd(i,f,v)}/></div>)}</div>
   <div className="btnrow"><button type="button" className="sm" disabled={i===0} onClick={()=>move(i,-1)}>Move up</button>
    <button type="button" className="sm" disabled={i===items.length-1} onClick={()=>move(i,1)}>Move down</button>
    <button type="button" className="sm danger" onClick={()=>set(items.filter((_,j)=>j!==i))}>Delete</button></div></fieldset>)}
  <button type="button" className="sm add" onClick={()=>set([...items,{id:uid(),...Object.fromEntries(LIST_SCHEMA[k].map(([f])=>[f,'']))}])}>Add {SECTION_TITLES[k].toLowerCase()} {label}</button></div>;
}
