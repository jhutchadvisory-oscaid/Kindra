
/* ================= Batch: CRM basics ================= */
COLLS.push('audit');S.audit={};
document.head.insertAdjacentHTML('beforeend',`<style>
#bellbtn{position:relative}#bellbtn .bct{position:absolute;top:2px;right:2px;min-width:17px;height:17px;border-radius:9px;background:#e0533d;color:#fff;font:600 10.5px/17px Inter,system-ui;padding:0 4px;text-align:center}
#bellbtn .bct:empty{display:none}
@media(max-width:960px){#bellbtn{border:0;background:none;box-shadow:none;padding:8px;min-width:42px}}
td.cb,th.cb{width:34px;padding-right:0!important}td.cb input,th.cb input{width:18px;height:18px;accent-color:var(--g);cursor:pointer}
tr.seld td{background:color-mix(in srgb,var(--g) 7%,transparent)}
.bulkbar{position:sticky;top:84px;z-index:5;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 14px;margin:0 0 12px;border-radius:16px;background:var(--ink);color:var(--bg)}
.bulkbar b{margin-right:6px}.bulkbar .sel{background:transparent;color:inherit;border-color:color-mix(in srgb,var(--bg) 30%,transparent);min-height:36px}
.bulkbar .sel option{color:#111}.bulkbar .btn{min-height:36px;background:transparent;color:inherit;border-color:color-mix(in srgb,var(--bg) 30%,transparent)}
.al{display:flex;gap:12px;align-items:flex-start;padding:12px 4px;border-bottom:1px solid var(--line);cursor:pointer}.al:last-child{border:0}
.al .ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none;background:var(--soft,#f1efe9)}.al.hi .ic{background:#fbe3dd;color:#b4402c}.al.md .ic{background:#fbf0d6;color:#946a12}
.al b{display:block;font-weight:600}.al small{color:var(--mute)}
.rbars{display:flex;flex-direction:column;gap:10px}.rbar{display:grid;grid-template-columns:minmax(90px,200px) 1fr auto;gap:12px;align-items:center;font-size:14px}
.rbar i{display:block;height:12px;border-radius:6px;background:var(--g);min-width:2px}.rbar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.maprow{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
.dup{display:grid;grid-template-columns:1fr 1fr;gap:12px}.dup>div{border:1px solid var(--line);border-radius:14px;padding:12px}
.dup small{display:block;color:var(--mute);margin-top:2px}
.flist a{display:flex;gap:8px;align-items:center;padding:7px 0;color:inherit;text-decoration:none;border-bottom:1px solid var(--line)}
.aud{display:grid;grid-template-columns:120px 1fr;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}.aud small{color:var(--mute)}
.chg{font-size:13px;color:var(--mute);margin-top:3px}.chg s{opacity:.7}
body.ro [data-act=savect],body.ro [data-act=saveco],body.ro [data-act=saveopp],body.ro #newbtn,body.ro [data-act^=new]{display:none!important}
@media(max-width:700px){.dup{grid-template-columns:1fr}.rbar{grid-template-columns:90px 1fr auto}.aud{grid-template-columns:1fr}}
</style>`);

/* ---------- plan helpers ---------- */
const DEF_CF={opps:[{id:'route',label:'Procurement route',type:'select',options:['Direct award','Framework call-off','Mini-competition','Open tender']},{id:'decision',label:'Client decision date',type:'date'}],contacts:[{id:'ctime',label:'Best time to contact',type:'text'}],companies:[{id:'tier',label:'Account tier',type:'select',options:['Strategic','Key','Standard']},{id:'renewal',label:'Contract renewal date',type:'date'}]};
const CF=()=>P().customFields||DEF_CF;
const DEF_RULES=[{id:'r1',stage:'won',text:'Call the client to say thank you and confirm the PO',days:1,to:'owner'},{id:'r2',stage:'proposal',text:'Follow up on the proposal',days:7,to:'owner'},{id:'r3',stage:'lost',text:'Ask the client for feedback on why we lost',days:3,to:'owner'},{id:'r4',stage:'won',text:'Start the handover to delivery',days:2,to:'owner'}];
const RULES=()=>P().rules||DEF_RULES;
const DEF_TPL=[{id:'t1',name:'After a first meeting',subject:'Good to meet you, {first}',body:'Hi {first},\n\nThanks for your time today. It was useful to hear about what {company} is working on.\n\nAs promised, I will send over a short note on how we could help, and suggest a follow-up in the next couple of weeks.\n\nBest wishes,\n{me}'},
 {id:'t2',name:'Proposal follow-up',subject:'Our proposal for {deal}',body:'Hi {first},\n\nI wanted to check the proposal for {deal} reached you and answer any questions.\n\nWould a 20 minute call this week help?\n\nBest wishes,\n{me}'},
 {id:'t3',name:'After a conference',subject:'Great to meet you at the event',body:'Hi {first},\n\nIt was good to meet you at the conference. I enjoyed our chat about the challenges at {company}.\n\nWould you be open to a short call to carry on the conversation?\n\nBest wishes,\n{me}'},
 {id:'t4',name:'Checking in',subject:'Catching up',body:'Hi {first},\n\nIt has been a while since we last spoke, so I wanted to check in and see how things are going at {company}.\n\nHappy to grab a coffee or a call if useful.\n\nBest wishes,\n{me}'}];
