/* Local data layer. All writes are persisted before the UI is refreshed. */
const Store = (() => {
  const key = 'urban-greening-v1';
  const health = ['Healthy','Needs Maintenance','Dead'];
  const statuses = ['Pending','In Progress','Resolved'];
  const categories = ['Damaged tree','Lack of watering','Garbage dumping','Neglected park or garden','Illegal tree cutting','Other environmental issue'];
  const spaceCategories = ['Public Park','Garden','Potential Plantation'];
  function seed() {
    const species = ['Neem','Banyan','Peepal','Mango','Gulmohar','Neem','Mango','Peepal','Banyan','Gulmohar'];
    const trees = species.map((s,i)=>({id:`T-${String(i+1).padStart(3,'0')}`,species:s,location:`Bidar sample site ${i+1}`,date:'2026-07-15',health:i===9?'Dead':i===4||i===7?'Needs Maintenance':'Healthy',remarks:i===9?'Replacement required':i===4||i===7?'Check watering':'Routine inspection',lat:17.91+i*.002,lng:77.50+(i%4)*.003,sample:true,adoption:i<3?{volunteer:`Sample volunteer ${i+1}`,date:'2026-08-01'}:null}));
    const spaces = ['Public Park','Garden','Potential Plantation','Public Park'].map((category,i)=>({id:`G-00${i+1}`,name:`Sample ${category} ${i+1}`,category,location:`Bidar demonstration zone ${i+1}`,lat:17.925+i*.003,lng:77.51+i*.002,sample:true}));
    const issues = categories.slice(0,5).map((category,i)=>({id:`R-00${i+1}`,category,location:`Bidar sample site ${i+1}`,description:`Simulated ${category.toLowerCase()} report for demonstration.`,date:'2026-08-10',status:statuses[i%3],sample:true}));
    return {trees,spaces,issues,next:{T:11,G:5,R:6}};
  }
  function load(){const raw=localStorage.getItem(key);if(raw===null){const initial=seed();save(initial);return initial;}const data=JSON.parse(raw);if(!Array.isArray(data.trees)||!Array.isArray(data.spaces)||!Array.isArray(data.issues)||!data.next)throw Error('Stored data is invalid. Use browser storage settings to recover or clear it.');return data;}
  function save(data){localStorage.setItem(key,JSON.stringify(data));}
  function change(fn){const data=load();fn(data);save(data);return data;}
  function id(data,prefix){return `${prefix}-${String(data.next[prefix]++).padStart(3,'0')}`;}
  function stats(d){return [d.trees.length,d.spaces.length,d.trees.filter(t=>t.health==='Healthy').length,d.trees.filter(t=>t.health==='Needs Maintenance').length,d.trees.filter(t=>t.adoption).length,d.issues.length];}
  function text(v,label){const s=String(v??'').trim();if(!s)throw Error(`${label} is required.`);return s;}
  function choice(v,options){if(!options.includes(v))throw Error('Invalid option.');return v;}
  function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  function date(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v||v>today())throw Error('Enter a valid date no later than today.');return v;}
  function coords(lat,lng,required=false){if(lat===''&&lng===''&&!required)return {lat:null,lng:null};if(lat===''||lng===''||!Number.isFinite(+lat)||!Number.isFinite(+lng)||Math.abs(+lat)>90||Math.abs(+lng)>180)throw Error('Enter both valid coordinates.');return {lat:+lat,lng:+lng};}
  function tree(values){return {species:text(values.species,'Species'),location:text(values.location,'Location'),date:date(values.date),health:choice(values.health,health),remarks:String(values.remarks??'').trim(),...coords(values.lat,values.lng)};}
  function find(d,id){const t=d.trees.find(t=>t.id===id);if(!t)throw Error('Tree no longer exists.');return t;}
  function addTree(v){return change(d=>d.trees.push({...tree(v),id:id(d,'T'),sample:false,adoption:null}));}
  function editTree(treeId,v){return change(d=>{const t=find(d,treeId);const updated=tree(v);if(t.adoption&&updated.date>t.adoption.date)throw Error('Plantation cannot be later than the existing adoption.');Object.assign(t,updated);});}
  function deleteTree(treeId){return change(d=>{find(d,treeId);d.trees=d.trees.filter(t=>t.id!==treeId);});}
  function adopt(treeId,v){return change(d=>{const t=find(d,treeId);if(t.adoption||t.health==='Dead')throw Error('This tree is not available for adoption.');const adoptionDate=date(v.date);if(adoptionDate<t.date)throw Error('Adoption cannot precede plantation.');t.adoption={volunteer:text(v.volunteer,'Volunteer name'),date:adoptionDate};});}
  function cancelAdoption(treeId){return change(d=>{find(d,treeId).adoption=null;});}
  function addSpace(v){return change(d=>d.spaces.push({id:id(d,'G'),name:text(v.name,'Name'),category:choice(v.category,spaceCategories),location:text(v.location,'Location'),...coords(v.lat,v.lng,true),sample:false}));}
  function addIssue(v){return change(d=>d.issues.push({id:id(d,'R'),category:choice(v.category,categories),location:text(v.location,'Location'),description:text(v.description,'Description'),date:date(v.date),status:'Pending',sample:false}));}
  function updateIssue(reportId,status){return change(d=>{const r=d.issues.find(r=>r.id===reportId);if(!r)throw Error('Report no longer exists.');r.status=choice(status,statuses);});}
  function reset(){const d=seed();save(d);return d;}
  return {load,stats,today,addTree,editTree,deleteTree,adopt,cancelAdoption,addSpace,addIssue,updateIssue,reset};
})();
