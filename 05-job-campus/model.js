'use strict';
const JobCampusModel=(()=>{
 const stages=['Saved','Applied','Assessment','Interview','Offer','Closed'];
 function record(x,id){
  const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  const company=clean(x?.company,70),role=clean(x?.role,80),stage=stages.includes(x?.stage)?x.stage:'Saved';
  const date=clean(x?.date,10),validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
  return company&&role&&typeof id==='string'&&id&&id.length<=90?{id,company,role,stage,date:validDate?date:''}:null;
 }
 function restore(raw){
  let x;try{x=typeof raw==='string'?JSON.parse(raw):raw;}catch{x={};}
  const rows=Array.isArray(x?.rows)?x.rows.slice(0,500):[],ids=new Set();
  return {rows:rows.map(r=>record(r,r?.id)).filter(r=>r&&!ids.has(r.id)&&ids.add(r.id)),practice:typeof x?.practice==='string'?x.practice.slice(0,1200):''};
 }
 return {stages,record,restore};
})();
if(typeof module!=='undefined')module.exports=JobCampusModel;
