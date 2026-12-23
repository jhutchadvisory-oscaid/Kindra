/* p56: keep it current. Out-of-date dates and records, fixed in one tap; gates at the moments that matter;
   Kindra suggesting updates from emails and meetings; and a data health score for each person and the firm. */
const DAY56=864e5;
const ymd56=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const wks56=ms=>Math.max(1,Math.round(ms/(7*DAY56)));
const plusM56=(d,n=1)=>{const x=pd(d&&d>today()?d:today());const y=new Date(x.getFullYear(),x.getMonth()+n,Math.min(x.getDate(),28));return ymd56(y)};
const STAGEP56=o=>(P().stages.find(s=>s.id===o.stage)?.p)??0;

/* ---------- what is out of date ---------- */
function curIssues(){const t=today();const L=[];
 arr('opps').filter(isOpen).forEach(o=>{const co=coName(o.companyId);
  if(o.close&&o.close<t)L.push({k:'close',id:'o:'+o.id+':close',owner:o.owner,kind:'Deal',title:o.name,sub:`${co} · close date was ${fd(o.close)}`,why:'Past its close date',w:3,ref:o,go:'bid-'+o.id,fix:[['push','Push a month'],['date','Pick a date'],['lost','Mark as lost']]});
  else if(STAGEP56(o)>=40&&(!o.close||!(+o.value)))L.push({k:'missing',id:'o:'+o.id+':missing',owner:o.owner,kind:'Deal',title:o.name,sub:`${co} · ${!(+o.value)?'no value':''}${!(+o.value)&&!o.close?' and ':''}${!o.close?'no close date':''}`,why:'Missing the basics',w:2,ref:o,go:'bid-'+o.id,fix:[['basics','Add them now']]});
  else if(Date.now()-(o.updated||0)>28*DAY56)L.push({k:'quiet',id:'o:'+o.id+':quiet',owner:o.owner,kind:'Deal',title:o.name,sub:`${co} · ${gbp(o.value)} · closes ${o.close?fd(o.close):'no date'}`,why:`No update for ${wks56(Date.now()-(o.updated||0))} weeks`,w:1,ref:o,go:'bid-'+o.id,fix:[['ok','Still on track'],['push','Push a month'],['lost','Mark as lost']]})});
 arr('opps').filter(o=>o.stage==='won'&&(o.wonDate||'')>=addD(t,-120)&&!(o.comm?.start&&o.comm?.end)&&!arr('projects').some(j=>j.oppId===o.id))
  .forEach(o=>L.push({k:'wondates',id:'o:'+o.id+':wondates',owner:o.owner,kind:'Deal',title:o.name,sub:`${coName(o.companyId)} · won ${fd(o.wonDate)}`,why:'Won, but no start or end date',w:2,ref:o,go:'bid-'+o.id,fix:[['dates','Add dates']]}));
 arr('projects').filter(j=>j.status!=='Closed').forEach(j=>{
  if(j.end&&j.end<t)L.push({k:'pjend',id:'p:'+j.id+':end',owner:j.pm||j.lead,kind:'Project',title:j.name,sub:`${coName(j.companyId)} · was due to finish ${fd(j.end)}`,why:'Past its end date',w:3,ref:j,go:'project-'+j.id,fix:[['extend','Extend a month'],['pdate','New end date'],['close','Close it']]})});
 if(canApp('deploy'))arr('dtasks').filter(x=>x.status!=='done'&&x.due&&x.due<addD(t,-3)).forEach(x=>L.push({k:'task',id:'d:'+x.id,owner:x.owner,kind:'Task',title:x.title,sub:`${S.dplans[x.plan]?.name||''} · was due ${fd(x.due)}`,why:'Overdue task',w:1,ref:x,go:'kdp-'+x.plan,fix:[['tdone','Done'],['tweek','Move to next week']]}));
 if(canApp('bid'))arr('tenders').filter(x=>['identified','qualify','writing','review'].includes(x.stage)&&x.deadline&&x.deadline<t).forEach(x=>L.push({k:'bid',id:'b:'+x.id,owner:x.bm,kind:'Bid',title:x.title,sub:`${x.buyer||''} · deadline was ${fd(x.deadline)}`,why:'Deadline passed, still open',w:2,ref:x,go:'kbt-'+x.id,fix:[['bsub','Submitted'],['bnob','No bid']]}));
 const snz=P().snooze56||{};return L.filter(x=>!(snz[x.id]&&snz[x.id]>t)).sort((a,b)=>b.w-a.w)}