const TPLS=()=>P().templates||DEF_TPL;
const ROLES=['Admin','Executive / Director','Sales & BD','Finance','Delivery staff','Contractor','Read only'];
const USERS=()=>P().users||{};
function savePlanKey(k,v){const p=P();p[k]=JSON.parse(JSON.stringify(v));put('config',p);if(PW)PW[k]=JSON.parse(JSON.stringify(v))}
const prof=k=>S.profiles[k+'_'+me()]||{id:k+'_'+me()};
const putProf=(k,o)=>{o.id=k+'_'+me();put('profiles',o,1)};
const normCo=n=>String(n||'').toLowerCase().replace(/&/g,' and ').replace(/\b(ltd|limited|plc|llp|inc|the|group|uk)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();

const cnm=c=>c?((c.first||'')+' '+(c.last||'')).trim():'';
const myEmail=()=>(USERS()[me()]||{}).email||(S.profiles['card_'+me()]||{}).email||'';

/* ---------- audit trail ---------- */
const SNAP={};
function recName(c,o){return c==='contacts'?cnm(o):c==='config'?'Settings':o.name||o.title||o.number||o.subject||o.id}
const shortV=v=>v==null||v===''?'blank':typeof v==='object'?'updated':String(v).length>40?String(v).slice(0,40)+'…':String(v);
const AUD_SKIP=new Set(['updated','id','lastTouch']);
function diffRec(a,b){const out=[];const ks=new Set([...Object.keys(a||{}),...Object.keys(b||{})]);for(const k of ks){if(AUD_SKIP.has(k))continue;const x=JSON.stringify(a?a[k]:undefined),y=JSON.stringify(b[k]);if(x!==y)out.push([k,shortV(a?a[k]:''),shortV(b[k])])}return out}
function logAudit(c,o,action,ch){const a={id:uid('au'),at:Date.now(),who:me(),coll:c,rid:o.id,name:recName(c,o),action,ch:(ch||[]).slice(0,8)};S.audit[a.id]=a;_put10('audit',a,1)}
const CFP={};
const _put10=put;
put=function(c,o,quiet){
 const k=c+'|'+o.id;if(CFP[k]){o.custom={...(o.custom||{})};for(const[f,v]of Object.entries(CFP[k])){if(f[0]==='@')o[f.slice(1)]=v;else o.custom[f]=v}delete CFP[k]}
 if(c!=='audit'&&c!=='profiles'&&MODE!=='loading'&&!(c==='activities'&&(o.auto||o.synced))){try{const prev=SNAP[k]?JSON.parse(SNAP[k]):null;const ch=diffRec(prev,o);if(!prev&&!S[c][o.id])logAudit(c,o,'Created',[]);else if(!prev)logAudit(c,o,'Updated',[]);else if(ch.length)logAudit(c,o,'Updated',ch)}catch(e){}}
 const r=_put10(c,o,quiet);try{SNAP[k]=JSON.stringify(o)}catch(e){}return r};
const _del10=del;
del=function(c,id){const o=S[c][id];if(o&&c!=='audit')logAudit(c,o,'Deleted',[]);delete SNAP[c+'|'+id];return _del10(c,id)};
function snapAll(){for(const c of COLLS){if(c==='audit')continue;for(const id in S[c]){const k=c+'|'+id;if(!SNAP[k])try{SNAP[k]=JSON.stringify(S[c][id])}catch(e){}}}}

/* ---------- routing additions ---------- */
SECTIONS.find(s=>s.k==='insights').views.splice(1,0,['reports','Reports']);
SECTIONS.find(s=>s.k==='clients').views.push(['sync','Email & calendar']);
const SET_TABS=[['plan','Plan & rates'],['users','Users & roles'],['data','Import & export'],['dupes','Duplicates'],['fields','Custom fields'],['rules','Rules'],['templates','Email templates'],['privacy','Privacy'],['audit','Audit trail']];
Object.assign(TITLES,{reports:'Reports',sync:'Email & calendar',...Object.fromEntries(SET_TABS)});
const _sectionOf10=sectionOf;sectionOf=v=>SET_TABS.some(t=>t[0]===String(v).split('-')[0])?'settings':_sectionOf10(v);
const _secTabs10=secTabs;secTabs=function(){const v=UI.view;if(SET_TABS.some(t=>t[0]===v))return`<nav class="stabs" aria-label="Settings"><span class="sn">Settings</span>${SET_TABS.map(([k,n])=>`<button data-go="${k}" class="${k===v?'on':''}">${n}${k==='dupes'&&dupGroups().length?`<span class="ct">${dupGroups().length}</span>`:''}</button>`).join('')}</nav>`;return _secTabs10()};
const _render10=render;render=function(){_render10();snapAll();bellCount();document.body.classList.toggle('ro',(USERS()[me()]||{}).role==='Read only');autoSync()};
const V10={reports:()=>vReports(),sync:()=>vSync(),users:()=>vUsers(),data:()=>vData(),dupes:()=>vDupes(),fields:()=>vFields(),rules:()=>vRules(),templates:()=>vTemplates(),privacy:()=>vPrivacy(),audit:()=>vAudit()};

/* ---------- alerts ---------- */
function alerts(){const t=today(),out=[];const mine=x=>!x||x===me();
 const acts=arr('activities').filter(a=>!a.done&&mine(a.owner));const od=acts.filter(a=>a.date<t),td=acts.filter(a=>a.date===t);
 if(od.length)out.push({sev:'hi',i:'list-checks',t:`${od.length} overdue task${od.length>1?'s':''}`,d:od.slice(0,2).map(a=>a.subject).join(' · '),go:'tasks'});
 if(td.length)out.push({sev:'md',i:'calendar',t:`${td.length} task${td.length>1?'s':''} due today`,d:td.slice(0,2).map(a=>a.subject).join(' · '),go:'tasks'});
 arr('threads').filter(x=>x.to===me()&&x.status==='open').forEach(x=>out.push({sev:x.kind==='margin'?'hi':'md',i:'message-circle',t:x.kind==='margin'?'Margin exception needs your decision':'Message from '+x.from,d:x.title||x.summary||'',go:'messages'}));
 const cap=arr('captures').filter(c=>c.status==='pending').length;if(cap)out.push({sev:'md',i:'scan-line',t:`${cap} captured lead${cap>1?'s':''} to review`,d:'From badges, inbox scans and conference notes',go:'capture'});
 arr('projects').forEach(p=>{try{const es=escalations(p).sort((a,b)=>(b.lvl||0)-(a.lvl||0));if(es.length)out.push({sev:'hi',i:'triangle-alert',t:'Escalation: '+p.name,d:es.map(e=>e.why).filter(Boolean).join(' · ')||'Needs attention',go:'project-'+p.id});const r=returnDue(p);if(r&&(r.overdue||r.soon)&&(p.pm===me()||p.lead===me()||!p.pm))out.push({sev:r.overdue?'hi':'md',i:'clipboard-check',t:`Assurance return ${r.overdue?'overdue':'due'}: ${p.name}`,d:'Due '+fd(r.next),go:'project-'+p.id})}catch(e){}});
 const inv=arr('invoices').filter(i=>i.status!=='Paid'&&i.status!=='Draft'&&i.due&&i.due<t);if(inv.length)out.push({sev:'hi',i:'receipt',t:`${inv.length} invoice${inv.length>1?'s':''} overdue`,d:inv.slice(0,3).map(i=>i.number).join(', '),go:'invoices'});
 const open=arr('opps').filter(o=>isOpen(o)&&mine(o.owner));
 const late=open.filter(o=>o.close&&o.close<t);if(late.length)out.push({sev:'md',i:'calendar-clock',t:`${late.length} deal${late.length>1?'s':''} past expected close`,d:late.slice(0,2).map(o=>o.name).join(' · '),go:'pipeline'});
 const lastAct={};arr('activities').forEach(a=>{if(a.oppId&&(!lastAct[a.oppId]||a.date>lastAct[a.oppId]))lastAct[a.oppId]=a.date});
 const quiet=open.filter(o=>(lastAct[o.id]||o.created||'')<addD(t,-21));if(quiet.length)out.push({sev:'lo',i:'moon',t:`${quiet.length} deal${quiet.length>1?'s have':' has'} gone quiet`,d:'No activity in three weeks: '+quiet.slice(0,2).map(o=>o.name).join(' · '),go:'pipeline'});
 const d=dupGroups().length;if(d)out.push({sev:'lo',i:'git-merge',t:`${d} possible duplicate${d>1?'s':''}`,d:'Review and merge',go:'dupes'});
 return out}
function bellCount(){const b=$('#bellbtn .bct');if(b){const n=alerts().filter(a=>a.sev!=='lo').length;b.textContent=n||''}}
function openAlerts(){const l=alerts();openModal(head('Alerts',l.length?`${l.length} thing${l.length>1?'s':''} need${l.length>1?'':'s'} attention`:'All clear')+`<div class="pb">${l.map((a,i)=>`<div class="al ${a.sev}" data-algo="${esc(a.go)}"><span class="ic">${icon(a.i)}</span><div><b>${esc(a.t)}</b><small>${esc(a.d)}</small></div></div>`).join('')||'<div class="empty">Nothing needs you right now</div>'}</div><div class="pf"><button class="btn" data-act="digest">${icon('mail')}Email me this list</button></div>`)}

$('#bellbtn').addEventListener('click',()=>{closeMenus();openAlerts()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-algo]');if(a){closeModal();go(a.dataset.algo)}});

/* ---------- email drafts ---------- */
function mergeTpl(s,ctx){return String(s||'').replace(/\{(\w+)\}/g,(m,k)=>ctx[k]!=null&&ctx[k]!==''?ctx[k]:m)}
let MAILCTX=null;
function openMail(ctx){MAILCTX=ctx;const tl=TPLS();const t=tl.find(x=>x.id===ctx.tpl)||tl[0];const m={first:ctx.first||'',last:ctx.last||'',company:ctx.company||'',deal:ctx.deal||'',me:me()};
 openModal(head('Email '+esc(ctx.name||ctx.to||''),esc(ctx.to||'No email address on file'))+`<div class="pb"><div class="form">${fld('Template',`<select class="inp" id="m_tpl">${tl.map(x=>`<option value="${esc(x.id)}" ${x.id===t.id?'selected':''}>${esc(x.name)}</option>`).join('')}<option value="">Blank email</option></select>`,1)}${fld('To',inp('m_to',ctx.to,'email'),1)}${fld('Subject',inp('m_sub',ctx.tpl===''?'':mergeTpl(t.subject,m)),1)}${fld('Message',`<textarea class="inp" id="m_body" style="min-height:220px">${esc(ctx.tpl===''?'':mergeTpl(t.body,m))}</textarea>`,1)}</div><p class="note">Kindra creates a draft for you to check and send. It never sends emails on its own.</p></div>
 <div class="pf"><button class="btn" data-act="mailto">Open in mail app</button><button class="btn" data-act="mdraft" data-v="Microsoft 365">Outlook draft</button><button class="btn pri" data-act="mdraft" data-v="Gmail">Gmail draft</button></div>`)}
document.addEventListener('change',e=>{if(e.target.id==='m_tpl'&&MAILCTX){openMail({...MAILCTX,tpl:e.target.value,to:val('m_to')})}});
function logMail(sub){const c=MAILCTX||{};put('activities',{id:uid('ac'),type:'Email',subject:sub||'Email',date:today(),done:true,owner:me(),oppId:c.oppId||'',contactId:c.contactId||'',campaignId:'',projectId:'',notes:''},1);if(c.contactId&&S.contacts[c.contactId]){const k=S.contacts[c.contactId];k.lastTouch=today();put('contacts',k,1)}}
async function mcpDraft(server,to,sub,body){const m=window.claude&&claude.use?await claude.use('mcp'):null;if(!m)throw{code:'na'};
 const r=server==='Gmail'?await m.callTool('Gmail','create_draft',{to:to?[to]:[],subject:sub,body}):await m.callTool('Microsoft 365','outlook_create_draft',{...(to?{to:[to]}:{}),subject:sub,body:body.split(/\n\n+/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join(''),bodyType:'html'});
 const p=payloadOf(r);let url='';walk(p,o=>{url=url||o.viewUrl||o.webLink||''});return url}
function draftMail(to,sub,body){openModal(head('Draft email')+`<div class="pb"><div class="form">${fld('To',inp('m_to',to,'email'),1)}${fld('Subject',inp('m_sub',sub),1)}${fld('Message',`<textarea class="inp" id="m_body" style="min-height:240px">${esc(body)}</textarea>`,1)}</div></div><div class="pf"><button class="btn" data-act="mailto">Open in mail app</button><button class="btn" data-act="mdraft" data-v="Microsoft 365">Outlook draft</button><button class="btn pri" data-act="mdraft" data-v="Gmail">Gmail draft</button></div>`);MAILCTX={}}

/* ---------- inject into record modals: custom fields, consent, files, email, history ---------- */
function cfHTML(coll,o){const fs=CF()[coll]||[];const cv=o.custom||{};const k=coll+'|'+o.id;
 let h=fs.map(f=>{const v=cv[f.id]??'';const a=`data-cf="${esc(k)}" data-f="${esc(f.id)}"`;const ctl=f.type==='select'?`<select class="inp" ${a}><option value=""></option>${(f.options||[]).map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select>`:`<input class="inp" type="${f.type==='number'?'number':f.type==='date'?'date':'text'}" ${a} value="${esc(v)}">`;return fld(esc(f.label),ctl)}).join('');
 if(coll==='contacts'){const a=`data-cf="${esc(k)}"`;h+=fld('Marketing consent',`<select class="inp" ${a} data-f="@consent">${['Unknown','Consented','Legitimate interest','Opted out'].map(x=>`<option ${x===(o.consent||'Unknown')?'selected':''}>${x}</option>`).join('')}</select>`)+fld('Consent recorded',`<input class="inp" type="date" ${a} data-f="@consentDate" value="${esc(o.consentDate||'')}">`)}
 return h?`<div class="sec">More details${coll!=='contacts'?'<span class="r"><button class="btn ghost sm" data-go="fields">Edit fields</button></span>':''}</div><div class="form">${h}</div>`:''}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.cf){(CFP[t.dataset.cf]=CFP[t.dataset.cf]||{})[t.dataset.f]=t.value}},true);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cf){(CFP[t.dataset.cf]=CFP[t.dataset.cf]||{})[t.dataset.f]=t.value}},true);
function filesHTML(coll,o){return`<div class="sec">Files<span class="r"><button class="btn sm" data-act="attach" data-c="${coll}" data-id="${esc(o.id)}">${icon('paperclip')}Attach</button></span></div><div class="flist" id="flist">${(o.files||[]).map(f=>`<a href="${esc(f.url)}" target="_blank" rel="noopener">${icon('file-text')}<span style="flex:1">${esc(f.name)}</span><small class="note">${fd(f.at)} · ${esc(f.by)}</small></a>`).join('')||'<p class="note">No files yet. Attach contracts, proposals, POs or notes.</p>'}</div>`}
function inject(coll,o,isNew){const m=$('#modal .pb');if(!m)return;const f=m.querySelector('.form');if(f&&!m.querySelector('[data-cf]'))f.insertAdjacentHTML('afterend',cfHTML(coll,o));
 if(!isNew&&coll!=='contacts')m.insertAdjacentHTML('beforeend',filesHTML(coll,o));
 const pf=$('#modal .pf');if(pf&&!isNew){pf.insertAdjacentHTML('afterbegin',`<button class="btn ghost" data-act="hist" data-c="${coll}" data-id="${esc(o.id)}">${icon('history')}History</button>`);
  if(coll==='contacts')pf.insertAdjacentHTML('beforeend',`<button class="btn" data-act="mailct">${icon('mail')}Email</button>`)}icons()}
