'use strict';
(()=>{
const $=s=>document.querySelector(s),model=JobCampusModel,KEY='job-campus-v1';
let state=model.restore('');
let durable=true;
try{state=model.restore(localStorage.getItem(KEY));}catch{durable=false;}
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const link=(text,href)=>{const a=el('a',text);a.href=href;return a;};
const modules=JobCampusGuide;
function renderGuide(id){
 const m=modules.find(x=>x.id===id)||modules[0];
 const list=$('#module-list');list.replaceChildren();
 modules.forEach(x=>{const a=link(x.title,'#guide/'+x.id);if(x.id===m.id)a.setAttribute('aria-current','page');list.append(a);});
 const out=$('#module');out.replaceChildren();
 const h=el('h2',m.title);h.id='module-title';h.tabIndex=-1;out.append(h,el('p',m.description,'fine'));
 if(m.id==='rounds')out.append(el('p','Three rounds are one common example, not a fixed schedule. Follow the invitation for your actual round format.','round-note'));
 m.points.forEach((p,i)=>{
  const s=el('section',undefined,'point');s.id='point-'+(i+1);s.tabIndex=-1;
  s.append(el('p','POINT '+String(i+1).padStart(2,'0'),'kicker'),el('h3',p.title),el('p',p.body),CampusVisuals.create(m,p,i,el));
  const exercise=el('div',undefined,'exercise');exercise.append(el('strong','Try it'),el('p',p.practice));s.append(exercise);out.append(s);
 });
 $('#english-lab').hidden=m.id!=='english';if(m.id==='english')$('#practice').value=state.practice;
}
function save(message){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{durable=false;}$('#feedback').textContent=message+(durable?'':' Browser storage is unavailable; changes are temporary.');}
function fillStages(select,value){
 for(const s of model.stages){const o=el('option',s);o.value=s;o.selected=s===value;select.append(o);}
}
function renderTracker(){
 const list=$('#job-list');list.replaceChildren();$('#job-count').textContent=state.rows.length+' saved';
 if(!state.rows.length){list.append(el('li','No applications yet. You can add one above.','empty'));return;}
 for(const r of state.rows){
  const row=el('li',undefined,'job-row'),intro=el('div'),heading=el('strong',r.role),company=el('p',r.company,'fine');
  intro.append(heading,company);const stage=el('select');stage.setAttribute('aria-label','Stage for '+r.role+' at '+r.company);fillStages(stage,r.stage);
  const date=el('input');date.type='date';date.value=r.date;date.setAttribute('aria-label','Next date for '+r.role+' at '+r.company);
  const update=()=>{const result=model.record({...r,stage:stage.value,date:date.value},r.id);if(result){state.rows=state.rows.map(x=>x.id===r.id?result:x);save('Application updated.');}};
  stage.addEventListener('change',update);date.addEventListener('change',update);
  const remove=el('button','Remove');remove.type='button';remove.className='quiet';remove.setAttribute('aria-label','Remove '+r.role+' at '+r.company);
  remove.addEventListener('click',()=>{state.rows=state.rows.filter(x=>x.id!==r.id);renderTracker();$('#tracker-title').focus();save('Application removed.');});
  row.append(intro,stage,date,remove);list.append(row);
 }
}
fillStages($('#new-stage'),'Saved');
$('#job-form').addEventListener('submit',e=>{
 e.preventDefault();if(state.rows.length>=500){$('#feedback').textContent='Remove an application before adding another.';return;}
 const row=model.record(Object.fromEntries(new FormData(e.currentTarget)),crypto.randomUUID?.()||Date.now().toString(36));
 if(!row)return;
 state.rows=[row,...state.rows];e.currentTarget.reset();renderTracker();save('Application added.');
});
$('#save-practice').addEventListener('click',()=>{state.practice=$('#practice').value.trim().slice(0,1200);save('Your practice answer was saved.');});
function route(focus=false){
 const [view,id,point]=location.hash.slice(1).split('/');
 $('#intro').hidden=view==='guide'||view==='tracker';$('#guide').hidden=view!=='guide';$('#tracker').hidden=view!=='tracker';
 let target=$('#intro-title');
 if(view==='guide'){renderGuide(id);target=(point&&/^point-\d+$/.test(point)?document.getElementById(point):null)||(id?$('#module-title'):$('#guide-title'));}
 if(view==='tracker'){renderTracker();target=$('#tracker-title');}
 if(focus&&target){target.focus({preventScroll:true});target.scrollIntoView?.({block:'start'});}
}
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();});
window.addEventListener('hashchange',()=>route(true));route(!!location.hash);
})();