function curOwned(n){return arr('opps').filter(o=>isOpen(o)&&o.owner===n).length+arr('projects').filter(j=>j.status!=='Closed'&&(j.pm||j.lead)===n).length+(canApp('deploy')?arr('dtasks').filter(x=>x.status!=='done'&&x.owner===n).length:0)}
function curScore(n,iss=curIssues()){const own=n?curOwned(n):arr('opps').filter(isOpen).length+arr('projects').filter(j=>j.status!=='Closed').length+(canApp('deploy')?arr('dtasks').filter(x=>x.status!=='done').length:0);
 const mine=n?iss.filter(x=>x.owner===n):iss;const bad=mine.reduce((a,x)=>a+x.w,0);if(!own)return 100;return Math.max(0,Math.round(100-bad/own/3*100))}

/* ---------- Kindra suggests the update, from what's in emails, calls and meetings ---------- */
const MON56=['january','february','march','april','may','june','july','august','september','october','november','december'];
function curSuggest(){const t=today();const dis=P().sugdis56||{};const out=[];
 arr('activities').filter(a=>a.date>=addD(t,-30)&&(a.notes||a.subject)).forEach(a=>{const txt=((a.subject||'')+' '+(a.notes||'')).toLowerCase();
  if(!/(push|pushed|delay|slip|moved|move|later|start|kick off|kick-off|sign|not until|wait)/.test(txt))return;
  const m=txt.match(/(?:to|until|in|from|by|for|early|late|mid)\s+(?:early |late |mid )?(january|february|march|april|may|june|july|august|september|october|november|december)/);if(!m)return;
  const mi=MON56.indexOf(m[1]);const now=new Date();let y=now.getFullYear();if(mi<now.getMonth())y++;const d=ymd56(new Date(y,mi+1,0));
  const o=a.oppId&&S.opps[a.oppId];const j=a.projectId&&S.projects[a.projectId];
  if(o&&isOpen(o)&&o.close!==d&&!dis['s:'+a.id])out.push({id:'s:'+a.id,a,kind:'Deal',ref:o,field:'close',from:o.close,to:d,title:o.name,line:`Move the close date from ${o.close?fd(o.close):'none'} to ${fd(d)}?`,src:`${a.type||'Note'} ${a.contactId&&S.contacts[a.contactId]?'with '+S.contacts[a.contactId].first+' '+S.contacts[a.contactId].last:''} on ${fd(a.date)}`,quote:(a.notes||a.subject).slice(0,160)});
  else if(j&&j.status!=='Closed'&&j.end!==d&&!dis['s:'+a.id])out.push({id:'s:'+a.id,a,kind:'Project',ref:j,field:'end',from:j.end,to:d,title:j.name,line:`Move the end date from ${fd(j.end)} to ${fd(d)}?`,src:`${a.type||'Note'} on ${fd(a.date)}`,quote:(a.notes||a.subject).slice(0,160)})});
 return out}