const _openOpp10=openOpp;openOpp=function(id,preset){_openOpp10(id,preset);if(UI.oppTab==='overview')inject('opps',CUR,!id)};
const _openCt10=openCt;openCt=function(id,preset){_openCt10(id,preset);inject('contacts',CUR,!id)};
const _openCo10=openCo;openCo=function(id){_openCo10(id);inject('companies',CUR,!id)};
const fpick=document.createElement('input');fpick.type='file';fpick.multiple=true;fpick.style.display='none';document.body.appendChild(fpick);let FTARGET=null;
fpick.addEventListener('change',async()=>{const fl=[...fpick.files];fpick.value='';if(!fl.length||!FTARGET)return;const as=await getAssets();if(!as){toast('File storage is not available in this view');return}
 const[c,id]=FTARGET;const o=S[c][id];if(!o)return;toast('Uploading…');for(const f of fl){try{const a=await as.upload(f);o.files=[...(o.files||[]),{name:f.name,size:f.size,id:a.id,url:a.url||('/_blob/'+a.id),at:today(),by:me()}]}catch(e){toast('Could not upload '+f.name)}}
 put(c,o);const l=$('#flist');if(l){const t=document.createElement('div');t.innerHTML=filesHTML(c,o);l.replaceWith(t.querySelector('#flist'));icons()}toast('Saved')});

/* ---------- workflow rules ---------- */
const _moveStage10=moveStage;moveStage=function(o,st){const before=o.stage;const r=_moveStage10(o,st);if(o.stage===st&&before!==st)runRules(o,st);return r};
function runRules(o,st){const rs=RULES().filter(r=>r.stage===st);rs.forEach(r=>{const who=r.to==='owner'?(o.owner||me()):r.to;put('activities',{id:uid('ac'),type:'Task',subject:r.text+' · '+o.name,date:addD(today(),+r.days||0),done:false,owner:who,oppId:o.id,contactId:o.contactId||'',campaignId:'',projectId:'',notes:'Created by a rule',rule:r.id},1)});if(rs.length){render();toast(`${rs.length} follow-up task${rs.length>1?'s':''} created by your rules`)}}

/* ---------- bulk select on lists ---------- */
const SEL={contacts:new Set(),companies:new Set()};
function bulkBar(c){const n=SEL[c].size;if(!n)return'';const p=P();return`<div class="bulkbar"><b>${n} selected</b><select class="sel" data-bulk="owner"><option value="">Assign owner</option>${p.owners.map(x=>`<option>${esc(x)}</option>`).join('')}</select>${c==='contacts'?`<select class="sel" data-bulk="status"><option value="">Set status</option>${['New','Working','Nurture','Qualified','Customer'].map(x=>`<option>${x}</option>`).join('')}</select><select class="sel" data-bulk="camp"><option value="">Add to campaign</option>${arr('campaigns').map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select><select class="sel" data-bulk="consent"><option value="">Set consent</option>${['Consented','Legitimate interest','Opted out'].map(x=>`<option>${x}</option>`).join('')}</select>`:`<select class="sel" data-bulk="sector"><option value="">Set sector</option>${p.sectors.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select>`}<button class="btn sm" data-act="bulkexp" data-c="${c}">${icon('download')}Export</button><button class="btn sm" data-act="bulkdel" data-c="${c}">${icon('trash-2')}Delete</button><button class="btn sm" data-act="bulkclr" data-c="${c}">Clear</button></div>`}
function addSel(html,c,rowRe){const all=c==='contacts'?arr('contacts'):arr('companies');html=html.replace('<thead><tr>',`<thead><tr><th class="cb"><input type="checkbox" aria-label="Select all" data-selall="${c}" ${SEL[c].size&&SEL[c].size>=all.length?'checked':''}></th>`);
 html=html.replace(rowRe,(m,a,id,b)=>`<tr class="click${SEL[c].has(id)?' seld':''}"${a}${id}${b}><td class="cb"><input type="checkbox" aria-label="Select" data-sel="${c}" data-id="${id}" ${SEL[c].has(id)?'checked':''}></td><td>`);
 return html.replace('<div class="card" style="padding:4px 8px"><table',bulkBar(c)+'<div class="card" style="padding:4px 8px"><table')}
const _vContacts10=vContacts;vContacts=function(){let h=addSel(_vContacts10(),'contacts',/<tr class="click"( data-act="ct" data-id=")([^"]+)(")><td>/g);
 h=h.replace(/(data-id="([^"]+)"[^]*?<td>)(<span class="tag[^"]*">[^<]*<\/span>)/g,(m,a,id,tag)=>{const c=S.contacts[id];return a+tag+(c&&c.consent==='Opted out'?' <span class="tag b">Opted out</span>':'')});return h};
const _vCompanies10=vCompanies;vCompanies=function(){return addSel(_vCompanies10(),'companies',/<tr class="click"( data-go="company-)([^"]+)(")><td>/g)};
document.addEventListener('click',e=>{const t=e.target;if(t.matches&&t.matches('input[data-sel],input[data-selall]')){e.stopPropagation();const c=t.dataset.sel||t.dataset.selall;
 if(t.dataset.selall){if(t.checked){const q=(F.q||'').toLowerCase();(c==='contacts'?arr('contacts'):arr('companies')).forEach(x=>SEL[c].add(x.id))}else SEL[c].clear()}else{t.checked?SEL[c].add(t.dataset.id):SEL[c].delete(t.dataset.id)}render()}
 else if(t.closest&&t.closest('td.cb')){e.stopPropagation()}},true);
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.bulk||!t.value)return;const c=UI.view==='contacts'?'contacts':'companies';const v=t.value;let n=0;
 SEL[c].forEach(id=>{const o=S[c][id];if(!o)return;if(t.dataset.bulk==='owner')o.owner=v;if(t.dataset.bulk==='status')o.status=v;if(t.dataset.bulk==='sector')o.sector=v;if(t.dataset.bulk==='consent'){o.consent=v;o.consentDate=today()}if(t.dataset.bulk==='camp'){if(o.consent==='Opted out')return;o.campaignIds=[...new Set([...(o.campaignIds||[]),v])]}put(c,o,1);n++});
 render();toast(`Updated ${n} record${n!==1?'s':''}`)});

/* ---------- saved views on the pipeline ---------- */
const _filterBar10=filterBar;filterBar=function(extra=''){if(UI.view!=='pipeline')return _filterBar10(extra);const vs=prof('views').list||[];
 return _filterBar10(extra+`<select class="sel" data-sview="1" style="margin-left:auto"><option value="">Saved views</option>${vs.map((v,i)=>`<option value="${i}">${esc(v.name)}</option>`).join('')}</select><button class="btn ghost sm" data-act="saveview">${icon('plus')}Save view</button>`)};
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset.sview||t.value==='')return;const v=(prof('views').list||[])[+t.value];if(!v)return;Object.assign(F,{sector:'',prop:'',sub:'',owner:''},v.f);if(v.pipe)UI.pipe=v.pipe;UI.showLost=!!v.lost;render()});

