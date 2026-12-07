'use strict';
const CampusVisuals=(()=>{
const NS='http://www.w3.org/2000/svg';
const layouts={find:['timeline','funnel','branch','decision'],before:['matrix','split','hub','checklist','timeline'],english:['blocks','stairs','branch','loop'],rounds:['timebox','timeline','blocks','decision'],after:['loop','split','matrix','stairs'],placement:['funnel','checklist','branch','timeline']};
const names={timeline:'Timeline',funnel:'Narrowing funnel',branch:'Branch map',decision:'Decision flow',matrix:'Comparison matrix',split:'Before-and-after',hub:'Connection map',checklist:'Checklist',blocks:'Answer blocks',stairs:'Step ladder',loop:'Practice loop',timebox:'Timed plan'};
const labels={
 find:['Campus notice board','Search results and the employer’s careers page','A short alumni conversation','A suspicious message beside the official route'],
 before:['Match job requirements to evidence','Turn a vague resume line into a concrete one','Company product, role, and interview question','Interview-day calendar and tech checks','Joining an online interview'],
 english:['The three parts of a spoken introduction','Turn a project story into problem, action and result','A clarification exchange','Record, listen, and revise a practice answer'],
 rounds:['A timed assessment plan','A technical answer with an edge-case check','An HR answer using STAR','Compare a sample round order with the actual invite'],
 after:['Debrief notes and a new practice task','A short thank-you email','An application board with a next date','Move from a skill gap to a measurable goal'],
 placement:['Skills matched against employer roles','An approved one-page campus profile','A recruiter invitation with a clear request','From first outreach to the campus drive']
};
const tone={pink:'#fae0ed',rose:'#8c345e',yellow:'#fde78f',ink:'#292033',white:'#fffdfb',quiet:'#d9c4d2',lav:'#eadfee',green:'#e2efcf',warn:'#fbd8cc'};
function make(tag,attrs={},value){
 const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 if(value!==undefined)e.textContent=value;return e;
}
function b(g,x,y,w,h,fill='white',r=7){g.append(make('rect',{x,y,width:w,height:h,fill:tone[fill]||fill,stroke:tone.ink,'stroke-width':1.1,rx:r}));}
function circle(g,x,y,r,fill='yellow'){g.append(make('circle',{cx:x,cy:y,r,fill:tone[fill]||fill,stroke:tone.ink,'stroke-width':1.1}));}
function poly(g,points,fill='pink'){g.append(make('polygon',{points,fill:tone[fill]||fill,stroke:tone.ink,'stroke-width':1.15}));}
function line(g,d,color='ink',width=1.35){g.append(make('path',{d,fill:'none',stroke:tone[color]||color,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'}));}
function t(g,s,x,y,size=11,weight=650,color='ink',align='start'){g.append(make('text',{x,y,fill:tone[color]||color,'font-size':size,'font-family':'system-ui, sans-serif','font-weight':weight,'text-anchor':align},s));}
function fit(g,s,x,y,n=18,align='start',size=10){
 let words=s.split(' '),rows=[],row='';
 for(const w of words){if(row&&(row.length+w.length+1>n)){rows.push(row);row=w;}else row+=(row?' ':'')+w;}
 if(row)rows.push(row);
 rows.slice(0,3).forEach((v,i)=>t(g,v,x,y+i*12,size,700,'ink',align));
}
function panel(kind,alt,w=360,h=152){
 const s=make('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':alt,'data-visual':kind,focusable:'false'});
 const title=make('title',{},alt);s.append(title);return s;
}
function arrow(g,x,y,toX,toY,color='ink'){
 const a=Math.atan2(toY-y,toX-x),lng=5,w=.55;
 const x1=toX-lng*Math.cos(a-w),y1=toY-lng*Math.sin(a-w),x2=toX-lng*Math.cos(a+w),y2=toY-lng*Math.sin(a+w);
 line(g,'M'+x+' '+y+' L'+toX+' '+toY+' M'+x1+' '+y1+' L'+toX+' '+toY+' L'+x2+' '+y2,color);
}
function diagram(mode,d){
 const g=panel(mode,names[mode]+': '+d.join(' then '),360,120);
 const box=(i,x,y,w=104,h=37)=>{b(g,x,y,w,h,['pink','yellow','lav'][i]);fit(g,d[i],x+w/2,y+15,w>=100?17:12,'middle');};
 if(mode==='timeline'){
  line(g,'M49 49 H311','rose',2.4);
  [58,181,304].forEach((x,i)=>{circle(g,x,49,11,i===1?'yellow':'pink');t(g,String(i+1),x,53,10,800,'ink','middle');fit(g,d[i],x,77,17,'middle');});
 }else if(mode==='funnel'){
  [0,1,2].forEach(i=>{const x=15+i*35,y=7+i*36,w=330-i*70;poly(g,x+','+y+' '+(x+w)+','+y+' '+(x+w-14)+','+(y+30)+' '+(x+14)+','+(y+30),['pink','yellow','lav'][i]);fit(g,d[i],180,y+18,31,'middle',10.5);});
 }else if(mode==='branch'||mode==='hub'){
  box(0,9,41,115,42);box(1,225,10,123,40);box(2,225,71,123,40);
  line(g,'M125 62 H173 V30 H216 M173 62 V91 H216','rose',1.5);
  arrow(g,213,30,222,30);arrow(g,213,91,222,91);
  if(mode==='hub'){circle(g,173,62,8,'yellow');t(g,'+',173,65,10,850,'ink','middle');}
 }else if(mode==='decision'){
  box(0,8,44,96,37);poly(g,'176,20 226,62 176,103 126,62','yellow');
  fit(g,d[1],176,55,12,'middle',9.5);box(2,246,43,104,42);
  arrow(g,105,62,123,62);arrow(g,227,62,243,62);
 }else if(mode==='matrix'){
  b(g,25,8,310,105,'white');b(g,25,8,310,29,'lav',5);
  t(g,'Compare',36,27,10,800);t(g,'What you check',128,27,10,800);
  line(g,'M115 37 V111 M25 61 H335 M25 85 H335','quiet');
  d.forEach((s,i)=>{t(g,String(i+1).padStart(2,'0'),38,52+i*24,10,800,'rose');fit(g,s,128,52+i*24,28,'start',10.5);});
 }else if(mode==='split'){
  box(0,12,18,139,58);box(2,209,18,139,58);
  arrow(g,154,47,206,47,'rose');b(g,112,86,136,26,'yellow',10);fit(g,d[1],180,103,21,'middle',9.5);
 }else if(mode==='checklist'){
  b(g,29,9,302,101,'white');
  d.forEach((s,i)=>{const y=30+i*27;b(g,45,y-11,15,15,i===2?'yellow':'pink',3);line(g,'M48 '+(y-4)+' l3 3 l5 -7','rose',1.8);fit(g,s,74,y,26,'start',11);if(i<2)line(g,'M44 '+(y+9)+' H315','quiet');});
 }else if(mode==='stairs'){
  line(g,'M6 114 H116 V85 H234 V56 H353','rose',2);
  box(0,11,69,101,37);box(1,126,40,101,37);box(2,241,11,101,37);
 }else if(mode==='loop'){
  line(g,'M82 28 Q176 -6 276 29 M296 53 Q317 89 236 101 M154 102 Q61 101 61 62','rose',1.4);
  arrow(g,263,24,276,29,'rose');arrow(g,251,100,236,101,'rose');arrow(g,61,72,61,62,'rose');
  box(0,15,22,104,38);box(1,241,22,105,38);box(2,126,77,107,37);
 }else if(mode==='timebox'){
  [0,1,2].forEach(i=>{const x=19+i*108;b(g,x,22,104,20,['pink','yellow','green'][i],4);t(g,String(i+1),x+52,36,11,800,'ink','middle');fit(g,d[i],x+52,67,16,'middle',10);});
  line(g,'M19 98 H341 M19 94 V102 M127 94 V102 M235 94 V102 M341 94 V102','rose',1.5);
 }else{
  d.forEach((s,i)=>{const x=9+i*117;box(i,x,22,106,69);t(g,String(i+1).padStart(2,'0'),x+53,78,13,850,'rose','middle');});
 }
 return g;
}
function art(id,i,alt){
 const g=panel(id+'-'+i,'Illustrated example: '+alt);
 const R=(...a)=>b(g,...a),T=(...a)=>t(g,...a),F=(...a)=>fit(g,...a),L=(...a)=>line(g,...a),C=(...a)=>circle(g,...a),P=(...a)=>poly(g,...a),A=(...a)=>arrow(g,...a);
 const row=(y,l,r)=>{T(l,28,y);T(r,192,y,10);L('M22 '+(y+7)+' H338','quiet');};
 const key=id+'-'+i;
 switch(key){
 case 'find-0':
  R(24,16,312,120,'lav');R(52,27,257,99,'white',4);C(180,30,4,'rose');
  T('PLACEMENT NOTICE',67,50,11,900);T('Graduate Engineer Trainee',67,70,14,800);T('Eligible: final-year engineering',67,87,10);
  R(65,95,128,20,'yellow',4);T('Apply by 18 March',74,108,10,800);break;
 case 'find-1':
  R(12,14,335,124,'white');R(24,25,309,25,'lav',4);T('Search: Frontend Intern',36,42,11,750);
  R(24,61,134,62,'pink',4);T('Search result',34,80);T('Frontend Intern',34,102,10);
  A(159,92,178,92);R(181,61,151,62,'green',4);T('Official careers page',191,80,10,800);T('Role ✓   Eligibility ✓',191,102,10);break;
 case 'find-2':
  C(33,33,13,'yellow');T('A',33,37,11,850,'ink','middle');R(52,16,274,44,'pink');T('Student: Is there advice for this internship?',65,42,10);
  R(33,80,274,44,'lav');T('Alumnus: Check the official role link.',45,106);C(327,105,13,'green');T('B',327,109,11,850,'ink','middle');break;
 case 'find-3':
  R(12,23,155,108,'warn');R(193,23,155,108,'green');
  T('UNKNOWN MESSAGE',24,44,10,850);T('“Pay to confirm the job.”',24,68,10);L('M66 93 l13 13 m0 -13 l-13 13','rose',3);
  T('OFFICIAL CHANNEL',205,44,10,850);T('Find the role yourself.',205,68,10);L('M242 99 l8 8 l16 -16','rose',3);break;
 case 'before-0':
  R(12,18,335,117,'white');R(12,18,335,27,'yellow',6);T('Job requirement',26,36);T('Evidence you can explain',192,36);
  row(64,'API integration','Weather: live forecast');row(92,'Testing','Offline fallback test');row(120,'Mobile layout','Narrow-screen check');break;
 case 'before-1':
  R(17,15,135,120,'white');T('BEFORE',30,39,10,850);L('M30 47 H136','quiet');F('Made a weather website',30,65,17);
  A(154,74,183,74,'rose');R(189,15,155,120,'green');T('AFTER',202,39,10,850);L('M202 47 H328','quiet');F('Built city search and checked mobile',202,65,20);T('Action + evidence',202,120,9,800,'rose');break;
 case 'before-2':
  C(181,69,33,'yellow');T('Company',181,74,11,800,'ink','middle');R(14,24,95,35,'pink');T('Product',61,46,10,800,'ink','middle');R(14,100,95,35,'lav');T('Role',61,122,10,800,'ink','middle');R(252,48,94,48,'green');F('Your question',299,66,13,'middle');
  L('M109 42 L151 58 M109 117 L151 83 M215 70 H252','rose',1.6);break;
 case 'before-3':
  R(20,19,146,115,'white');R(20,19,146,23,'pink',5);T('INTERVIEW DAY',31,35,10,850);
  for(let k=0;k<3;k++)for(let j=0;j<4;j++)R(31+29*j,53+22*k,20,14,k===1&&j===2?'yellow':'white',2);
  T('Audio ✓',200,47,12);T('Camera ✓',200,78,12);T('Backup link ✓',200,109,12);break;
 case 'before-4':
  R(43,15,274,101,'ink');R(54,24,252,79,'lav',4);R(68,37,142,53,'white',4);C(108,55,9,'pink');L('M94 80 Q108 63 123 80','rose',2);
  R(223,45,69,35,'yellow',4);T('Clarify',256,66,10,800,'ink','middle');P('25,127 335,127 315,137 45,137','pink');break;
 case 'english-0':
  R(18,17,242,30,'pink');T('01  I’m a second-year B.Tech student.',28,36,10.5);
  R(64,58,278,32,'yellow');T('02  I built a weather app.',76,78);
  R(18,101,274,33,'lav');T('03  I’m looking for a web internship.',28,122,10.5);break;
 case 'english-1':
  R(15,78,101,58,'pink');T('Problem',27,99);T('Page shifts',27,121,9);
  R(129,48,101,88,'yellow');T('Action',141,72);T('Contain scroll',141,94,9);
  R(243,14,102,122,'green');T('Result',255,39);T('Checked on phone',255,61,9);break;
 case 'english-2':
  R(18,20,282,33,'lav');T('Interviewer: Explain your approach.',29,42,10.5);
  R(60,64,282,33,'pink');T('Student: Should I include edge cases?',71,85,10);
  R(18,106,242,29,'yellow');T('Interviewer: Yes, please.',29,125,10.5);break;
 case 'english-3':
  C(73,72,45,'lav');line(g,'M63 65 a10 10 0 1 1 20 0 v12 a10 10 0 1 1 -20 0 z M56 77 q0 19 17 19 q17 0 17 -19 M73 96 V105','rose',2);
  L('M133 71 q9 -35 19 0 t19 0 t19 0 t19 0 t19 0','rose',2);
  R(239,26,104,103,'white');T('Improve one',250,50,10,800);T('unclear line',250,66,10,800);L('M250 79 H329 M250 91 H315 M250 103 H322','quiet');break;
 case 'rounds-0':
  C(69,72,48,'yellow');L('M69 35 V72 L93 85','rose',3);T('TIMEBOX',69,124,10,850,'ink','middle');
  R(136,28,208,24,'pink');T('1 · Read the instructions',147,44,10);
  R(136,64,208,24,'lav');T('2 · Solve the questions',147,80,10);R(136,100,208,24,'green');T('3 · Review and submit',147,116,10);break;
 case 'rounds-1':
  R(13,22,195,102,'ink');T('FUNCTION / CART',27,45,10,850,'yellow');
  T('add(item, quantity)',27,67,10,750,'white');T('Check quantity > 0',27,90,10,750,'white');
  R(222,22,125,102,'green');T('Test cases',234,44);T('1 bag → accepted',234,68,9.5);T('0 bags → reject',234,90,9.5);break;
 case 'rounds-2':
  ['Situation','Task','Action','Result'].forEach((v,j)=>{const x=12+j*88;R(x,26,76,96,['pink','yellow','lav','green'][j]);T(v[0],x+38,67,27,900,'ink','middle');T(v,x+38,96,9.5,800,'ink','middle');});break;
 case 'rounds-3':
  R(18,14,321,124,'white');T('INTERVIEW INVITE',32,39,11,900);T('Example hiring schedule',32,58,10,800,'rose');
  const a=['10:00  Assessment','11:30  Team interview','Later   HR call, if shortlisted'];a.forEach((v,j)=>{const y=78+j*18;C(37,y-3,3,'yellow');T(v,47,y,10);});break;
 case 'after-0':
  R(31,17,182,116,'white');L('M48 29 V124','rose',1.7);T('Interview debrief',60,45,12,850);T('Question: explain the data flow',60,67,9);T('Gap: show a concrete example',60,92,9);
  R(190,65,147,56,'yellow',4);F('Next: draw three boxes',202,87,20,'start',10);break;
 case 'after-1':
  R(21,20,317,112,'white');R(21,20,317,26,'pink',5);T('SUBJECT: Thank you for the interview',31,37,10,850);
  T('Thank you for discussing the frontend role.',33,68,10.5);T('I enjoyed learning how interns contribute.',33,92,10.5);L('M34 114 H133','quiet');break;
 case 'after-2':
  ['Applied','Interview','Closed'].forEach((v,j)=>{const x=12+j*116;R(x,20,104,113,['lav','yellow','green'][j]);T(v,x+10,42,11,850);L('M'+(x+8)+' 49 h86','quiet');});
  R(134,60,91,54,'white',4);T('Frontend Intern',142,80,9,750);T('Next: 18 March',142,99,9,800,'rose');break;
 case 'after-3':
  const xs=[39,112,185,258],ys=[106,85,64,43];L('M39 106 H88 V85 H160 V64 H232 V43 H330','rose',2.4);
  xs.forEach((x,j)=>C(x,ys[j],7,j===3?'green':'yellow'));
  T('Skill gap',20,130,10);T('Practice out loud',211,130,10);T('Two-minute goal',217,25,10,850);break;
 case 'placement-0':
  R(16,20,123,111,'pink');T('STUDENT SKILLS',27,43,10,850);T('React · SQL',27,65,10);T('Project testing',27,86,10);
  R(220,20,123,111,'green');T('EMPLOYER NEEDS',229,43,10,850);T('Frontend intern',229,65,10);T('QA trainee',229,86,10);
  A(146,61,211,61);A(146,84,211,84);break;
 case 'placement-1':
  R(83,12,197,128,'white');R(83,12,197,24,'pink',5);T('CAMPUS PROFILE',99,29,10,900);
  ['Programs & graduation year','Skills and hiring windows','Official placement contact'].forEach((v,j)=>{const y=55+j*24;R(98,y-9,10,10,'yellow',2);T(v,116,y,10);});break;
 case 'placement-2':
  R(18,17,324,118,'white');R(18,17,324,27,'lav',5);T('SUBJECT: Campus hiring conversation',30,35,10,850);
  T('Our students have built web and data projects.',30,64,10);T('We can share an approved campus profile.',30,86,10);
  R(30,100,215,22,'yellow',4);T('Ask: Would a short call work?',41,115,10,850);break;
 case 'placement-3':
  L('M30 76 H330','rose',2.4);
  [[33,'Invite'],[130,'Follow up'],[226,'Agree process'],[327,'Announce']].forEach(([x,v],j)=>{C(x,76,8,j===3?'green':'yellow');T(v,x,j%2?106:55,9,800,'ink','middle');});break;
 }
 return g;
}
function create(m,p,i,el){
 const mode=layouts[m.id][i],caption=labels[m.id][i],grid=el('div',undefined,'point-visuals');
 const pair=[['Process diagram · '+names[mode],diagram(mode,p.diagram),p.diagram.join(' → ')],['Illustrated example',art(m.id,i,caption),caption+'.']];
 for(const [label,image,txt] of pair){
  const f=el('figure');f.append(el('p',label,'kicker'),image,el('figcaption',txt));grid.append(f);
 }
 return grid;
}
return {create};
})();