/* ---------- the view ---------- */
UI.curWho=UI.curWho||'me';
function vCurrent(){const iss=curIssues();const mine=UI.curWho==='me'?iss.filter(x=>x.owner===me()):iss;const sug=curSuggest().filter(s=>UI.curWho!=='me'||(s.ref.owner||s.ref.pm||s.ref.lead)===me());
 const sc=UI.curWho==='me'?curScore(me(),iss):curScore(null,iss);const mins=Math.max(1,Math.round((mine.length*15+sug.length*8)/60));
 const people=[...new Set([...team30(),...iss.map(x=>x.owner)].filter(Boolean))].map(n=>({n,s:curScore(n,iss),c:iss.filter(x=>x.owner===n).length})).filter(x=>curOwned(x.n)>0).sort((a,b)=>a.s-b.s);
 const groups=[['close','Past their close date'],['pjend','Projects past their end date'],['missing','Missing the basics'],['wondates','Won without dates'],['bid','Bids past their deadline'],['quiet','Gone quiet'],['task','Overdue tasks']];
 return`<div class="ph"><div><div class="eyebrow">Keep it current</div><h1>${mine.length+sug.length?`${mine.length+sug.length} thing${mine.length+sug.length===1?'':'s'} to update, <em>about ${mins} minute${mins===1?'':'s'}</em>`:'Everything is up to date'}</h1><p>Dates that have passed, deals that have gone quiet and anything missing. Each one takes a tap.</p></div><div class="seg"><button class="${UI.curWho==='me'?'on':''}" data-act="curwho" data-v="me">Mine</button><button class="${UI.curWho!=='me'?'on':''}" data-act="curwho" data-v="all">Everyone</button></div></div>
 <div class="curtop"><div class="card curscore"><div class="cring" style="--p:${sc};--cc:${sc>=85?'#2f9e44':sc>=65?'#f59f00':'#e03131'}"><b>${sc}</b></div><div><small class="note">${UI.curWho==='me'?'Your':'The firm\'s'} data health</small><p>${sc>=85?'Your pipeline can be trusted. Forecasts built on it will hold.':sc>=65?'Mostly current. A few dates and deals need a look.':'Forecasts built on this will be off. Worth ten minutes today.'}</p></div></div>
 ${UI.curWho!=='me'?`<div class="card curteam"><h3>By person<span class="r">lowest first</span></h3>${people.map(x=>`<div class="curp"><span>${esc(x.n)}</span><i><em style="width:${x.s}%;background:${x.s>=85?'#2f9e44':x.s>=65?'#f59f00':'#e03131'}"></em></i><b>${x.s}</b><small>${x.c} to fix</small></div>`).join('')}<div class="row55"><button class="btn sm" data-act="curnudge">${icon('mail')}Draft a reminder to the team</button></div></div>`:''}</div>
 ${sug.length?`<div class="card cursug"><h3>${icon('sparkles')}Kindra noticed<span class="r">from emails, calls and meetings</span></h3>${sug.map(s=>`<div class="curs"><div><small>${esc(s.kind)} · ${esc(s.title)}</small><b>${esc(s.line)}</b><p class="note">“${esc(s.quote)}” · ${esc(s.src)}</p></div><div class="curb"><button class="btn sm pri" data-act="cursok" data-v="${s.id}">${icon('check')}Update it</button><button class="btn sm ghost" data-act="cursno" data-v="${s.id}">Not now</button></div></div>`).join('')}</div>`:''}
 ${groups.map(([k,n])=>{const g=mine.filter(x=>x.k===k);if(!g.length)return'';const lim=UI['curall_'+k]?g.length:6;return`<div class="card curg"><h3>${esc(n)}<span class="r">${g.length}</span></h3>${g.slice(0,lim).map(x=>`<div class="curi" data-cid="${esc(x.id)}"><div class="curt" data-go="${x.go}"><small>${esc(x.kind)}${UI.curWho!=='me'&&x.owner?' · '+esc(x.owner):''} · ${esc(x.why)}</small><b>${esc(x.title)}</b><span>${esc(x.sub)}</span></div><div class="curb">${x.fix.map(([f,l],i)=>`<button class="btn sm${i===0?' pri':''}" data-act="curfix" data-f="${f}" data-v="${esc(x.id)}">${l}</button>`).join('')}<button class="ib" data-act="cursnz" data-v="${esc(x.id)}" title="Ask me next week">${icon('clock')}</button></div></div>`).join('')}${g.length>lim?`<button class="btn sm ghost" data-act="curmore" data-v="${k}">Show all ${g.length}</button>`:''}</div>`}).join('')}
 ${!mine.length&&!sug.length?`<div class="card curdone">${icon('circle-check')}<b>Nothing to update.</b><span class="note">Kindra checks again every day and will let you know.</span></div>`:''}`}