/* ---------- CSV ---------- */
function csvParse(t){const rows=[];let r=[],f='',q=false;t=String(t).replace(/^\ufeff/,'');for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===','||ch==='\t'&&!t.includes(',')){r.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';if(r.some(x=>x.trim()))rows.push(r);r=[]}else f+=ch}r.push(f);if(r.some(x=>x.trim()))rows.push(r);return rows}
const csvCell=v=>{v=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);return/[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csvOut=(head,rows)=>[head,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n');
function flat(c,o){const p=P();const r={...o};delete r.custom;Object.entries(o.custom||{}).forEach(([k,v])=>{const f=(CF()[c]||[]).find(x=>x.id===k);r[f?f.label:k]=v});
 if(r.companyId!==undefined)r.company=coName(o.companyId);if(c==='opps'){r.stage=stage(o.stage)?.name||o.stage;r.sector=secOf(o.sector)?.name||o.sector;r.proposition=propOf(o.prop)?.name||o.prop}if(c==='companies')r.sector=secOf(o.sector)?.name||o.sector;
 for(const k in r){if(r[k]&&typeof r[k]==='object')delete r[k]}return r}
function exportColl(c,ids){const l=(ids?[...ids].map(id=>S[c][id]):arr(c)).filter(Boolean).map(o=>flat(c,o));const keys=[...new Set(l.flatMap(Object.keys))].filter(k=>!['updated','companyId','auto'].includes(k));
 saveFile(`Kindra ${({opps:'deals'})[c]||c} ${today()}.csv`,new Blob([csvOut(keys,l.map(r=>keys.map(k=>r[k])))],{type:'text/csv'})).then(ok=>ok&&toast('Exported '+l.length+' rows'))}

/* ---------- import ---------- */
const IMPT={contacts:[['first','First name',/^first|forename|given/],['last','Last name',/^last|surname|family/],['full','Full name',/^(full )?name$|contact name/],['title','Job title',/title|role|position/],['company','Company',/company|organi[sz]ation|employer|account/],['email','Email',/e-?mail/],['phone','Phone',/phone|mobile|tel/],['linkedin','LinkedIn',/linkedin/],['status','Status',/status/],['owner','Owner',/owner/],['notes','Notes',/note|comment/]],
 companies:[['name','Company name',/name|company|organi[sz]ation/],['sector','Sector',/sector|industry/],['location','Location',/location|city|town|address/],['website','Website',/web|url|domain/],['size','Size',/size|employees/],['notes','Notes',/note|comment|description/]],
 opps:[['name','Deal name',/deal|opportunity|name|title/],['company','Company',/company|client|account|organi[sz]ation/],['value','Value (£)',/value|amount|revenue|£/],['stage','Stage',/stage|status/],['close','Expected close',/close|date/],['owner','Owner',/owner/],['sector','Sector',/sector|industry/],['notes','Notes',/note|description/]]};
let IMP={type:'contacts',head:[],rows:[],map:{}};
function guessMap(){const used=new Set();IMP.map={};IMPT[IMP.type].forEach(([k,,re])=>{const i=IMP.head.findIndex((h,j)=>!used.has(j)&&re.test(h.toLowerCase().trim()));if(i>=0){IMP.map[k]=i;used.add(i)}})}
function vData(){const T=IMPT[IMP.type];const prev=IMP.rows.slice(0,4);
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Bring your data <em>in and out</em></h1><p>Import from a spreadsheet or another CRM (save it as CSV first). Matching people and companies are updated rather than duplicated.</p></div></div>
 <div class="grid g2"><div class="card"><h3>${icon('upload')}Import</h3><div class="bar-row"><span class="seg">${[['contacts','People'],['companies','Companies'],['opps','Deals']].map(([k,n])=>`<button class="${IMP.type===k?'on':''}" data-act="imptype" data-v="${k}">${n}</button>`).join('')}</span><button class="btn pri" data-act="imppick">${icon('upload')}Choose CSV file</button></div>
 ${IMP.rows.length?`<p class="note" style="margin:10px 0">${IMP.rows.length} rows found. Check which column goes where.</p>${T.map(([k,l])=>`<div class="maprow"><span>${l}</span><select class="inp" data-imap="${k}"><option value="">Not imported</option>${IMP.head.map((h,i)=>`<option value="${i}" ${IMP.map[k]===i?'selected':''}>${esc(h)}${prev[0]&&prev[0][i]?' · e.g. '+esc(String(prev[0][i]).slice(0,24)):''}</option>`).join('')}</select></div>`).join('')}
 <div class="bar-row" style="margin-top:14px"><button class="btn ghost" data-act="impclear">Cancel</button><button class="btn pri" data-act="imprun" style="margin-left:auto">Import ${IMP.rows.length} ${IMP.type==='opps'?'deals':IMP.type==='companies'?'companies':'people'}</button></div>`:`<p class="note" style="margin-top:12px">Columns are matched automatically from their headings, and you can change any of them before importing. Companies that don't exist yet are created for you.</p>`}</div>
 <div class="card"><h3>${icon('download')}Export</h3><p class="note">Download any list as CSV, with your custom fields included.</p><div class="flist" style="margin-top:8px">${[['contacts','People'],['companies','Companies'],['opps','Deals'],['activities','Activities and tasks'],['invoices','Invoices'],['projects','Projects']].map(([c,n])=>`<a href="#" data-act="exp" data-c="${c}">${icon('table')}<span style="flex:1">${n}</span><small class="note">${arr(c).length} rows</small></a>`).join('')}<a href="#" data-act="expall">${icon('download')}<span style="flex:1">Full backup of everything (JSON)</span></a></div></div></div>`}
const ipick=document.createElement('input');ipick.type='file';ipick.accept='.csv,text/csv,.tsv,.txt';ipick.style.display='none';document.body.appendChild(ipick);
ipick.addEventListener('change',async()=>{const f=ipick.files[0];ipick.value='';if(!f)return;const rows=csvParse(await f.text());if(rows.length<2){toast('That file has no rows to import');return}IMP.head=rows[0].map(h=>h.trim());IMP.rows=rows.slice(1);guessMap();render()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.imap){if(t.value==='')delete IMP.map[t.dataset.imap];else IMP.map[t.dataset.imap]=+t.value}});
function coFind(name,create){if(!name)return'';const n=normCo(name);let c=arr('companies').find(x=>normCo(x.name)===n);if(!c&&create){c={id:uid('co'),name:name.trim(),sector:'',location:'',website:'',size:'',notes:'',created:today()};put('companies',c,1)}return c?c.id:''}
function fillBlank(o,src){let ch=0;for(const[k,v]of Object.entries(src)){if(v!==''&&v!=null&&(o[k]===''||o[k]==null)){o[k]=v;ch++}}return ch}
function runImport(){const g=(r,k)=>IMP.map[k]!=null?String(r[IMP.map[k]]??'').trim():'';const p=P();let made=0,upd=0,skip=0;
 for(const r of IMP.rows){if(IMP.type==='contacts'){let first=g(r,'first'),last=g(r,'last');if(!first&&!last&&g(r,'full')){const s=g(r,'full').split(/\s+/);first=s.shift();last=s.join(' ')}if(!first&&!last&&!g(r,'email')){skip++;continue}
   const email=g(r,'email').toLowerCase();const coId=coFind(g(r,'company'),true);const ex=arr('contacts').find(c=>email&&(c.email||'').toLowerCase()===email)||arr('contacts').find(c=>c.first.toLowerCase()===first.toLowerCase()&&c.last.toLowerCase()===last.toLowerCase()&&(!coId||c.companyId===coId));
   const src={first,last,title:g(r,'title'),companyId:coId,email,phone:g(r,'phone'),linkedin:g(r,'linkedin'),owner:p.owners.includes(g(r,'owner'))?g(r,'owner'):'',notes:g(r,'notes')};
   if(ex){if(fillBlank(ex,src)){put('contacts',ex,1);upd++}else skip++}else{put('contacts',{id:uid('ct'),...src,owner:src.owner||me(),status:['New','Working','Nurture','Qualified','Customer'].includes(g(r,'status'))?g(r,'status'):'New',source:'Import',campaignIds:[],created:today(),lastTouch:''},1);made++}}
  else if(IMP.type==='companies'){const name=g(r,'name');if(!name){skip++;continue}const sec=p.sectors.find(s=>s.name.toLowerCase()===g(r,'sector').toLowerCase());const src={location:g(r,'location'),website:g(r,'website'),size:g(r,'size'),notes:g(r,'notes'),sector:sec?sec.id:''};const id=coFind(name,false);
   if(id){if(fillBlank(S.companies[id],src)){put('companies',S.companies[id],1);upd++}else skip++}else{put('companies',{id:uid('co'),name,...src,created:today()},1);made++}}
  else{const name=g(r,'name');if(!name){skip++;continue}const coId=coFind(g(r,'company'),true);if(arr('opps').some(o=>o.name.toLowerCase()===name.toLowerCase()&&o.companyId===coId)){skip++;continue}
   const st=p.stages.find(s=>s.name.toLowerCase()===g(r,'stage').toLowerCase()||s.id===g(r,'stage').toLowerCase());const sec=p.sectors.find(s=>s.name.toLowerCase()===g(r,'sector').toLowerCase());const cl=g(r,'close');let close=/^\d{4}-\d{2}-\d{2}/.test(cl)?cl.slice(0,10):'';const m=cl.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(m)close=(m[3].length===2?'20'+m[3]:m[3])+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
   put('opps',{id:uid('op'),name,companyId:coId,contactId:'',value:+String(g(r,'value')).replace(/[^0-9.]/g,'')||0,stage:st?st.id:'lead',prob:null,close:close||addD(today(),90),sector:sec?sec.id:(S.companies[coId]?.sector||p.sectors[0]?.id),prop:p.props[0]?.id,sub:'',campaignId:'',owner:p.owners.includes(g(r,'owner'))?g(r,'owner'):me(),source:'Import',next:'',notes:g(r,'notes'),created:today()},1);made++}}
 IMP={type:IMP.type,head:[],rows:[],map:{}};render();toast(`Imported: ${made} new, ${upd} updated, ${skip} skipped`)}

/* ---------- duplicates ---------- */
function dupGroups(){const ign=new Set(P().dupIgnore||[]);const out=[];const seen=new Set();
 const cs=arr('contacts').filter(c=>!c.erased);const byE={},byN={};cs.forEach(c=>{const e=(c.email||'').toLowerCase().trim();if(e)(byE[e]=byE[e]||[]).push(c);const n=(c.first+' '+c.last).toLowerCase().replace(/\s+/g,' ').trim();if(n.length>3)(byN[n+'|'+(c.companyId||'')]=byN[n+'|'+(c.companyId||'')]||[]).push(c)});
 [...Object.values(byE),...Object.values(byN)].forEach(g=>{if(g.length<2)return;const k='contacts:'+g.map(x=>x.id).sort().join('+');if(seen.has(k)||ign.has(k))return;seen.add(k);out.push({c:'contacts',k,recs:g,why:g.every(x=>(x.email||'').toLowerCase()===(g[0].email||'').toLowerCase()&&x.email)?'Same email address':'Same name at the same company'})});
 const byC={};arr('companies').forEach(c=>{const n=normCo(c.name);if(n)(byC[n]=byC[n]||[]).push(c)});Object.values(byC).forEach(g=>{if(g.length<2)return;const k='companies:'+g.map(x=>x.id).sort().join('+');if(ign.has(k))return;out.push({c:'companies',k,recs:g,why:'Names match once Ltd, The and punctuation are ignored'})});
 return out}
function recCard(c,o){if(c==='contacts'){const n=arr('opps').filter(x=>x.contactId===o.id).length,a=arr('activities').filter(x=>x.contactId===o.id).length;return`<b>${esc(cnm(o))}</b><small>${esc(o.title||'No title')} · ${esc(coName(o.companyId)||'No company')}</small><small>${esc(o.email||'No email')} · ${esc(o.phone||'No phone')}</small><small>${n} deals · ${a} activities · added ${fd(o.created)}</small>`}
 const n=arr('opps').filter(x=>x.companyId===o.id).length,p=arr('contacts').filter(x=>x.companyId===o.id).length;return`<b>${esc(o.name)}</b><small>${esc(secOf(o.sector)?.name||'No sector')} · ${esc(o.location||'No location')}</small><small>${p} people · ${n} deals</small>`}
function vDupes(){const g=dupGroups();return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>${g.length?`<em>${g.length}</em> possible duplicate${g.length>1?'s':''}`:'No duplicates found'}</h1><p>Merging keeps the record you choose, fills its blanks from the other one, and moves every deal, activity and person across. It's logged in the audit trail.</p></div></div>
 ${g.map(x=>`<div class="card"><div class="bar-row" style="margin-bottom:10px"><span class="tag">${x.c==='contacts'?'People':'Companies'}</span><span class="note">${esc(x.why)}</span><button class="btn ghost sm" data-act="dupign" data-k="${esc(x.k)}" style="margin-left:auto">Not duplicates</button></div><div class="dup">${x.recs.slice(0,2).map((o,i)=>`<div>${recCard(x.c,o)}<button class="btn sm ${i?'':'pri'}" style="margin-top:10px" data-act="merge" data-c="${x.c}" data-keep="${esc(o.id)}" data-drop="${esc(x.recs[1-i].id)}">${icon('git-merge')}Keep this one</button></div>`).join('')}</div></div>`).join('')||'<div class="card empty">Kindra checks for matching emails, names and company names. Nothing to tidy up.</div>'}`}
function mergeRec(c,keepId,dropId){const k=S[c][keepId],d=S[c][dropId];if(!k||!d)return;fillBlank(k,Object.fromEntries(Object.entries(d).filter(([x])=>!['id','created','updated'].includes(x))));
 ['campaignIds','files'].forEach(f=>{if(d[f])k[f]=[...new Map([...(k[f]||[]),...d[f]].map(v=>[typeof v==='object'?v.id||v.name:v,v])).values()]});k.custom={...(d.custom||{}),...(k.custom||{})};
 const rep=(coll,field)=>arr(coll).forEach(o=>{if(o[field]===dropId){o[field]=keepId;put(coll,o,1)}});
 if(c==='contacts'){rep('opps','contactId');rep('activities','contactId');arr('campaigns').forEach(x=>{if((x.audienceIds||[]).includes(dropId)){x.audienceIds=[...new Set(x.audienceIds.map(i=>i===dropId?keepId:i))];put('campaigns',x,1)}})}
 else{['contacts','opps','projects','invoices','activities'].forEach(cl=>rep(cl,'companyId'))}
 put(c,k,1);logAudit(c,k,'Merged',[['merged in',recName(c,d),recName(c,k)]]);_del10(c,dropId);render();toast('Merged')}

/* ---------- custom fields ---------- */
let CFW=null;
function vFields(){if(!CFW)CFW=JSON.parse(JSON.stringify(CF()));const sect=[['opps','Deals'],['contacts','People'],['companies','Companies']];
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Custom fields</h1><p>Add the details your business tracks. They appear on each record, in imports and exports, and as groupings in Reports.</p></div><button class="btn" data-act="cfreset">Discard</button><button class="btn pri" data-act="cfsave">Save fields</button></div>
 <div class="grid g3">${sect.map(([c,n])=>`<div class="card"><h3>${n}</h3>${(CFW[c]||[]).map((f,i)=>`<div style="border-bottom:1px solid var(--line);padding:10px 0"><div class="form" style="grid-template-columns:1fr 120px">${fld('Label',`<input class="inp" data-cfw="${c}" data-i="${i}" data-k="label" value="${esc(f.label)}">`)}${fld('Type',`<select class="inp" data-cfw="${c}" data-i="${i}" data-k="type">${['text','number','date','select'].map(t=>`<option ${t===f.type?'selected':''}>${t}</option>`).join('')}</select>`)}</div>${f.type==='select'?fld('Options (comma separated)',`<input class="inp" data-cfw="${c}" data-i="${i}" data-k="options" value="${esc((f.options||[]).join(', '))}">`,1):''}<button class="btn ghost sm" data-act="cfdel" data-c="${c}" data-i="${i}" style="color:var(--bad)">Remove</button></div>`).join('')||'<p class="note">No custom fields yet</p>'}<button class="btn sm" data-act="cfadd" data-c="${c}" style="margin-top:10px">${icon('plus')}Add field</button></div>`).join('')}</div>`}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.cfw&&CFW){const f=CFW[t.dataset.cfw][+t.dataset.i];f[t.dataset.k]=t.dataset.k==='options'?t.value.split(',').map(s=>s.trim()).filter(Boolean):t.value}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.cfw&&CFW&&t.dataset.k==='type'){CFW[t.dataset.cfw][+t.dataset.i].type=t.value;render()}});

/* ---------- rules ---------- */
let RW=null;
function vRules(){if(!RW)RW=JSON.parse(JSON.stringify(RULES()));const p=P();
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Rules that <em>do the admin</em> for you</h1><p>When a deal moves stage, Kindra creates the follow-up tasks. They show in Tasks and in the alerts bell.</p></div><button class="btn" data-act="rreset">Discard</button><button class="btn pri" data-act="rsave">Save rules</button></div>
 <div class="card">${RW.map((r,i)=>`<div class="form rulerow" style="grid-template-columns:170px 1fr 150px 110px auto;align-items:end;border-bottom:1px solid var(--line);padding:10px 0">${fld('When a deal moves to',`<select class="inp" data-rw="${i}" data-k="stage">${p.stages.map(s=>`<option value="${s.id}" ${s.id===r.stage?'selected':''}>${esc(s.name)}</option>`).join('')}</select>`)}${fld('Create this task',`<input class="inp" data-rw="${i}" data-k="text" value="${esc(r.text)}">`)}${fld('For',`<select class="inp" data-rw="${i}" data-k="to"><option value="owner" ${r.to==='owner'?'selected':''}>Deal owner</option>${p.owners.map(o=>`<option ${o===r.to?'selected':''}>${esc(o)}</option>`).join('')}</select>`)}${fld('Due in (days)',`<input class="inp" type="number" min="0" data-rw="${i}" data-k="days" value="${r.days}">`)}<button class="btn ghost sm" data-act="rdel" data-i="${i}" style="color:var(--bad);margin-bottom:6px">Remove</button></div>`).join('')}
 <button class="btn sm" data-act="radd" style="margin-top:12px">${icon('plus')}Add rule</button></div>
 <div class="card"><h3>${icon('bell')}Alerts</h3><p class="note">The bell at the top gathers what needs you: overdue and due tasks, messages and approvals, leads to review, escalations, assurance returns, overdue invoices, deals past their close date, deals that have gone quiet for three weeks, and duplicates. "Email me this list" drafts it as an email.</p></div>`}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.rw!=null&&RW){RW[+t.dataset.rw][t.dataset.k]=t.value}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.rw!=null&&RW){RW[+t.dataset.rw][t.dataset.k]=t.value}});

