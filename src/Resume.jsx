import {SECTION_TITLES} from './data.js';
const lines=s=>(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const span=(a,b)=>[a,b].filter(Boolean).join(' – ');
const has=(k,d)=>k==='summary'?!!d.summary.trim():d[k].length>0;
const Bullets=({t})=>lines(t).length?<ul>{lines(t).map((l,i)=><li key={i}>{l}</li>)}</ul>:null;

function Body({k,d}){
 const L=d[k];
 switch(k){
  case 'summary':return <p className="entry">{d.summary}</p>;
  case 'experience':return L.map(e=><div className="entry" key={e.id}><div className="row"><b>{e.role}</b><span className="dim">{span(e.start,e.end)}</span></div>
   <div className="sub">{[e.company,e.location].filter(Boolean).join(', ')}</div><Bullets t={e.bullets}/></div>);
  case 'education':return L.map(e=><div className="entry" key={e.id}><div className="row"><b>{e.school}</b><span className="dim">{span(e.start,e.end)}</span></div>
   <div className="sub">{[e.degree,e.location].filter(Boolean).join(', ')}</div>{e.details&&<p>{e.details}</p>}</div>);
  case 'projects':return L.map(e=><div className="entry" key={e.id}><div className="row"><b>{e.name}</b><span className="dim">{e.link}</span></div>
   {e.tech&&<div className="sub">{e.tech}</div>}<Bullets t={e.bullets}/></div>);
  case 'skills':return L.map(e=><p className="entry" key={e.id}>{e.group&&<b>{e.group}: </b>}{e.items}</p>);
  case 'certifications':return L.map(e=><div className="entry row" key={e.id}><span><b>{e.name}</b>{e.issuer&&', '+e.issuer}</span><span className="dim">{e.date}</span></div>);
  case 'achievements':return <ul>{L.map(e=><li key={e.id}>{e.text}</li>)}</ul>;
  case 'languages':return L.map(e=><p className="entry" key={e.id}><b>{e.name}</b>{e.level&&' – '+e.level}</p>);
 }
}
const Section=({k,d})=><section className={'sec s-'+k}><h2>{SECTION_TITLES[k]}</h2><Body k={k} d={d}/></section>;

function Header({b}){
 const contact=[b.email,b.phone,b.location,b.website,b.linkedin].filter(Boolean);
 return <header className="head"><h1>{b.name||'Your Name'}</h1>{b.title&&<div className="title">{b.title}</div>}
  <div className="contact">{contact.map((c,i)=><span key={i}>{c}</span>)}</div></header>;
}
const SIDE=['skills','languages','certifications'];
export default function Resume({st}){
 const {data,template,order}=st;const ks=order.filter(k=>has(k,data));
 const sec=k=><Section key={k} k={k} d={data}/>;
 if(template==='modern')return <div className="resume t-modern"><Header b={data.basics}/>
  <div className="cols"><aside>{ks.filter(k=>SIDE.includes(k)).map(sec)}</aside><main>{ks.filter(k=>!SIDE.includes(k)).map(sec)}</main></div></div>;
 return <div className={'resume t-'+template}><Header b={data.basics}/>{ks.map(sec)}</div>;
}