A.curwho=a=>{UI.curWho=a.dataset.v;render()};
A.curmore=a=>{UI['curall_'+a.dataset.v]=1;render()};
function curFind(id){return curIssues().find(x=>x.id===id)}
function curDone(id,msg){const el=document.querySelector(`[data-cid="${CSS.escape(id)}"]`);if(el){el.classList.add('gone');setTimeout(render,420)}else render();if(msg)toast(msg)}
A.curfix=a=>{const x=curFind(a.dataset.v);if(!x)return;const f=a.dataset.f,r=x.ref;
 if(f==='push'){r.close=plusM56(r.close);put('opps',r,true);curDone(x.id,`Close date now ${fd(r.close)}`)}
 else if(f==='ok'){put('opps',r,true);logAct(`Checked ${r.name}: still on track`,{oppId:r.id});curDone(x.id,'Marked as still on track')}
 else if(f==='lost'){window.__NOWL=0;moveStage(r,'lost');curDone(x.id)}
 else if(f==='date'||f==='basics')curOppForm(r,null,()=>curDone(x.id,'Updated'));
 else if(f==='dates')curWonForm(r,()=>curDone(x.id,'Dates added'));
 else if(f==='extend'){r.end=plusM56(r.end);put('projects',r,true);curDone(x.id,`End date now ${fd(r.end)}`)}
 else if(f==='pdate')curDateForm('New end date for '+r.name,r.end&&r.end>today()?r.end:plusM56(r.end),d=>{r.end=d;put('projects',r,true);curDone(x.id,`End date now ${fd(d)}`)},true);
 else if(f==='close'){r.status='Closed';r.closedAt=today();put('projects',r,true);curDone(x.id,'Project closed')}
 else if(f==='tdone'){r.status='done';r.doneAt=today();put('dtasks',r,true);curDone(x.id,'Done')}
 else if(f==='tweek'){r.due=addD(today(),7);put('dtasks',r,true);curDone(x.id,'Moved to next week')}
 else if(f==='bsub'){r.stage='submitted';put('tenders',r,true);curDone(x.id,'Marked as submitted')}
 else if(f==='bnob'){r.stage='nobid';put('tenders',r,true);curDone(x.id,'Marked as no bid')}};
A.cursnz=a=>{const p=P();p.snooze56={...(p.snooze56||{}),[a.dataset.v]:addD(today(),7)};rawPut('config',p);curDone(a.dataset.v,'Kindra will ask again next week')};
A.cursok=a=>{const s=curSuggest().find(x=>x.id===a.dataset.v);if(!s)return;s.ref[s.field]=s.to;put(s.kind==='Deal'?'opps':'projects',s.ref,true);const p=P();p.sugdis56={...(p.sugdis56||{}),[s.id]:1};rawPut('config',p);toast(`${s.title}: ${s.field==='close'?'close':'end'} date now ${fd(s.to)}`);render()};
A.cursno=a=>{const p=P();p.sugdis56={...(p.sugdis56||{}),[a.dataset.v]:1};rawPut('config',p);render()};
A.curnudge=()=>{const iss=curIssues();const ppl=[...new Set(iss.map(x=>x.owner).filter(Boolean))];draftMail('',`Two minutes to keep Kindra current`,`Hi all,\n\nBefore the pipeline review, could everyone spend a couple of minutes on Keep it current in Kindra? Each item takes a tap.\n\n${ppl.map(n=>`${n}: ${iss.filter(x=>x.owner===n).length} to update`).join('\n')}\n\nThanks,\n${me().split(' ')[0]}`)};

/* ---------- small forms used by fixes and gates ---------- */
function curDateForm(title,v,cb,center){window._cur56=cb;openModal(head(esc(title),'')+`<div class="pb"><div class="form">${fld('Date',inp('cur_d',v,'date'),1)}</div></div><div class="pf"><span></span><button class="btn pri" data-act="curdate">Save</button></div>`,'center')}
A.curdate=()=>{const d=val('cur_d');if(!d){toast('Pick a date');return}closeModal();window._cur56?.(d)};
function curOppForm(o,st,cb){window._cur56o={o,st,cb};const tgt=st?P().stages.find(s=>s.id===st):null;
 openModal(head(tgt?`Before ${esc(o.name)} moves to ${esc(tgt.name.replace(/\s*\(.*\)/,''))}`:'Bring this deal up to date',tgt?'A forecast is only as good as its dates and values. These two keep it honest.':esc(o.name))+`<div class="pb"><div class="form">${fld('Value (£)',inp('cur_v',o.value||'','number'))}${fld('Expected close date',inp('cur_c',o.close&&o.close>=today()?o.close:plusM56(o.close),'date'))}</div></div><div class="pf"><span></span><button class="btn pri" data-act="curopp">${tgt?'Save and move':'Save'}</button></div>`,'center')}