/* ---------- templates ---------- */
let TW=null;
function vTemplates(){if(!TW)TW=JSON.parse(JSON.stringify(TPLS()));
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Email templates</h1><p>Use them from any person's record. Merge fields: {first}, {last}, {company}, {deal}, {me}.</p></div><button class="btn" data-act="treset">Discard</button><button class="btn pri" data-act="tsave">Save templates</button></div>
 <div class="grid g2">${TW.map((t,i)=>`<div class="card"><div class="form">${fld('Name',`<input class="inp" data-tw="${i}" data-k="name" value="${esc(t.name)}">`,1)}${fld('Subject',`<input class="inp" data-tw="${i}" data-k="subject" value="${esc(t.subject)}">`,1)}${fld('Message',`<textarea class="inp" style="min-height:170px" data-tw="${i}" data-k="body">${esc(t.body)}</textarea>`,1)}</div><button class="btn ghost sm" data-act="tdel" data-i="${i}" style="color:var(--bad)">Remove</button></div>`).join('')}</div><button class="btn" data-act="tadd">${icon('plus')}Add template</button>`}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.tw!=null&&TW){TW[+t.dataset.tw][t.dataset.k]=t.value}});

/* ---------- users & roles ---------- */
function vUsers(){const p=P(),u=USERS();
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Users and roles</h1><p>Everyone has open access for now. Roles are recorded here, and Read only already hides create and save buttons. Full sign-in and permission rules arrive with the hosted version.</p></div></div>
 <div class="card"><div class="bar-row"><span>You are working as</span><select class="sel" data-me="1">${p.owners.map(o=>`<option ${o===me()?'selected':''}>${esc(o)}</option>`).join('')}</select></div></div>
 <div class="card" style="padding:4px 8px"><table class="stack"><thead><tr><th>Person</th><th>Role</th><th>Email</th></tr></thead><tbody>${p.owners.map(o=>`<tr><td><div class="who">${av(o)}<b>${esc(o)}</b></div></td><td><select class="inp" data-urole="${esc(o)}">${ROLES.map(r=>`<option ${r===((u[o]||{}).role||(o===p.owners[0]?'Admin':'Sales'))?'selected':''}>${r}</option>`).join('')}</select></td><td><input class="inp" type="email" data-uemail="${esc(o)}" value="${esc((u[o]||{}).email||'')}" placeholder="name@company.com"></td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h3>What each role is for</h3><p class="note"><b>Admin:</b> settings, rate cards and users. <b>Manager:</b> approves margin exceptions and sees all commercials. <b>Sales:</b> pipeline, clients and campaigns. <b>Delivery:</b> projects, returns and timesheets. <b>Read only:</b> can look but not change.</p></div>`}
document.addEventListener('change',e=>{const t=e.target;const u=JSON.parse(JSON.stringify(USERS()));
 if(t.dataset.urole){u[t.dataset.urole]={...(u[t.dataset.urole]||{}),role:t.value};savePlanKey('users',u);toast('Role saved')}
 if(t.dataset.uemail){u[t.dataset.uemail]={...(u[t.dataset.uemail]||{}),email:t.value.trim()};savePlanKey('users',u)}
 if(t.dataset.me){ME=t.value;try{localStorage.setItem('lodestar:me',ME)}catch(x){}render();toast('Working as '+ME)}});

/* ---------- privacy ---------- */
function staleContacts(){const m=+(P().retentionMonths||24);const cut=addD(today(),-Math.round(m*30.4));const last={};arr('activities').forEach(a=>{if(a.contactId&&(!last[a.contactId]||a.date>last[a.contactId]))last[a.contactId]=a.date});
 return arr('contacts').filter(c=>!c.erased&&c.status!=='Customer'&&!arr('opps').some(o=>o.contactId===c.id&&isOpen(o))&&[(last[c.id]||''),(c.lastTouch||''),(c.created||'')].sort().pop()<cut)}
function vPrivacy(){const cs=arr('contacts').filter(c=>!c.erased);const cnt=k=>cs.filter(c=>(c.consent||'Unknown')===k).length;const st=staleContacts();
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Privacy and <em>GDPR</em></h1><p>Track the lawful basis for contacting people, keep data only as long as you need it, and answer access or erasure requests in a couple of taps.</p></div></div>
 <div class="kpis">${['Consented','Legitimate interest','Unknown','Opted out'].map(k=>`<div class="kpi"><div class="l">${k}</div><div class="v">${cnt(k)}</div></div>`).join('')}</div>
 <p class="note" style="margin:-6px 0 18px">Opted-out people are flagged on their record and can't be added to campaigns. Set consent on a person's record or in bulk from the People list.</p>
 <div class="grid g2"><div class="card"><h3>${icon('history')}Data retention</h3><div class="bar-row"><span>Remove people with no contact for</span><select class="sel" data-ret="1">${[12,18,24,36,48].map(m=>`<option value="${m}" ${m===+(P().retentionMonths||24)?'selected':''}>${m} months</option>`).join('')}</select></div>
 <p class="note" style="margin:10px 0">${st.length?`${st.length} ${st.length>1?'people are':'person is'} past this period, aren't customers and have no open deals.`:'Nobody is past the retention period.'}</p>${st.slice(0,6).map(c=>`<div class="note">· ${esc(cnm(c))}, ${esc(coName(c.companyId)||'no company')}</div>`).join('')}${st.length?`<button class="btn" style="margin-top:12px" data-act="anonall">${icon('eye-off')}Anonymise ${st.length}</button>`:''}</div>
 <div class="card"><h3>${icon('user-x')}Access and erasure requests</h3><label class="note">Find the person</label><select class="inp" id="pv_ct"><option value="">Choose someone</option>${cs.sort((a,b)=>a.last<b.last?-1:1).map(c=>`<option value="${esc(c.id)}">${esc(cnm(c))}${c.companyId?' · '+esc(coName(c.companyId)):''}</option>`).join('')}</select>
 <div class="bar-row" style="margin-top:12px"><button class="btn" data-act="sar">${icon('download')}Export their data</button><button class="btn" data-act="erase" style="color:var(--bad)">${icon('user-x')}Erase this person</button></div><p class="note" style="margin-top:10px">Erasing removes their name and contact details everywhere but keeps deal values and activity counts, so your reports stay accurate.</p></div></div>`}
function anonymise(c){Object.assign(c,{first:'Erased',last:'contact',email:'',phone:'',linkedin:'',title:'',notes:'',enrich:null,custom:{},erased:true,status:'Nurture'});put('contacts',c,1);arr('activities').filter(a=>a.contactId===c.id).forEach(a=>{a.notes='';put('activities',a,1)})}
document.addEventListener('change',e=>{if(e.target.dataset.ret){savePlanKey('retentionMonths',+e.target.value)}});

/* ---------- audit view & record history ---------- */
const COLL_N={opps:'Deal',contacts:'Person',companies:'Company',activities:'Activity',projects:'Project',invoices:'Invoice',campaigns:'Campaign',config:'Settings',captures:'Capture',threads:'Message'};
function audRow(a){return`<div class="aud"><div><small>${new Date(a.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small><br>${av(a.who)} <small>${esc(a.who)}</small></div><div><b>${esc(a.action)}</b> ${esc((COLL_N[a.coll]||a.coll).toLowerCase())} <b>${esc(a.name)}</b>${(a.ch||[]).map(([k,f,t])=>`<div class="chg">${esc(k)}: <s>${esc(f)}</s> → ${esc(t)}</div>`).join('')}</div></div>`}
let AUDF={who:'',coll:''};
function vAudit(){const l=arr('audit').filter(a=>(!AUDF.who||a.who===AUDF.who)&&(!AUDF.coll||a.coll===AUDF.coll)).sort((a,b)=>b.at-a.at).slice(0,200);
 return`<div class="ph"><div><div class="eyebrow">Settings</div><h1>Audit trail</h1><p>Every change, who made it and what it was before. Kept for good governance and for any buyer's due diligence.</p></div><button class="btn" data-act="expaudit">${icon('download')}Export</button></div>
 <div class="bar-row filters"><select class="sel" data-audf="who"><option value="">Everyone</option>${P().owners.map(o=>`<option ${o===AUDF.who?'selected':''}>${esc(o)}</option>`).join('')}</select><select class="sel" data-audf="coll"><option value="">All records</option>${Object.entries(COLL_N).map(([k,n])=>`<option value="${k}" ${k===AUDF.coll?'selected':''}>${n}</option>`).join('')}</select></div>
 <div class="card">${l.map(audRow).join('')||'<div class="empty">No changes recorded yet. Edit something and it will show here.</div>'}</div>`}
document.addEventListener('change',e=>{if(e.target.dataset.audf){AUDF[e.target.dataset.audf]=e.target.value;render()}});

/* ---------- reports ---------- */
const RENT={opps:{n:'Deals',g:[['stage','Stage'],['sector','Sector'],['prop','Proposition'],['owner','Owner'],['source','Source'],['campaignId','Campaign'],['companyId','Client'],['closeM','Close month'],['closeQ','Close quarter']],m:[['count','Number of deals'],['value','Total value'],['weighted','Weighted value'],['gm','Gross margin £']],f:[['open','Open'],['won','Won'],['lost','Lost'],['all','All']]},
 contacts:{n:'People',g:[['status','Status'],['source','Source'],['owner','Owner'],['companyId','Company'],['consent','Consent'],['createdM','Month added']],m:[['count','Number of people']],f:[['all','All']]},
 activities:{n:'Activities',g:[['type','Type'],['owner','Owner'],['month','Month'],['campaignId','Campaign']],m:[['count','Number of activities']],f:[['done','Done'],['open','Not done'],['all','All']]},
 invoices:{n:'Invoices',g:[['status','Status'],['companyId','Client'],['month','Month raised']],m:[['count','Number of invoices'],['amount','Amount']],f:[['all','All'],['unpaid','Unpaid']]},
 projects:{n:'Projects',g:[['status','Status'],['rag','Latest RAG'],['companyId','Client'],['pm','Delivery lead']],m:[['count','Number of projects'],['value','Contract value']],f:[['live','Live'],['all','All']]}};
['opps','contacts','companies'].forEach(()=>{});
const DEF_REP=[{id:'rp1',name:'Open pipeline by sector',ent:'opps',grp:'sector',meas:'weighted',flt:'open'},{id:'rp2',name:'Wins by owner',ent:'opps',grp:'owner',meas:'value',flt:'won'},{id:'rp3',name:'BD activity by type',ent:'activities',grp:'type',meas:'count',flt:'done'},{id:'rp4',name:'Pipeline by procurement route',ent:'opps',grp:'cf:route',meas:'value',flt:'open'}];
let REP=null;
function invAmt(i){return(i.lines||[]).reduce((a,l)=>a+(+l.qty||1)*(+l.rate||0),0)}
function repGroups(ent){const cf=(CF()[ent]||[]).map(f=>['cf:'+f.id,f.label]);return[...RENT[ent].g,...cf]}
function repKey(ent,o,g){const p=P();if(g.startsWith('cf:'))return(o.custom||{})[g.slice(3)]||'Not set';
 switch(g){case'stage':return stage(o.stage)?.name||o.stage;case'sector':return secOf(o.sector)?.name||'No sector';case'prop':return propOf(o.prop)?.name||'None';case'campaignId':return S.campaigns[o.campaignId]?.name||'No campaign';case'companyId':return coName(o.companyId)||'None';
  case'closeM':return(o.close||'').slice(0,7)||'None';case'closeQ':{if(!o.close)return'None';const d=pd(o.close);return d.getFullYear()+' Q'+(Math.floor(d.getMonth()/3)+1)}
  case'createdM':return(o.created||'').slice(0,7)||'Unknown';case'month':return(o.date||'').slice(0,7)||'Unknown';case'consent':return o.consent||'Unknown';
  case'rag':{const r=(o.returns||[]).slice().sort((a,b)=>a.date<b.date?1:-1)[0];return r?({R:'Red',A:'Amber',G:'Green'})[r.rag]||r.rag||'Not reported':'Not reported'}
  default:return o[g]||'Not set'}}
function repRun(r){const ent=r.ent;let l=arr(ent);const f=r.flt;
 if(ent==='opps')l=l.filter(o=>f==='all'||(f==='open'?isOpen(o):o.stage===f));if(ent==='activities')l=l.filter(a=>!a.auto&&(f==='all'||(f==='done'?a.done:!a.done)));if(ent==='invoices'&&f==='unpaid')l=l.filter(i=>i.status!=='Paid');if(ent==='projects'&&f==='live')l=l.filter(p=>p.status!=='Closed');if(ent==='contacts')l=l.filter(c=>!c.erased);
 const m={};l.forEach(o=>{const k=repKey(ent,o,r.grp);let v=1;if(r.meas==='value')v=+o.value||0;if(r.meas==='weighted')v=(+o.value||0)*((o.prob??stage(o.stage)?.p??0)/100);if(r.meas==='amount')v=invAmt(o);if(r.meas==='gm'){try{v=econ(o).gm||0}catch(e){v=0}}m[k]=(m[k]||0)+v});
 const rows=Object.entries(m).sort((a,b)=>/month|Q$|closeQ|closeM|createdM/.test(r.grp)?(a[0]<b[0]?-1:1):b[1]-a[1]);return{rows,total:rows.reduce((a,x)=>a+x[1],0),n:l.length}}
const fmtM=(r,v)=>r.meas==='count'?Math.round(v).toLocaleString('en-GB'):gbp(v);
function vReports(){const saved=P().reports||DEF_REP;if(!REP)REP={...saved[0]};const r=REP;const E=RENT[r.ent];if(!E.m.some(x=>x[0]===r.meas))r.meas=E.m[0][0];if(!E.f.some(x=>x[0]===r.flt))r.flt=E.f[0][0];if(!repGroups(r.ent).some(x=>x[0]===r.grp))r.grp=E.g[0][0];
 const res=repRun(r);const mx=Math.max(1,...res.rows.map(x=>x[1]));
 return`<div class="ph"><div><div class="eyebrow">Reports</div><h1>${esc(r.name||'New report')}</h1><p>${res.n} ${E.n.toLowerCase()} · total <b>${fmtM(r,res.total)}</b></p></div><button class="btn" data-act="repcsv">${icon('download')}CSV</button><button class="btn" data-act="repmail">${icon('mail')}Email</button><button class="btn pri" data-act="repsave">Save report</button></div>
 <div class="bar-row" style="flex-wrap:wrap;gap:8px;margin-bottom:14px">${saved.map(s=>`<button class="btn sm ${s.id===r.id?'pri':''}" data-act="repopen" data-id="${esc(s.id)}">${esc(s.name)}</button>`).join('')}<button class="btn ghost sm" data-act="repnew">${icon('plus')}New report</button></div>
 <div class="card"><div class="form" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">${fld('Report name',`<input class="inp" data-rep="name" value="${esc(r.name||'')}">`)}${fld('Show',`<select class="inp" data-rep="ent">${Object.entries(RENT).map(([k,v])=>`<option value="${k}" ${k===r.ent?'selected':''}>${v.n}</option>`).join('')}</select>`)}${fld('Which',`<select class="inp" data-rep="flt">${E.f.map(([k,n])=>`<option value="${k}" ${k===r.flt?'selected':''}>${n}</option>`).join('')}</select>`)}${fld('Grouped by',`<select class="inp" data-rep="grp">${repGroups(r.ent).map(([k,n])=>`<option value="${k}" ${k===r.grp?'selected':''}>${esc(n)}</option>`).join('')}</select>`)}${fld('Measure',`<select class="inp" data-rep="meas">${E.m.map(([k,n])=>`<option value="${k}" ${k===r.meas?'selected':''}>${n}</option>`).join('')}</select>`)}</div></div>
 <div class="card"><div class="rbars">${res.rows.map(([k,v])=>`<div class="rbar"><span title="${esc(k)}">${esc(k)}</span><i style="width:${v/mx*100}%"></i><b>${fmtM(r,v)}</b></div>`).join('')||'<div class="empty">Nothing matches</div>'}</div></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.rep&&REP){REP[t.dataset.rep]=t.value;if(t.dataset.rep==='ent'){const E=RENT[t.value];REP.flt=E.f[0][0];REP.grp=E.g[0][0];REP.meas=E.m[E.m.length>1?1:0][0]}if(t.dataset.rep!=='name')render()}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.rep==='name'&&REP)REP.name=t.value});
