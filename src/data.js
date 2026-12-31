export const APP='resume-builder';
export const SECTION_KEYS=['summary','experience','education','projects','skills','certifications','achievements','languages'];
export const SECTION_TITLES={summary:'Professional Summary',experience:'Work Experience',education:'Education',projects:'Projects',skills:'Skills',certifications:'Certifications',achievements:'Achievements',languages:'Languages'};
export const TEMPLATES=[{id:'minimal',name:'Minimal'},{id:'modern',name:'Modern two-column'},{id:'academic',name:'Academic'}];
export const BASICS=[['name','Full name'],['title','Headline (e.g. Frontend Developer)'],['email','Email'],['phone','Phone'],['location','Location'],['website','Website'],['linkedin','LinkedIn / GitHub']];
// [field, label, 'area'?]
export const LIST_SCHEMA={
 experience:[['role','Role'],['company','Company'],['location','Location'],['start','Start'],['end','End'],['bullets','Highlights (one per line)','area']],
 education:[['school','Institution'],['degree','Degree / field'],['location','Location'],['start','Start'],['end','End'],['details','Details (GPA, thesis…)','area']],
 projects:[['name','Project name'],['link','Link'],['tech','Technologies'],['bullets','Highlights (one per line)','area']],
 skills:[['group','Category'],['items','Skills (comma separated)']],
 certifications:[['name','Certification'],['issuer','Issuer'],['date','Date']],
 achievements:[['text','Achievement','area']],
 languages:[['name','Language'],['level','Proficiency']]};
export const uid=()=>Math.random().toString(36).slice(2,9);
export const emptyResume=()=>({basics:Object.fromEntries(BASICS.map(([k])=>[k,''])),summary:'',experience:[],education:[],projects:[],skills:[],certifications:[],achievements:[],languages:[]});
export const defaultState=()=>({data:emptyResume(),template:'minimal',order:[...SECTION_KEYS]});
export const serialize=s=>JSON.stringify({app:APP,version:1,savedAt:new Date().toISOString(),template:s.template,order:s.order,data:s.data},null,2);

const str=v=>typeof v==='string';
// Returns {errors:[...]} or {state}. Never throws.
export function validateImport(text){
 const errors=[];let o;
 try{o=JSON.parse(text)}catch(e){return{errors:['The file is not valid JSON ('+e.message+').']}}
 if(!o||typeof o!=='object'||Array.isArray(o))return{errors:['The top level of the file must be a JSON object.']};
 if(o.app!==APP)errors.push('This is not a Resume Builder file (expected "app": "resume-builder").');
 if(o.version!==1)errors.push('Unsupported file version: '+JSON.stringify(o.version)+'. Expected 1.');
 if(!TEMPLATES.some(t=>t.id===o.template))errors.push('Unknown template '+JSON.stringify(o.template)+'. Use minimal, modern or academic.');
 if(!Array.isArray(o.order)||o.order.some(k=>!SECTION_KEYS.includes(k))||new Set(o.order).size!==o.order.length)
  errors.push('"order" must be a list of known section names with no repeats: '+SECTION_KEYS.join(', ')+'.');
 const d=o.data;
 if(!d||typeof d!=='object'||Array.isArray(d))errors.push('"data" is missing or is not an object.');
 else{
  if(!d.basics||typeof d.basics!=='object')errors.push('data.basics is missing.');
  else for(const [k] of BASICS)if(d.basics[k]!==undefined&&!str(d.basics[k]))errors.push('data.basics.'+k+' must be text.');
  if(d.summary!==undefined&&!str(d.summary))errors.push('data.summary must be text.');
  for(const k of SECTION_KEYS.filter(k=>k!=='summary')){
   if(!Array.isArray(d[k])){errors.push('data.'+k+' must be a list.');continue}
   d[k].forEach((e,i)=>{
    if(!e||typeof e!=='object'||Array.isArray(e))return errors.push('data.'+k+'['+i+'] must be an object.');
    for(const [f] of LIST_SCHEMA[k])if(e[f]!==undefined&&!str(e[f]))errors.push('data.'+k+'['+i+'].'+f+' must be text.')})}}
 if(errors.length)return{errors:errors.slice(0,8).concat(errors.length>8?['…and '+(errors.length-8)+' more problems.']:[])};
 const data=emptyResume();
 for(const [k] of BASICS)data.basics[k]=d.basics[k]||'';
 data.summary=d.summary||'';
 for(const k of SECTION_KEYS.filter(k=>k!=='summary'))
  data[k]=d[k].map(e=>({id:uid(),...Object.fromEntries(LIST_SCHEMA[k].map(([f])=>[f,e[f]||'']))}));
 return{state:{data,template:o.template,order:[...o.order,...SECTION_KEYS.filter(k=>!o.order.includes(k))]}};
}