A.curopp=()=>{const{o,st,cb}=window._cur56o;const v=+val('cur_v'),c=val('cur_c');if(!v||!c){toast('Add both a value and a close date');return}if(c<today()){toast('The close date needs to be today or later');return}o.value=v;o.close=c;put('opps',o,true);closeModal();if(st)_moveStage56(o,st);cb?.();render()};
function curWonForm(o,cb,st){window._cur56w={o,cb,st};const s0=o.comm?.start||addD(today(),14);
 openModal(head(st?`${esc(o.name)} is won. When does it start?`:'When does this work run?','Delivery, capacity and invoicing all plan from these dates.')+`<div class="pb"><div class="form">${fld('Start date',inp('cur_s',s0,'date'))}${fld('End date',inp('cur_e',o.comm?.end||addD(s0,90),'date'))}</div></div><div class="pf">${st?`<button class="btn sm ghost" data-act="curwonskip">Add later</button>`:'<span></span>'}<button class="btn pri" data-act="curwon">${st?'Save and mark won':'Save'}</button></div>`,'center')}
A.curwon=()=>{const{o,cb,st}=window._cur56w;const s=val('cur_s'),e=val('cur_e');if(!s||!e){toast('Add both dates');return}if(e<s){toast('The end date needs to be after the start');return}o.comm={...(o.comm||{}),start:s,end:e};o.start=s;o.end=e;put('opps',o,true);closeModal();if(st)_moveStage56(o,st);cb?.();render()};
A.curwonskip=()=>{const{o,st}=window._cur56w;closeModal();_moveStage56(o,st);toast('Kindra will remind you to add the dates')};

/* ---------- gates at the moments that matter ---------- */
const _moveStage56=moveStage;moveStage=function(o,st){const tp=(P().stages.find(s=>s.id===st)?.p)??0;
 if(st!=='lost'&&st!=='won'&&tp>=40&&(!(+o.value)||!o.close||o.close<today())&&!window.__NOGATE56){curOppForm(o,st);return}
 if(st==='won'&&o.stage!=='won'&&!(o.comm?.start&&o.comm?.end)&&!window.__NOGATE56){curWonForm(o,null,st);return}
 return _moveStage56(o,st)};
/* a live project past its end date says so, with the fix right there */
const _vProject56=vProject;vProject=function(id){const h=_vProject56(id);const j=S.projects[id];if(!j||j.status==='Closed'||!j.end||j.end>=today())return h;const b=`<div class="curban">${icon('calendar-clock')}<div><b>This project was due to finish on ${fd(j.end)}</b><span>Give it a new end date or close it, so capacity, forecasts and billing stay right.</span></div><div class="curb"><button class="btn sm pri" data-act="curfix" data-f="extend" data-v="p:${j.id}:end">Extend a month</button><button class="btn sm" data-act="curfix" data-f="pdate" data-v="p:${j.id}:end">New date</button><button class="btn sm ghost" data-act="curfix" data-f="close" data-v="p:${j.id}:end">Close it</button></div></div>`;const i=h.indexOf('<div class="kpis');return i>0?h.slice(0,i)+b+h.slice(i):b+h};