function repText(r){const res=repRun(r);return`${r.name}\n\n`+res.rows.map(([k,v])=>`${k}: ${fmtM(r,v)}`).join('\n')+`\n\nTotal: ${fmtM(r,res.total)}\n\nFrom Kindra, ${fd(today())}`}

/* ---------- email & calendar sync ---------- */
let SYNC={busy:false,log:[],newp:[]};
const emRe=/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
function vSync(){const pr=prof('sync');const src=pr.src||'gmail';
 return`<div class="ph"><div><div class="eyebrow">Clients</div><h1>Email and calendar, <em>logged for you</em></h1><p>Kindra reads who you've emailed and met, matches them to people in your CRM, and logs each one against the right client and deal. It only reads, and never sends anything.</p></div></div>
 <div class="card"><div class="bar-row" style="flex-wrap:wrap"><span class="seg">${[['gmail','Google'],['outlook','Microsoft 365']].map(([k,n])=>`<button class="${src===k?'on':''}" data-act="syncsrc" data-v="${k}">${n}</button>`).join('')}</span><select class="sel" id="syncdays">${[3,7,14,30].map(d=>`<option value="${d}" ${d===(pr.days||7)?'selected':''}>Last ${d} days</option>`).join('')}</select>
 <button class="btn pri" data-act="syncrun" ${SYNC.busy?'disabled':''}>${SYNC.busy?'<span class="spin"></span>Syncing…':icon('refresh-cw')+'Sync now'}</button></div>
 <label class="syncauto note" style="margin-top:12px"><input type="checkbox" data-syncauto="1" ${pr.auto?'checked':''} style="width:18px;height:18px;accent-color:var(--g)"><span>Sync automatically when I open Kindra (at most every six hours)</span></label>
 <p class="note" style="margin-top:8px">${pr.last?'Last synced '+new Date(pr.last).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+(pr.lastN!=null?` · ${pr.lastN} new item${pr.lastN!==1?'s':''} logged`:''):'Not synced yet'}</p></div>
 ${SYNC.newp.length?`<div class="card"><h3>${icon('user-plus')}New people at your clients</h3><p class="note">These people emailed or met you from a client's domain but aren't in Kindra yet.</p>${SYNC.newp.map((p,i)=>`<div class="al" style="cursor:default"><span class="ic">${av(p.name||p.email)}</span><div style="flex:1"><b>${esc(p.name||p.email)}</b><small>${esc(p.email)} · ${esc(coName(p.companyId))}</small></div><button class="btn sm" data-act="syncadd" data-i="${i}">${icon('plus')}Add</button></div>`).join('')}</div>`:''}
 ${SYNC.log.length?`<div class="card"><h3>Logged this time</h3>${SYNC.log.slice(0,30).map(a=>`<div class="aud"><small>${fd(a.date)}</small><div><b>${esc(a.type)}:</b> ${esc(a.subject)}<div class="chg">${esc(cnm(S.contacts[a.contactId]))} · ${esc(coName(S.contacts[a.contactId]?.companyId))}</div></div></div>`).join('')}</div>`:''}`}
