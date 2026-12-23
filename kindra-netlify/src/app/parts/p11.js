
/* ================= Account menu, settings area, timesheets, deal dates ================= */
COLLS.push('timesheets','feedback');S.timesheets={};S.feedback={};
const LS={get:(k,d)=>{try{const v=localStorage.getItem('kindra:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('kindra:'+k,JSON.stringify(v))}catch(e){}}};
const initials=n=>String(n||'?').split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const LEGACYROLE={Manager:'Executive / Director',Sales:'Sales & BD',Delivery:'Delivery staff'};const roleOf=n=>{const r=(USERS()[n]||{}).role||(n===P().owners[0]?'Admin':'Sales & BD');return LEGACYROLE[r]||r};
const isMgr=()=>['Admin','Executive / Director'].includes(roleOf(me()));

/* ---------- theme ---------- */
function applyTheme(){const t=LS.get('theme','light');const dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.density=LS.get('density','comfortable')}
applyTheme();try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
{const st=LS.get('start','');if(st&&!location.hash)history.replaceState(null,'','#'+st)}

/* ---------- settings structure ---------- */
const SET_GROUPS=[['You',[['profile','Profile'],['notify','Notifications'],['appearance','Appearance']]],
 ['Workspace',[['workspace','General'],['users','Users & roles'],['plan','Plan & rates'],['fields','Custom fields'],['rules','Rules'],['templates','Email templates'],['integrations','Integrations']]],
 ['Data',[['data','Import & export'],['dupes','Duplicates'],['privacy','Privacy'],['audit','Audit trail']]]];
SET_TABS.length=0;SET_GROUPS.forEach(g=>g[1].forEach(t=>SET_TABS.push(t)));SET_TABS.push(['roadmap','What\'s new']);
Object.assign(TITLES,Object.fromEntries(SET_TABS),{timesheets:'Timesheets'});
SECTIONS.find(s=>s.k==='delivery').views.splice(1,0,['timesheets','Timesheets']);
const isSet=v=>SET_TABS.some(t=>t[0]===v)&&v!=='roadmap';
const _secTabs11=secTabs;secTabs=function(){const v=UI.view;if(!isSet(v))return _secTabs11();const dn=dupGroups().length;
 return`<aside class="setnav" aria-label="Settings"><div class="setsel"><select class="inp" data-setgo="1">${SET_GROUPS.map(([g,l])=>`<optgroup label="${g}">${l.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('')}</optgroup>`).join('')}</select></div>
 <div class="setlist"><div class="setttl">Settings</div>${SET_GROUPS.map(([g,l])=>`<div class="setgrp">${g}</div>${l.map(([k,n])=>`<button data-go="${k}" class="${k===v?'on':''}">${n}${k==='dupes'&&dn?`<span class="ct">${dn}</span>`:''}</button>`).join('')}`).join('')}</div></aside>`};
document.addEventListener('change',e=>{if(e.target.dataset.setgo)go(e.target.value)});
Object.assign(V10,{profile:()=>vProfile(),notify:()=>vNotify(),appearance:()=>vAppearance(),workspace:()=>vWorkspace(),integrations:()=>vIntegrations(),roadmap:()=>vRoadmap(),timesheets:()=>vTimesheets()});
const _render11=render;render=function(){_render11();const v=$('#view');if(v)v.classList.toggle('setmode',isSet(UI.view));const a=$('#avini');if(a)a.textContent=initials(me());if(SIGNEDOUT)showSignIn()};

/* ---------- account menu ---------- */
function avMenu(){const m=$('#avmenu');if(m){m.remove();return}closeMenus();const u=USERS()[me()]||{};
 document.body.insertAdjacentHTML('beforeend',`<div id="avmenu" role="menu"><div class="avhead"><span class="avbig">${initials(me())}</span><div><b>${esc(me())}</b><small>${esc(roleOf(me()))}${u.email?' · '+esc(u.email):''}</small><button class="lnk" data-av="profile">View profile</button></div></div>
 <button data-av="profile">${icon('user')}My account</button><button data-av="timesheets">${icon('timer')}My timesheet</button><button data-av="card">${icon('qr-code')}My card</button><button data-av="settings">${icon('settings')}Settings</button>
 <hr><button data-av="help">${icon('circle-help')}Help centre</button><button data-av="support">${icon('life-buoy')}Contact support</button>
 <hr><button data-av="roadmap">${icon('map')}Roadmap and what's new</button><button data-av="feedback">${icon('message-square-plus')}Submit feedback</button>
 <hr><button data-av="signout">${icon('log-out')}Sign out</button></div>`);icons()}
$('#avbtn').addEventListener('click',e=>{e.stopPropagation();avMenu()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-av]');const m=$('#avmenu');if(m&&!e.target.closest('#avmenu'))m.remove();if(!b)return;m&&m.remove();const k=b.dataset.av;
 if(k==='profile'||k==='timesheets'||k==='roadmap')go(k);if(k==='settings')go('profile');if(k==='card')showCard();if(k==='help')openHelp();
 if(k==='support')draftMail(P().supportEmail||'support@kindra.app','Kindra support request',`Hi,\n\nI need help with:\n\n\n\nName: ${me()}\nPage: ${TITLES[UI.view]||UI.view}\n`);
 if(k==='feedback')openFeedback();if(k==='signout'){SIGNEDOUT=true;LS.set('signedout',true);render()}});
$('#assistbtn').title='Assist';

/* sign out / sign in (prototype until hosted logins) */
let SIGNEDOUT=LS.get('signedout',false);
function showSignIn(){if($('#signin'))return;const t=P().team||P().owners;document.body.insertAdjacentHTML('beforeend',`<div id="signin"><div class="sicard"><div class="silogo">${LOGO||''}</div><h2>Welcome to Kindra</h2><p class="note">Choose your account to continue.</p><div class="silist">${t.map(n=>`<button data-signin="${esc(n)}"><span class="avbig sm">${initials(n)}</span><span><b>${esc(n)}</b><small>${esc(roleOf(n))}</small></span>${icon('arrow-right')}</button>`).join('')}</div><p class="note" style="margin-top:14px">Secure sign-in with Microsoft or Google arrives with the hosted version.</p></div></div>`);icons()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-signin]');if(!b)return;ME=b.dataset.signin;try{localStorage.setItem('lodestar:me',ME)}catch(x){}SIGNEDOUT=false;LS.set('signedout',false);$('#signin')?.remove();go('home');toast('Signed in as '+ME)});

/* ---------- profile ---------- */
function vProfile(){const pr=prof('me');const u=USERS()[me()]||{};
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Your profile</h1><p>How you appear to colleagues and what goes on your emails and contact card.</p></div><button class="btn pri" data-act="saveprof">Save profile</button></div>
 <div class="card"><div class="profhead"><span class="avbig lg">${initials(me())}</span><div><h3 style="margin:0">${esc(me())}</h3><span class="note">${esc(roleOf(me()))}</span></div></div>
 <div class="form">${fld('Job title',inp('pf_title',pr.title||''))}${fld('Email',inp('pf_email',u.email||pr.email||'','email'))}${fld('Phone',inp('pf_phone',pr.phone||'','tel'))}${fld('Location',inp('pf_loc',pr.loc||''))}${fld('Email signature',`<textarea class="inp" id="pf_sig" style="min-height:110px" placeholder="Name\nJob title\nCompany\nPhone">${esc(pr.sig||'')}</textarea>`,1)}</div></div>
 <div class="grid g2"><div class="card"><h3>${icon('qr-code')}My card</h3><p class="note">A QR code people scan to save your details to their phone.</p><div class="bar-row" style="margin-top:10px"><button class="btn" data-av="card">Show my card</button><button class="btn ghost" data-act="editcard">Choose what's shared</button></div></div>
 <div class="card"><h3>${icon('timer')}Working pattern</h3><p class="note">Used for timesheets and capacity.</p><div class="form">${fld('Hours in a working day',inp('pf_hpd',pr.hpd||P().hoursPerDay||7.5,'number','step="0.25"'))}${fld('Days a week',inp('pf_dpw',pr.dpw||5,'number','step="0.5" max="7"'))}</div></div></div>`}

/* ---------- notifications ---------- */
const NCAT=[['tasks','Tasks due and overdue'],['messages','Messages and approvals'],['leads','Captured leads to review'],['timesheets','Timesheets to submit or approve'],['escalations','Delivery escalations'],['returns','Assurance returns due'],['invoices','Overdue invoices'],['late','Deals past their close date'],['quiet','Deals that have gone quiet'],['dupes','Possible duplicates']];
const NOTIF=()=>({...Object.fromEntries(NCAT.map(([k])=>[k,true])),digest:'off',...(prof('notif').on||{})});
function vNotify(){const n=NOTIF();
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Notifications</h1><p>Choose what shows in the alerts bell, and whether you want a summary by email.</p></div></div>
 <div class="card"><h3>${icon('bell')}In the alerts bell</h3>${NCAT.map(([k,l])=>`<label class="tglrow"><span>${l}</span><input type="checkbox" class="sw" data-notif="${k}" ${n[k]?'checked':''}></label>`).join('')}</div>
 <div class="card"><h3>${icon('mail')}Email summary</h3><div class="seg">${[['off','Off'],['daily','Daily'],['weekly','Weekly on Monday']].map(([k,l])=>`<button class="${n.digest===k?'on':''}" data-act="digestset" data-v="${k}">${l}</button>`).join('')}</div><p class="note" style="margin-top:10px">Until the hosted version can send emails for you, use "Email me this list" in the bell to draft the summary yourself.</p></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.notif){const p=prof('notif');p.on={...(p.on||{}),[t.dataset.notif]:t.checked};putProf('notif',p);bellCount()}});
const ICAT={'list-checks':'tasks',calendar:'tasks','message-circle':'messages','scan-line':'leads','triangle-alert':'escalations','clipboard-check':'returns',receipt:'invoices','calendar-clock':'late',moon:'quiet','git-merge':'dupes',timer:'timesheets'};
const _alerts11=alerts;alerts=function(){const n=NOTIF();return[...tsAlerts(),..._alerts11()].filter(a=>n[a.k||ICAT[a.i]]!==false)};

/* ---------- appearance ---------- */
function vAppearance(){const t=LS.get('theme','light'),d=LS.get('density','comfortable'),s=LS.get('start','');
 const opt=(k,v,l,i,cur)=>`<button class="optc ${cur===v?'on':''}" data-act="appset" data-k="${k}" data-v="${v}">${icon(i)}<span>${l}</span></button>`;
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Appearance</h1><p>These apply on this device.</p></div></div>
 <div class="card"><h3>Theme</h3><div class="optrow">${opt('theme','light','Light','sun',t)}${opt('theme','dark','Dark','moon',t)}${opt('theme','system','Match my device','monitor',t)}</div></div>
 <div class="card"><h3>Density</h3><div class="optrow">${opt('density','comfortable','Comfortable','layout-grid',d)}${opt('density','compact','Compact','list',d)}</div></div>
 <div class="card"><h3>Open Kindra on</h3><select class="inp" data-appstart="1" style="max-width:320px">${[['','My work (Overview)'],['pipeline','Pipeline'],['contacts','People'],['delivery','Projects'],['timesheets','My timesheet'],['dashboard','Plan & forecast']].map(([k,l])=>`<option value="${k}" ${k===s?'selected':''}>${l}</option>`).join('')}</select></div>`}
document.addEventListener('change',e=>{if(e.target.dataset.appstart!=null&&e.target.dataset.appstart!==undefined&&e.target.matches('[data-appstart]')){LS.set('start',e.target.value);toast('Saved')}});

/* ---------- workspace general ---------- */
function vWorkspace(){const p=P(),w=p.ws||{};
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Workspace</h1><p>Company-wide settings that apply to everyone.</p></div><button class="btn pri" data-act="savews">Save</button></div>
 <div class="card"><h3>Organisation</h3><div class="form">${fld('Workspace name',inp('ws_name',w.name||p.company?.name||'My company'))}${fld('Support email',inp('ws_support',p.supportEmail||'','email','placeholder="Where Contact support goes"'))}${fld('Country',`<select class="inp" id="ws_country">${['United Kingdom','Ireland','United States','Australia','Other'].map(x=>`<option ${x===(w.country||'United Kingdom')?'selected':''}>${x}</option>`).join('')}</select>`)}${fld('Time zone',`<select class="inp" id="ws_tz">${['Europe/London','Europe/Dublin','America/New_York','Australia/Sydney'].map(x=>`<option ${x===(w.tz||'Europe/London')?'selected':''}>${x}</option>`).join('')}</select>`)}</div></div>
 <div class="card"><h3>Money and dates</h3><div class="form">${fld('Currency',`<select class="inp" id="ws_cur"><option>GBP (£)</option></select>`)}${fld('Date format',`<select class="inp" id="ws_date"><option>21 Dec 2026</option><option ${w.date==='21/12/2026'?'selected':''}>21/12/2026</option></select>`)}${fld('Financial year starts',inp('ws_fy',p.yearStart||p.start||'2026-04-01','date'))}${fld('VAT (%)',inp('ws_vat',p.vat??20,'number'))}${fld('Payment terms (days)',inp('ws_pay',p.payDays||30,'number'))}${fld('Invoice number prefix',inp('ws_inv',p.invPrefix||'INV-'))}</div></div>
 <div class="card"><h3>Timesheets</h3><div class="form">${fld('Standard working day (hours)',inp('ws_hpd',p.hoursPerDay||7.5,'number','step="0.25"'))}${fld('Timesheets due by',`<select class="inp" id="ws_due">${['Friday','Monday'].map(x=>`<option ${x===(p.tsDue||'Monday')?'selected':''}>${x}</option>`).join('')}</select>`)}${fld('Approved by',`<select class="inp" id="ws_appr"><option value="managers" ${(p.tsApprover||'managers')==='managers'?'selected':''}>Admins and managers</option><option value="pm" ${p.tsApprover==='pm'?'selected':''}>Each project's manager</option></select>`)}</div></div>`}

/* ---------- integrations ---------- */
function vIntegrations(){const I=[['Gmail and Google Calendar','mail','Email and calendar sync, Gmail drafts, inbox scanning for new opportunities','Connected through Claude',1],['Microsoft 365','mail','Outlook and calendar sync, Outlook drafts, inbox scanning','Connected through Claude',1],['Xero','receipt','Send invoices and pull payment status','Planned',0],['QuickBooks','receipt','Send invoices and pull payment status','Planned',0],['DocuSign','file-text','Send contracts and statements of work for e-signature','Planned',0],['Microsoft Teams','message-circle','Alerts and approvals in Teams','Planned',0],['Slack','message-circle','Alerts and approvals in Slack','Planned',0],['LinkedIn','user','Enrich people and track job changes','Planned',0],['Contracts Finder and Find a Tender','search','Public tender radar','Planned',0]];
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Integrations</h1><p>Kindra uses your own connections, so it can only see what you can see. To connect Gmail, Google Calendar or Microsoft 365, add them as connectors in Claude.</p></div></div>
 <div class="grid g3">${I.map(([n,i,d,s,on])=>`<div class="card intc"><div class="bar-row"><span class="ic">${icon(i)}</span><span class="tag ${on?'g':''}" style="margin-left:auto">${s}</span></div><h3 style="margin-top:12px">${n}</h3><p class="note">${d}</p>${on?`<button class="btn sm" style="margin-top:10px" data-go="sync">Open sync</button>`:''}</div>`).join('')}</div>`}

/* ---------- roadmap & feedback ---------- */
const NEWS=[['21 Dec','Timesheets with weekly approval, feeding project margins'],['21 Dec','Start and end dates and next steps on every deal'],['21 Dec','Your account menu, a full Settings area and light, dark or device themes'],['20 Dec','Email and calendar sync, alerts, rules, templates, reports, import, duplicates, audit trail and privacy tools'],['20 Dec','Pricing tool, qualification gate, bid workspace and proposal generator'],['19 Dec','Delivery lifecycle, assurance returns, RAID log and escalations']];
const NEXT=[['Exit-readiness dashboard','The numbers a buyer checks, live, with a data room pack'],['Margin leakage alarm','Days used against deliverables done'],['Client sign-off portal','Clients accept deliverables, which triggers invoices'],['Who-knows-who map','Warm routes into any target'],['Contract expiry radar','Know when competitors\' contracts are up'],['Meeting prep briefs','A one-page brief before every client call'],['Promise tracker','Every commitment tracked to done'],['Secure sign-in','Microsoft and Google sign-in with permissions']];
function vRoadmap(){const fb=arr('feedback').sort((a,b)=>b.at-a.at);
 return`<div class="ph"><div><div class="eyebrow">What's new</div><h1>Roadmap and <em>what's new</em></h1><p>What we've shipped recently and what's coming next.</p></div><button class="btn pri" data-av="feedback">${icon('message-square-plus')}Submit feedback</button></div>
 <div class="grid g2"><div class="card"><h3>Recently added</h3>${NEWS.map(([d,t])=>`<div class="aud"><small>${d}</small><div>${esc(t)}</div></div>`).join('')}</div>
 <div class="card"><h3>Coming next</h3>${NEXT.map(([t,d])=>`<div class="aud" style="grid-template-columns:1fr"><div><b>${esc(t)}</b><div class="chg">${esc(d)}</div></div></div>`).join('')}</div></div>
 ${fb.length?`<div class="card"><h3>Feedback from your team</h3>${fb.map(f=>`<div class="aud"><small>${fd(new Date(f.at).toISOString().slice(0,10))}<br>${esc(f.who)}</small><div><span class="tag">${esc(f.type)}</span> ${esc(f.text)}</div></div>`).join('')}</div>`:''}`}
function openFeedback(){openModal(head('Submit feedback','Ideas, problems or questions. Your team admins see everything submitted.')+`<div class="pb"><div class="seg" id="fbtype">${['Idea','Problem','Question'].map((x,i)=>`<button class="${i?'':'on'}" data-act="fbt" data-v="${x}">${x}</button>`).join('')}</div><textarea class="inp" id="fb_text" style="min-height:140px;margin-top:12px" placeholder="Tell us what you'd like to see or what isn't working"></textarea></div><div class="pf"><button class="btn pri" data-act="fbsend">Send</button></div>`,1)}

/* ---------- timesheets ---------- */
const INTC=[['int:bd','Business development'],['int:bid','Bids and proposals'],['int:admin','Internal and admin'],['int:learn','Training and development'],['int:leave','Holiday'],['int:absence','Other absence']];
const HPD=()=>+(P().hoursPerDay||7.5);
const wkStart=d=>{const x=pd(d);const k=(x.getDay()+6)%7;return addD(ds(x),-k)};
let TSV={week:wkStart(today()),person:''};
const tsId=(n,w)=>'ts_'+String(n).toLowerCase().replace(/[^a-z]+/g,'-')+'_'+w;
const codeName=c=>c.startsWith('pj:')?(S.projects[c.slice(3)]?.name||'Project'):(INTC.find(x=>x[0]===c)||[,c])[1];
const livePj=()=>arr('projects').filter(p=>p.status!=='Closed');
function getTS(n,w){const t=S.timesheets[tsId(n,w)];if(t)return t;const prev=S.timesheets[tsId(n,addD(w,-7))];
 const codes=prev?prev.rows.map(r=>r.code):[...livePj().filter(p=>(p.team||[]).includes(n)||p.pm===n).map(p=>'pj:'+p.id),'int:bd'];
 return{id:tsId(n,w),person:n,week:w,rows:codes.map(c=>({code:c,h:[0,0,0,0,0,0,0]})),status:'Draft',fresh:true}}
const tsTot=t=>t.rows.reduce((a,r)=>a+r.h.reduce((x,y)=>x+(+y||0),0),0);
const fh=h=>{h=Math.round(h*100)/100;return h?String(h):'0'};
const canApprove=t=>{const p=P();if(t.person===me())return false;if((p.tsApprover||'managers')==='pm')return t.rows.some(r=>r.code.startsWith('pj:')&&S.projects[r.code.slice(3)]?.pm===me())||isMgr();return isMgr()};
function tsAlerts(){const out=[];const lw=addD(wkStart(today()),-7);const mine=S.timesheets[tsId(me(),lw)];
 if(!mine||mine.status==='Draft')out.push({k:'timesheets',sev:'hi',i:'timer',t:'Last week\'s timesheet isn\'t submitted',d:'Week of '+fd(lw),go:'timesheets'});
 arr('timesheets').filter(t=>t.person===me()&&t.status==='Rejected').forEach(t=>out.push({k:'timesheets',sev:'hi',i:'timer',t:'Timesheet sent back to you',d:'Week of '+fd(t.week)+(t.note?': '+t.note:''),go:'timesheets'}));
 const ap=arr('timesheets').filter(t=>t.status==='Submitted'&&canApprove(t));if(ap.length)out.push({k:'timesheets',sev:'md',i:'timer',t:`${ap.length} timesheet${ap.length>1?'s':''} to approve`,d:ap.slice(0,3).map(t=>t.person).join(', '),go:'timesheets'});return out}
function vTimesheets(){const n=TSV.person||me();const w=TSV.week;const t=getTS(n,w);const ro=['Submitted','Approved'].includes(t.status)||n!==me()&&!isMgr();const days=[0,1,2,3,4,5,6].map(i=>addD(w,i));const hpd=HPD();
 const dt=days.map((_,i)=>t.rows.reduce((a,r)=>a+(+r.h[i]||0),0));const tot=tsTot(t);
 const used=new Set(t.rows.map(r=>r.code));const addOpts=[...livePj().filter(p=>!used.has('pj:'+p.id)).map(p=>[`pj:${p.id}`,p.name]),...INTC.filter(c=>!used.has(c[0]))];
 const appr=arr('timesheets').filter(x=>x.status==='Submitted'&&canApprove(x)).sort((a,b)=>a.week<b.week?-1:1);
 const team=(P().team||P().owners);const stw=addD(wkStart(today()),-7);
 const stc={Draft:'',Submitted:'w',Approved:'g',Rejected:'b'};
 return`<div class="ph"><div><div class="eyebrow">Timesheets</div><h1>${n===me()?'Your':esc(n.split(' ')[0])+'\'s'} week: <em>${fh(tot)} hours</em></h1><p>Log time against projects and internal work. Approved project time updates each project's actual days, cost and margin.</p></div></div>
 <div class="bar-row tsbar"><div class="wknav"><button class="ib" data-act="tswk" data-v="-7" aria-label="Previous week">${icon('chevron-left')}</button><b>${fd(w)} to ${fd(addD(w,6))}</b><button class="ib" data-act="tswk" data-v="7" aria-label="Next week">${icon('chevron-right')}</button>${w!==wkStart(today())?`<button class="btn ghost sm" data-act="tswk" data-v="0">This week</button>`:''}</div>
 ${isMgr()?`<select class="sel" data-tsp="1">${team.map(x=>`<option ${x===n?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}<span class="tag ${stc[t.status]||''}" style="margin-left:auto">${t.fresh?'Not started':t.status}</span></div>
 ${t.status==='Rejected'?`<div class="note warnbox">${icon('triangle-alert')}Sent back by ${esc(t.approvedBy||'your approver')}${t.note?': '+esc(t.note):''}. Make your changes and submit again.</div>`:''}
 <div class="card tscard"><div class="tsscroll"><table class="tsg"><thead><tr><th class="tsl">Work</th>${days.map((d,i)=>`<th class="${i>4?'we':''} ${d===today()?'td':''}">${pd(d).toLocaleDateString('en-GB',{weekday:'short'})}<small>${pd(d).getDate()}</small></th>`).join('')}<th class="n">Total</th>${ro?'':'<th></th>'}</tr></thead><tbody>
 ${t.rows.map((r,ri)=>`<tr><td class="tsl"><b>${esc(codeName(r.code))}</b><small>${r.code.startsWith('pj:')?esc(coName(S.projects[r.code.slice(3)]?.companyId)||'Project'):'Internal'}</small></td>${r.h.map((h,i)=>`<td class="${i>4?'we':''}">${ro?`<span class="tsv">${h?fh(h):''}</span>`:`<input class="tsi" type="number" inputmode="decimal" min="0" max="24" step="0.25" value="${h||''}" data-tsr="${ri}" data-tsd="${i}" aria-label="${esc(codeName(r.code))} ${pd(days[i]).toLocaleDateString('en-GB',{weekday:'long'})}">`}</td>`).join('')}<td class="n"><b>${fh(r.h.reduce((a,b)=>a+(+b||0),0))}</b></td>${ro?'':`<td>${r.h.some(x=>+x)?'':`<button class="ib sm" data-act="tsrm" data-i="${ri}" aria-label="Remove row">${icon('x')}</button>`}</td>`}</tr>`).join('')}
 </tbody><tfoot><tr><td class="tsl">Day total</td>${dt.map((h,i)=>`<td class="${i>4?'we':''} ${h>hpd+0.01?'over':''}">${fh(h)}</td>`).join('')}<td class="n"><b>${fh(tot)}</b></td>${ro?'':'<td></td>'}</tr></tfoot></table></div>
 ${ro?'':`<div class="bar-row" style="margin-top:14px;flex-wrap:wrap"><select class="sel" data-tsadd="1"><option value="">Add a row</option><optgroup label="Projects">${addOpts.filter(o=>o[0].startsWith('pj:')).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</optgroup><optgroup label="Internal">${addOpts.filter(o=>o[0].startsWith('int:')).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</optgroup></select><button class="btn ghost sm" data-act="tscopy">Copy last week</button><span class="note" style="margin-left:auto">A standard day is ${hpd} hours · ${fh(tot/hpd)} days logged</span></div>`}
 <div class="bar-row" style="margin-top:14px;justify-content:flex-end">${t.status==='Submitted'&&n===me()?`<button class="btn" data-act="tsrecall">Recall to edit</button>`:''}${!ro?`<button class="btn" data-act="tssave">Save draft</button><button class="btn pri" data-act="tssubmit" ${tot?'':'disabled'}>${icon('send')}Submit for approval</button>`:''}${t.status==='Submitted'&&canApprove(t)?`<button class="btn" data-act="tsrej" data-id="${t.id}">Send back</button><button class="btn pri" data-act="tsappr" data-id="${t.id}">${icon('check')}Approve</button>`:''}</div></div>
 ${appr.length?`<div class="card"><h3>Waiting for your approval<span class="ct">${appr.length}</span></h3>${appr.map(x=>`<div class="al" style="cursor:default"><span class="ic">${av(x.person)}</span><div style="flex:1"><b>${esc(x.person)}</b><small>Week of ${fd(x.week)} · ${fh(tsTot(x))} hours · ${x.rows.filter(r=>r.code.startsWith('pj:')&&r.h.some(Number)).length} projects</small></div><button class="btn sm ghost" data-act="tsview" data-p="${esc(x.person)}" data-w="${x.week}">Review</button><button class="btn sm pri" data-act="tsappr" data-id="${x.id}">Approve</button></div>`).join('')}</div>`:''}
 ${isMgr()?`<div class="card"><h3>Team status, week of ${fd(stw)}</h3><div class="tsteam">${team.map(x=>{const s=S.timesheets[tsId(x,stw)];const st=s?s.status:'Not started';return`<button class="tst" data-act="tsview" data-p="${esc(x)}" data-w="${stw}">${av(x)}<span><b>${esc(x)}</b><small>${s?fh(tsTot(s))+' hours':'Nothing logged'}</small></span><span class="tag ${stc[st]||''}">${st}</span></button>`}).join('')}</div>${team.some(x=>{const s=S.timesheets[tsId(x,stw)];return!s||s.status==='Draft'})?`<button class="btn sm" style="margin-top:12px" data-act="tsnudge">${icon('mail')}Remind people who haven't submitted</button>`:''}</div>`:''}`}
let TSDIRTY=null;
function tsCur(){const t=TSDIRTY||getTS(TSV.person||me(),TSV.week);return t}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.tsr==null)return;const ts=tsCur();TSDIRTY=ts;ts.rows[+t.dataset.tsr].h[+t.dataset.tsd]=Math.max(0,Math.min(24,+t.value||0));
 const tb=t.closest('table');const hpd=HPD();const dt=[0,1,2,3,4,5,6].map(i=>ts.rows.reduce((a,r)=>a+(+r.h[i]||0),0));const cells=tb.querySelectorAll('tfoot td');dt.forEach((h,i)=>{cells[i+1].textContent=fh(h);cells[i+1].classList.toggle('over',h>hpd+0.01)});cells[8].innerHTML='<b>'+fh(tsTot(ts))+'</b>';
 const row=t.closest('tr');row.querySelector('td.n').innerHTML='<b>'+fh(ts.rows[+t.dataset.tsr].h.reduce((a,b)=>a+(+b||0),0))+'</b>';const sb=$('[data-act=tssubmit]');if(sb)sb.disabled=!tsTot(ts)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.tsadd&&t.value){const ts=tsCur();ts.rows.push({code:t.value,h:[0,0,0,0,0,0,0]});TSDIRTY=ts;tsPut(ts,'Draft',1);render()}
 if(t.dataset.tsp){tsFlush();TSV.person=t.value;render()}
 if(t.dataset.tsr!=null){const ts=tsCur();tsPut(ts,ts.status==='Rejected'?'Rejected':'Draft',1)}});
function tsPut(ts,status,quiet){delete ts.fresh;ts.status=status;put('timesheets',ts,quiet);TSDIRTY=null}
function tsFlush(){if(TSDIRTY){tsPut(TSDIRTY,TSDIRTY.status==='Rejected'?'Rejected':'Draft',1)}}
function tsSync(ts){const hpd=HPD();const byPj={};ts.rows.forEach(r=>{if(!r.code.startsWith('pj:'))return;const id=r.code.slice(3);(byPj[id]=byPj[id]||[]).push(r)});
 const touched=new Set([...Object.keys(byPj),...arr('projects').filter(p=>(p.time||[]).some(x=>x.ts===ts.id)).map(p=>p.id)]);
 touched.forEach(id=>{const p=S.projects[id];if(!p)return;const keep=(p.time||[]).filter(x=>x.ts!==ts.id||x.billed);const have=new Set(keep.map(x=>x.id));
  const role=((p.time||[]).find(x=>x.person===ts.person)||{}).role||(p.lines||[])[0]?.role||'';
  (byPj[id]||[]).forEach((r,ri)=>r.h.forEach((h,i)=>{h=+h||0;const tid=`${ts.id}|${id}|${ri}|${i}`;if(h&&!have.has(tid))keep.push({id:tid,date:addD(ts.week,i),days:Math.round(h/hpd*100)/100,person:ts.person,role,note:'Timesheet',billed:false,ts:ts.id})}));
  p.time=keep;put('projects',p,1)})}
function vPipeExtra(){}

/* ---------- deal cards and table: dates and next steps ---------- */
const _vPipe11=vPipe;vPipe=function(){let h=_vPipe11();
 h=h.replace(/(<div class="oc[^"]*" draggable="true" data-act="opp" data-id=")([^"]+)(">[\s\S]*?<div class="c">[^<]*<\/div>)/g,(m,a,id,b)=>{const o=S.opps[id];if(!o)return m;const st=o.start||o.comm?.start,en=o.end||o.comm?.end;
  return a+id+b+(st||en?`<div class="ocd">${icon('calendar')}${st?fdS(st):'?'} to ${en?fdS(en):'?'}</div>`:'')+(o.next?`<div class="ocn ${o.nextDate&&o.nextDate<today()?'late':''}">${icon('arrow-right')}<span>${esc(o.next)}</span>${o.nextDate?`<em>${fdS(o.nextDate)}</em>`:''}</div>`:'')});return h};
const fdS=d=>pd(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const _pipeTable11=pipeTable;pipeTable=function(list){let h=_pipeTable11(list);
 h=h.replace(`${th('pipe','close','Close')}`,`${th('pipe','close','Close')}${th('pipe','start','Start')}${th('pipe','end','End')}<th>Next steps</th>`);
 h=h.replace(/(<tr class="click" data-act="opp" data-id=")([^"]+)(">[\s\S]*?<td>[^<]*<\/td>)(<td>[^<]*<\/td><\/tr>)/g,(m,a,id,b,c)=>{const o=S.opps[id];if(!o)return m;return a+id+b+`<td>${(o.start||o.comm?.start)?fdS(o.start||o.comm.start):''}</td><td>${(o.end||o.comm?.end)?fdS(o.end||o.comm.end):''}</td><td class="nx">${esc(o.next||'')}${o.nextDate?`<small> · ${fdS(o.nextDate)}</small>`:''}</td>`+c});return h};

/* ---------- actions ---------- */
Object.assign(A,{
 saveprof:()=>{const pr=prof('me');Object.assign(pr,{title:val('pf_title'),phone:val('pf_phone'),loc:val('pf_loc'),sig:val('pf_sig'),hpd:+val('pf_hpd')||7.5,dpw:+val('pf_dpw')||5});putProf('me',pr);const u=JSON.parse(JSON.stringify(USERS()));u[me()]={...(u[me()]||{}),email:val('pf_email').trim()};savePlanKey('users',u);toast('Profile saved')},
 editcard:()=>{try{editCard()}catch(e){showCard()}},
 digestset:a=>{const p=prof('notif');p.on={...(p.on||{}),digest:a.dataset.v};putProf('notif',p);render()},
 appset:a=>{LS.set(a.dataset.k,a.dataset.v);applyTheme();render()},
 savews:()=>{const p=P();p.ws={...(p.ws||{}),name:val('ws_name'),country:val('ws_country'),tz:val('ws_tz'),date:val('ws_date')};p.supportEmail=val('ws_support');p.vat=+val('ws_vat');p.payDays=+val('ws_pay');p.invPrefix=val('ws_inv');p.hoursPerDay=+val('ws_hpd')||7.5;p.tsDue=val('ws_due');p.tsApprover=val('ws_appr');put('config',p);if(PW)Object.assign(PW,{ws:p.ws,supportEmail:p.supportEmail,vat:p.vat,payDays:p.payDays,invPrefix:p.invPrefix,hoursPerDay:p.hoursPerDay,tsDue:p.tsDue,tsApprover:p.tsApprover});toast('Workspace saved')},
 fbt:a=>{$$('#fbtype button').forEach(b=>b.classList.toggle('on',b===a))},
 fbsend:()=>{const t=val('fb_text').trim();if(!t){toast('Write a few words first');return}const ty=($('#fbtype .on')||{}).textContent||'Idea';put('feedback',{id:uid('fb'),at:Date.now(),who:me(),type:ty,text:t,page:UI.view},1);closeModal();toast('Thanks, your feedback has been sent')},
 tswk:a=>{tsFlush();const v=+a.dataset.v;TSV.week=v?addD(TSV.week,v):wkStart(today());render()},
 tsrm:a=>{const ts=tsCur();ts.rows.splice(+a.dataset.i,1);tsPut(ts,ts.status==='Rejected'?'Rejected':'Draft',1);render()},
 tscopy:()=>{const ts=tsCur();const prev=S.timesheets[tsId(ts.person,addD(ts.week,-7))];if(!prev){toast('Nothing logged last week');return}ts.rows=prev.rows.map(r=>({code:r.code,h:[...r.h]}));tsPut(ts,'Draft',1);render();toast('Copied last week')},
 tssave:()=>{const ts=tsCur();tsPut(ts,ts.status==='Rejected'?'Rejected':'Draft');render();toast('Draft saved')},
 tssubmit:()=>{const ts=tsCur();ts.submitted=today();ts.note='';tsPut(ts,'Submitted');render();toast('Submitted for approval')},
 tsrecall:()=>{const ts=tsCur();tsPut(ts,'Draft');render()},
 tsappr:a=>{const ts=S.timesheets[a.dataset.id];if(!ts)return;ts.approvedBy=me();ts.approved=today();tsPut(ts,'Approved');tsSync(ts);render();toast(`Approved ${ts.person.split(' ')[0]}'s timesheet. Project time updated`)},
 tsrej:a=>{const ts=S.timesheets[a.dataset.id];askName('Send back to '+ts.person.split(' ')[0],'What needs changing?','',n=>{ts.note=n;ts.approvedBy=me();tsPut(ts,'Rejected');render();toast('Sent back')})},
 tsview:a=>{tsFlush();TSV.person=a.dataset.p;TSV.week=a.dataset.w;render();scrollTo({top:0,behavior:'smooth'})},
 tsnudge:()=>{const stw=addD(wkStart(today()),-7);const who=(P().team||P().owners).filter(x=>{const s=S.timesheets[tsId(x,stw)];return!s||s.status==='Draft'});const em=who.map(x=>(USERS()[x]||{}).email).filter(Boolean);draftMail(em.join(','),'Timesheets for the week of '+fd(stw),`Hi all,\n\nA quick reminder to submit your timesheet for the week of ${fd(stw)} in Kindra.\n\nStill to submit: ${who.join(', ')}.\n\nThanks,\n${me()}`)}
});
HELPDOC+=`
ACCOUNT MENU: tap your initials at the top right for your profile, timesheet, card, settings, help, support, the roadmap, feedback and sign out.
SETTINGS: the gear icon opens Settings. You: Profile, Notifications (choose what shows in the bell), Appearance (light, dark or match your device; density; start page). Workspace: General (name, time zone, VAT, payment terms, invoice prefix, timesheet rules), Users & roles, Plan & rates, Custom fields, Rules, Email templates, Integrations. Data: Import & export, Duplicates, Privacy, Audit trail.
TIMESHEETS: Delivery, then Timesheets, or My timesheet in the account menu. Enter hours against your projects and internal work for each day, add rows, copy last week, save a draft and Submit for approval. Admins and managers approve or send back with a note. Approved project time is added to the project's actual days, cost and margin. Managers see team status and can draft a reminder.
DEAL DATES AND NEXT STEPS: open a deal to set start and end dates, next steps and when the next step is due. They show on pipeline cards and in the table view; overdue next steps show in red.
WHAT'S NEW: the megaphone icon shows recent features and the roadmap, and lets you submit feedback.`;
addEventListener('hashchange',()=>{$('#avmenu')?.remove()});