/* ---------- making it visible ---------- */
/* home: a quiet strip when there's something to do */
const _vHome56=vHome;vHome=function(){const h=_vHome56();const iss=curIssues().filter(x=>x.owner===me());const sg=curSuggest().filter(s=>(s.ref.owner||s.ref.pm||s.ref.lead)===me());const n=iss.length+sg.length;if(!n)return h;const strip=`<button class="curstrip" data-go="current"><span class="cring sm" style="--p:${curScore(me())};--cc:${curScore(me())>=85?'#2f9e44':curScore(me())>=65?'#f59f00':'#e03131'}"><b>${curScore(me())}</b></span><span><b>${n} thing${n===1?'':'s'} to bring up to date</b><small>${sg.length?`Kindra has ${sg.length} suggested update${sg.length===1?'':'s'} ready · `:''}about ${Math.max(1,Math.round((iss.length*15+sg.length*8)/60))} minute${Math.round((iss.length*15+sg.length*8)/60)>1?'s':''}</small></span>${icon('chevron-right')}</button>`;const i=h.indexOf('<div class="hero');return i>0?h.slice(0,i)+strip+h.slice(i):strip+h};
/* firm view: data you can trust */
const _vFirm56=vFirm;vFirm=function(){const h=_vFirm56();const s=curScore(null);const n=curIssues().length;const k=`<div class="kpi" data-go="current" style="cursor:pointer"><div class="l">Data you can trust</div><div class="v">${s}</div><div class="d ${s<70?'dn':'up'}">${n} record${n===1?'':'s'} out of date</div></div>`;return h.replace('<div class="kpis">','<div class="kpis">'+k)};V10.firm=vFirm;
/* nav badge */
const _badgeFor56=badgeFor;badgeFor=function(k){if(k==='current'){const n=curIssues().filter(x=>x.owner===me()).length+curSuggest().filter(s=>(s.ref.owner||s.ref.pm||s.ref.lead)===me()).length;return n?`<span class="ct">${n}</span>`:''}return _badgeFor56(k)};
(function(){const s=CRM_SECTIONS.find(x=>x.k==='home');if(s&&!s.views.some(v=>v[0]==='current'))s.views.splice(1,0,['current','Keep it current']);TITLES.current='Keep it current';V10.current=vCurrent})();
/* search */
const _palRun56=palRun;palRun=function(q){_palRun56(q);const Q=String(q||'').toLowerCase();if(Q&&('keep it current update stale dates data health'.includes(Q)||Q.includes('current')||Q.includes('stale'))){PAL=[{l:'Go to Keep it current',i:'calendar-clock',k:'Action',f:()=>go('current')},...PAL];drawPal()}};

/* ---------- demo data: a realistic amount of drift ---------- */
function seed56(){seedOnce('current56',()=>{const t=today();const me0=me();const open=arr('opps').filter(isOpen).sort((a,b)=>(+b.value||0)-(+a.value||0));
 const mine=open.filter(o=>o.owner===me0);const others=open.filter(o=>o.owner!==me0);
 [mine[1],mine[3],others[0],others[2]].filter(Boolean).forEach((o,i)=>{o.close=addD(t,-[9,23,4,16][i]);rawPut('opps',o)});
 const m2=mine[2]||others[1];if(m2){const ct=arr('contacts').find(c=>c.companyId=== m2.companyId);rawPut('activities',{id:uid('ac'),type:'Email',subject:'Re: timing',notes:'Thanks for the proposal. The board has pushed the decision to February, so we won\'t be able to sign before then.',date:addD(t,-3),done:true,owner:me0,companyId:m2.companyId,contactId:ct?.id||'',oppId:m2.id})}
 const m3=mine[4]||others[3];if(m3){const ct=arr('contacts').find(c=>c.companyId===m3.companyId);rawPut('activities',{id:uid('ac'),type:'Meeting',subject:'Catch-up on scope',notes:'Funding confirmed, but they want us to start in March once the new director is in post.',date:addD(t,-6),done:true,owner:me0,companyId:m3.companyId,contactId:ct?.id||'',oppId:m3.id})}
 const pj=arr('projects').filter(j=>j.status==='Live').sort((a,b)=>(a.end||'').localeCompare(b.end||''));const pa=pj.find(j=>(j.pm||j.lead)===me0)||pj[0];if(pa){pa.end=addD(t,-6);rawPut('projects',pa)}
 const pb=pj.find(j=>j!==pa);if(pb){rawPut('activities',{id:uid('ac'),type:'Call',subject:'Steering group',notes:'Client asked to extend the testing phase, so final sign-off will slip to late April.',date:addD(t,-2),done:true,owner:pb.pm||me0,companyId:pb.companyId,projectId:pb.id})}
 const lead=open.find(o=>o.stage==='proposal'&&o.owner!==me0);if(lead){lead.value=0;rawPut('opps',lead)}})}
const _render56=render;render=function(){_render56();if(!window._seed56&&(MODE==='db'||MODE==='local')&&P()?.seeded?.bid1&&arr('opps').length){window._seed56=1;setTimeout(()=>{try{seed56();render()}catch(e){console.warn(e)}},80)}};