function domOf(e){return String(e||'').toLowerCase().split('@')[1]||''}
const FREE=/^(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|me|aol|proton(mail)?)\./;
async function runSync(quiet){if(SYNC.busy)return;const pr=prof('sync');const src=pr.src||'gmail',days=+(($('#syncdays')||{}).value||pr.days||7);
 const m=window.claude&&claude.use?await claude.use('mcp'):null;if(!m){if(!quiet)toast('Connectors are not available in this view');return}
 SYNC.busy=true;if(!quiet)render();const byEmail={};arr('contacts').forEach(c=>{if(c.email)byEmail[c.email.toLowerCase()]=c});
 const doms={};arr('contacts').forEach(c=>{const d=domOf(c.email);if(d&&!FREE.test(d)&&c.companyId)doms[d]=c.companyId});arr('companies').forEach(c=>{const d=String(c.website||'').toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];if(d)doms[d]=c.id});
 const mine=(myEmail()||'').toLowerCase();const have=new Set(arr('activities').map(a=>a.extId).filter(Boolean));const items=[];
 const take=(kind,o,id,subject,date,future)=>{const txt=JSON.stringify(o);const ems=[...new Set((txt.match(emRe)||[]).map(x=>x.toLowerCase()))].filter(x=>x!==mine);if(!ems.length)return;items.push({kind,id,subject,date,future,ems,names:o})};
 try{if(src==='gmail'){const r=payloadOf(await m.callTool('Gmail','search_threads',{query:`newer_than:${days}d -category:promotions -category:social -category:forums`,pageSize:50,view:'THREAD_VIEW_MINIMAL'}));
   walk(r,o=>{if(o.subject!=null&&(o.sender||o.from||o.toRecipients||o.participants)){take('Email',o,'gm:'+(o.id||o.messageId||o.threadId||o.subject+o.date),o.subject,String(o.date||o.internalDate||'').slice(0,10))}});
   try{const st=new Date(Date.now()-days*864e5),en=new Date(Date.now()+14*864e5);const loc=d=>ds(d)+'T00:00:00';const ev=payloadOf(await m.callTool('Google Calendar','list_events',{startTime:loc(st),endTime:loc(en),pageSize:100}));
    walk(ev,o=>{if((o.summary||o.title)&&o.start&&o.attendees){const s=o.start.dateTime||o.start.date||o.start;take('Meeting',o,'gc:'+(o.id||o.iCalUID||o.summary+s),o.summary||o.title,String(s).slice(0,10),String(s).slice(0,10)>today())}})}catch(e){}}
  else{const r=payloadOf(await m.callTool('Microsoft 365','outlook_email_search',{afterDateTime:`${days} days ago`,limit:50}));
   walk(r,o=>{if(o.subject!=null&&(o.from||o.sender||o.toRecipients||o.uri)){take('Email',o,'ol:'+(o.uri||o.id||o.subject+o.receivedDateTime),o.subject,String(o.receivedDateTime||o.sentDateTime||o.date||'').slice(0,10))}});
   try{const ev=payloadOf(await m.callTool('Microsoft 365','outlook_calendar_search',{query:'*',afterDateTime:`${days} days ago`,beforeDateTime:'in 14 days',limit:25,order:'newest'}));
    walk(ev,o=>{if(o.subject&&o.start&&(o.attendees||o.organizer)){const s=o.start.dateTime||o.start;take('Meeting',o,'oc:'+(o.uri||o.id||o.subject+s),o.subject,String(s).slice(0,10),String(s).slice(0,10)>today())}})}catch(e){}}}
 catch(e){SYNC.busy=false;const c=e&&e.code;if(!quiet)toast(c==='server_not_connected'||c==='not_granted'?`Connect ${src==='gmail'?'Gmail and Google Calendar':'Microsoft 365'} in Claude to sync`:'Sync failed'+(e&&e.message?': '+e.message:''));render();return}
 const log=[],newp=new Map();
 for(const it of items){if(have.has(it.id))continue;const date=/^\d{4}-\d{2}-\d{2}$/.test(it.date)?it.date:today();const hit=it.ems.map(e=>byEmail[e]).filter(Boolean);
  for(const c of hit.slice(0,3)){const op=arr('opps').filter(o=>isOpen(o)&&(o.contactId===c.id||o.companyId===c.companyId)).sort((a,b)=>(b.value||0)-(a.value||0))[0];
   const a={id:uid('ac'),type:it.kind,subject:it.subject||(it.kind==='Email'?'Email':'Meeting'),date,done:!it.future,owner:me(),oppId:op?op.id:'',contactId:c.id,campaignId:'',projectId:'',notes:'Logged by '+(src==='gmail'?'Google':'Microsoft 365')+' sync',extId:it.id+'|'+c.id,synced:true};
   if(have.has(a.extId))continue;have.add(a.extId);put('activities',a,1);log.push(a);if(!it.future&&(c.lastTouch||'')<date){c.lastTouch=date;put('contacts',c,1)}}
  have.add(it.id);it.ems.forEach(e=>{if(byEmail[e]||newp.has(e))return;const co=doms[domOf(e)];if(co){const raw=JSON.stringify(it.names);const mm=raw.match(new RegExp('"(?:name|displayName)"\\s*:\\s*"([^"]{2,60})"[^}]{0,80}'+e.replace(/[.+]/g,'\\$&'),'i'));newp.set(e,{email:e,name:mm?mm[1]:'',companyId:co})}})}
 SYNC={busy:false,log,newp:[...newp.values()].slice(0,20)};putProf('sync',{...pr,src,days,last:Date.now(),lastN:log.length});render();if(!quiet||log.length)toast(log.length?`Logged ${log.length} email${log.length>1?'s and meetings':' or meeting'} against your clients`:'Up to date. Nothing new to log')}
let AUTO_DONE=false;function autoSync(){if(AUTO_DONE||MODE!=='db')return;AUTO_DONE=true;const pr=prof('sync');if(pr.auto&&Date.now()-(pr.last||0)>6*3600e3)setTimeout(()=>runSync(true),1500)}
document.addEventListener('change',e=>{if(e.target.dataset.syncauto){const pr=prof('sync');pr.auto=e.target.checked;putProf('sync',pr);toast(pr.auto?'Auto sync on':'Auto sync off')}});

/* ---------- actions ---------- */
Object.assign(A,{
 digest:()=>{const l=alerts();draftMail(myEmail(),'Kindra: what needs me today',`Here is what needs attention today (${fd(today())}):\n\n`+l.map(a=>`- ${a.t}${a.d?': '+a.d:''}`).join('\n')+'\n\nOpen Kindra to act on these.')},
 mailct:()=>{const c=CUR;const op=arr('opps').filter(o=>o.contactId===c.id&&isOpen(o))[0];openMail({to:c.email,name:cnm(c),first:c.first,last:c.last,company:coName(c.companyId),deal:op?op.name:'',contactId:c.id,oppId:op?op.id:''})},
 mailto:()=>{const to=val('m_to'),s=val('m_sub'),b=val('m_body');location.href=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;logMail(s);closeModal()},
 mdraft:async a=>{const sv=a.dataset.v;const to=val('m_to'),s=val('m_sub'),b=val('m_body');a.disabled=true;a.innerHTML='<span class="spin"></span>Creating…';
  try{const url=await mcpDraft(sv,to,s,b);logMail(s);closeModal();toast(`Draft saved in ${sv==='Gmail'?'Gmail':'Outlook'}`,url?'Open':null,url?()=>window.open(url,'_blank'):null)}
  catch(e){a.disabled=false;a.textContent=sv==='Gmail'?'Gmail draft':'Outlook draft';const c=e&&e.code;toast(c==='server_not_connected'||c==='not_granted'?`Connect ${sv==='Gmail'?'Gmail':'Microsoft 365'} in Claude first, or use "Open in mail app"`:c==='na'?'Connectors are not available in this view':'Could not create the draft')}},
 hist:a=>{const l=arr('audit').filter(x=>x.coll===a.dataset.c&&x.rid===a.dataset.id).sort((x,y)=>y.at-x.at);const o=S[a.dataset.c][a.dataset.id];openModal(head('History',esc(recName(a.dataset.c,o||{})))+`<div class="pb">${l.map(audRow).join('')||'<div class="empty">No changes recorded since the audit trail was switched on</div>'}</div>`)},
 attach:a=>{FTARGET=[a.dataset.c,a.dataset.id];fpick.click()},
 bulkexp:a=>exportColl(a.dataset.c,SEL[a.dataset.c]),
 bulkdel:a=>{const c=a.dataset.c;const ids=[...SEL[c]];const gone=ids.map(id=>S[c][id]).filter(Boolean);gone.forEach(o=>{logAudit(c,o,'Deleted',[]);delete S[c][o.id];if(db&&MODE==='db')db.doc(c+'/'+o.id).delete().catch(()=>{})});saveLocal();SEL[c].clear();render();toast(`Deleted ${gone.length}`,'Undo',()=>{gone.forEach(o=>put(c,o,1));render()})},
 bulkclr:a=>{SEL[a.dataset.c].clear();render()},
 saveview:()=>askName('Save this view','View name','My open deals',n=>{const pr=prof('views');pr.list=[...(pr.list||[]),{name:n,f:{sector:F.sector,prop:F.prop,sub:F.sub,owner:F.owner},pipe:UI.pipe,lost:UI.showLost}];putProf('views',pr);render();toast('View saved')}),
 imptype:a=>{IMP.type=a.dataset.v;if(IMP.rows.length)guessMap();render()},imppick:()=>ipick.click(),impclear:()=>{IMP={type:IMP.type,head:[],rows:[],map:{}};render()},imprun:()=>runImport(),
 exp:a=>exportColl(a.dataset.c),expall:()=>{const o={exported:new Date().toISOString()};COLLS.forEach(c=>o[c]=arr(c));saveFile(`Kindra backup ${today()}.json`,new Blob([JSON.stringify(o,null,1)],{type:'application/json'}))},
 merge:a=>mergeRec(a.dataset.c,a.dataset.keep,a.dataset.drop),
 dupign:a=>{savePlanKey('dupIgnore',[...(P().dupIgnore||[]),a.dataset.k]);render()},
 cfadd:a=>{CFW[a.dataset.c]=[...(CFW[a.dataset.c]||[]),{id:'f'+Date.now().toString(36),label:'New field',type:'text'}];render()},cfdel:a=>{CFW[a.dataset.c].splice(+a.dataset.i,1);render()},cfreset:()=>{CFW=null;render()},cfsave:()=>{savePlanKey('customFields',CFW);CFW=null;render();toast('Fields saved')},
 radd:()=>{RW.push({id:'r'+Date.now().toString(36),stage:'won',text:'New task',days:1,to:'owner'});render()},rdel:a=>{RW.splice(+a.dataset.i,1);render()},rreset:()=>{RW=null;render()},rsave:()=>{RW.forEach(r=>r.days=+r.days||0);savePlanKey('rules',RW);RW=null;render();toast('Rules saved')},
 tadd:()=>{TW.push({id:'t'+Date.now().toString(36),name:'New template',subject:'',body:'Hi {first},\n\n\n\nBest wishes,\n{me}'});render()},tdel:a=>{TW.splice(+a.dataset.i,1);render()},treset:()=>{TW=null;render()},tsave:()=>{savePlanKey('templates',TW);TW=null;render();toast('Templates saved')},
 anonall:()=>{const st=staleContacts();askOk(`Anonymise ${st.length} people?`,'Their names and contact details will be removed everywhere. This can\'t be undone.','Anonymise',()=>{st.forEach(anonymise);render();toast(`Anonymised ${st.length}`)})},
 sar:()=>{const id=val('pv_ct');const c=S.contacts[id];if(!c){toast('Choose a person first');return}const d={person:c,company:S.companies[c.companyId]||null,deals:arr('opps').filter(o=>o.contactId===id).map(o=>({name:o.name,stage:o.stage,value:o.value})),activities:arr('activities').filter(a=>a.contactId===id),campaigns:(c.campaignIds||[]).map(x=>S.campaigns[x]?.name).filter(Boolean),exported:new Date().toISOString()};
  saveFile(`Data for ${cnm(c)} ${today()}.json`.replace(/[^A-Za-z0-9 ._-]/g,''),new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));logAudit('contacts',c,'Exported data for',[])},
 erase:()=>{const id=val('pv_ct');const c=S.contacts[id];if(!c){toast('Choose a person first');return}askOk(`Erase ${cnm(c)}?`,'Their name and contact details will be removed everywhere. This can\'t be undone.','Erase',()=>{anonymise(c);render();toast('Erased')})},
 expaudit:()=>{const l=arr('audit').sort((a,b)=>b.at-a.at);saveFile(`Kindra audit trail ${today()}.csv`,new Blob([csvOut(['When','Who','Action','Record type','Record','Changes'],l.map(a=>[new Date(a.at).toISOString(),a.who,a.action,COLL_N[a.coll]||a.coll,a.name,(a.ch||[]).map(c=>c[0]+': '+c[1]+' -> '+c[2]).join('; ')]))],{type:'text/csv'}))},
 repopen:a=>{REP={...(P().reports||DEF_REP).find(r=>r.id===a.dataset.id)};render()},repnew:()=>{REP={id:'rp'+Date.now().toString(36),name:'New report',ent:'opps',grp:'stage',meas:'value',flt:'open'};render()},
 repsave:()=>{const l=JSON.parse(JSON.stringify(P().reports||DEF_REP));const i=l.findIndex(r=>r.id===REP.id);if(i>=0)l[i]={...REP};else l.push({...REP});savePlanKey('reports',l);toast('Report saved')},
 repcsv:()=>{const r=REP,res=repRun(r);const g=repGroups(r.ent).find(x=>x[0]===r.grp);saveFile(`${r.name} ${today()}.csv`.replace(/[^A-Za-z0-9 ._-]/g,''),new Blob([csvOut([g?g[1]:'Group',RENT[r.ent].m.find(x=>x[0]===r.meas)[1]],res.rows.map(([k,v])=>[k,Math.round(v)]))],{type:'text/csv'}))},
 repmail:()=>draftMail('',REP.name+' · '+fd(today()),repText(REP)),
 syncsrc:a=>{const pr=prof('sync');pr.src=a.dataset.v;putProf('sync',pr);render()},syncrun:()=>runSync(false),
 syncadd:a=>{const p=SYNC.newp[+a.dataset.i];if(!p)return;const nm=(p.name||p.email.split('@')[0].replace(/[._-]+/g,' ')).trim().split(/\s+/);const c={id:uid('ct'),first:cap1(nm[0]||''),last:cap1(nm.slice(1).join(' ')),title:'',companyId:p.companyId,email:p.email,phone:'',linkedin:'',status:'New',source:'Email sync',owner:me(),campaignIds:[],created:today(),lastTouch:today(),notes:''};put('contacts',c,1);SYNC.newp.splice(+a.dataset.i,1);render();toast('Added '+cnm(c),'Open',()=>openCt(c.id))}
});
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):'';

/* ---------- settings entry points ---------- */
let ASKFN=null;
function askOk(t,d,lbl,fn){ASKFN=fn;openModal(head(esc(t))+`<div class="pb"><p>${esc(d)}</p></div><div class="pf"><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="askyes">${esc(lbl)}</button></div>`,1)}
function askName(t,l,v,fn){ASKFN=n=>{n=String(n||'').trim();if(n)fn(n)};openModal(head(esc(t))+`<div class="pb"><div class="form">${fld(esc(l),inp('ask_in',v),1)}</div></div><div class="pf"><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="askyes">Save</button></div>`,1)}
A.askyes=()=>{const f=ASKFN;ASKFN=null;const n=$('#ask_in')?val('ask_in'):null;closeModal();f&&f(n)};
HELPDOC+=`
ALERTS: The bell at the top shows what needs you: overdue tasks, approvals, leads to review, escalations, assurance returns, overdue invoices, late or quiet deals and duplicates. "Email me this list" drafts it as an email.
EMAIL AND CALENDAR SYNC: Clients, then Email & calendar. Choose Google or Microsoft 365 and press Sync now. Kindra logs emails and meetings with known people against their client and biggest open deal, and suggests new people from client domains. Turn on auto sync to do this when you open Kindra.
EMAIL TEMPLATES: open a person and press Email. Pick a template, edit, then create a Gmail or Outlook draft or open your mail app. Kindra never sends email itself. Edit templates in Settings, Email templates.
IMPORT AND EXPORT: Settings, Import & export. Choose People, Companies or Deals, pick a CSV file, check the column matching and import. Existing people (same email or name and company) are updated, not duplicated. Export any list as CSV or take a full JSON backup.
DUPLICATES: Settings, Duplicates. Pick which record to keep; Kindra fills its blanks and moves deals and activities across.
CUSTOM FIELDS: Settings, Custom fields. Add text, number, date or dropdown fields to deals, people and companies. They show on the record under More details and in Reports.
RULES: Settings, Rules. When a deal moves to a stage, Kindra creates follow-up tasks for the owner or a named person.
BULK ACTIONS: tick people or companies in their lists to assign an owner, set status, sector or consent, add to a campaign, export or delete.
SAVED VIEWS: on the pipeline, set filters and press Save view. Pick it again from Saved views.
FILES: open a deal or company and press Attach to store contracts, POs and proposals.
HISTORY AND AUDIT: every record has a History button. Settings, Audit trail shows every change by anyone, and exports to CSV.
PRIVACY: Settings, Privacy tracks consent, flags people past the retention period, exports a person's data and erases people on request.
REPORTS: Performance, Reports. Choose what to show, filter, group and measure; save it, export CSV or draft it as an email.
USERS AND ROLES: Settings, Users & roles. Choose who you are working as and record roles and emails.`;

window.__k=x=>eval(x);
