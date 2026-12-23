
/* p30: Kindra suite shell: products, switcher, colours, per-product navigation, suite visual */
const APPS=[
 {k:'crm',n:'Connect',home:'home',i:'handshake',c:'#4353f0',d:'The CRM: relationships, pipeline, delivery and finance in one place.'},
 {k:'insight',n:'Insight',home:'ihome',i:'radar',c:'#1098ad',d:'Market intelligence: new leaders, strategies, policy and regulation, turned into reasons to talk.'},
 {k:'bid',n:'Win',home:'kbhome',i:'trophy',c:'#e8590c',d:'Qualify, write and win big tenders with everything you need in one workspace.'},
 {k:'innovate',n:'Shape',home:'kihome',i:'lightbulb',c:'#d6336c',d:'Huddle round a live whiteboard and solve problems together.'},
 {k:'deploy',n:'Deliver',home:'kdhome',i:'rocket',c:'#0c8f7c',d:'Plan, track and deliver projects in board, table or timeline.'},
 {k:'perform',n:'Grow',home:'kphome',i:'sprout',c:'#7048e8',d:'Learning, career roadmaps, objectives and reflection that help people grow.'}];
const APPOF={};APPS.forEach(a=>APPOF[a.k]=a);
const CRM_SECTIONS=SECTIONS.slice();
const APPSECS={crm:CRM_SECTIONS,insight:[],bid:[],innovate:[],deploy:[],perform:[]};
const APPDETAIL={};// prefix -> [app, section]
const APPTABS={};// mobile bottom tabs per app
let APP='crm';
function appOf(v){const b=String(v||'home').split('-')[0];if(APPDETAIL[b])return APPDETAIL[b][0];if(typeof DETAIL!=='undefined'&&DETAIL[b])return'crm';if(b==='suite')return null;for(const a of APPS)if(APPSECS[a.k].some(s=>s.views.some(x=>x[0]===b)))return a.k;return null}
const _sectionOf30=sectionOf;sectionOf=v=>{const b=String(v).split('-')[0];if(APPDETAIL[b])return APPDETAIL[b][1];return _sectionOf30(v)};
function setApp(a){if(!APPOF[a])a='crm';APP=a;SECTIONS.splice(0,SECTIONS.length,...APPSECS[a]);document.body.dataset.app=a;
 const lg=document.querySelector('#top .logo');if(lg){lg.dataset.go=APPOF[a].home;const t=lg.querySelector('.appn');if(t)t.textContent=APPOF[a].n}
 document.title='Kindra '+APPOF[a].n;try{localStorage.setItem('kindra:app',a)}catch(e){}}
// logo label and switcher button
(function(){const lg=document.querySelector('#top .logo');if(lg){[...lg.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()==='Kindra')n.remove()});lg.insertAdjacentHTML('beforeend','<span class="lgt">Kindra <b class="appn">CRM</b></span>');lg.insertAdjacentHTML('afterend',`<button class="appsw" id="appsw" aria-label="Switch Kindra product" aria-haspopup="menu" title="Kindra suite">${icon('layout-grid')}</button>`)}})();
function appDD(){$('#appdd')?.remove();const b=$('#appsw');if(!b)return;const r=b.getBoundingClientRect();
 document.body.insertAdjacentHTML('beforeend',`<div id="appdd" role="menu" style="left:${Math.max(10,Math.min(r.left-10,innerWidth-370))}px;top:${r.bottom+12}px"><div class="addh"><b>Kindra suite</b><button class="btn sm ghost" data-go="suite">${icon('orbit')}See the suite</button></div>${APPS.filter(canApp).map(a=>`<button class="appt${APP===a.k?' on':''}" data-appgo="${a.k}" role="menuitem"><span class="apl">${kLogo(a.c,40)}</span><span><b>Kindra ${a.n}</b><small>${a.d}</small></span></button>`).join('')}</div>`);icons()}
document.addEventListener('click',e=>{const s=e.target.closest('#appsw');if(s){e.stopPropagation();if($('#appdd'))$('#appdd').remove();else appDD();return}
 const t=e.target.closest('[data-appgo]');if(t){$('#appdd')?.remove();closeMenus&&closeMenus();go(APPOF[t.dataset.appgo].home);return}
 if(!e.target.closest('#appdd'))$('#appdd')?.remove()},true);
addEventListener('scroll',()=>$('#appdd')?.remove(),{passive:true});
function canApp(a){a=a.k||a;if(typeof can!=='function')return true;if(a==='crm')return can('timesheets')||VIEWAREAS.some(k=>can(k));return can(a)}
// permissions for the new products
['insight','bid','innovate','deploy','perform'].forEach(k=>{if(!KPERM.some(x=>x[0]===k))KPERM.splice(KPERM.length-5,0,[k,'Kindra '+APPOF[k].n])});
for(const r of ['Admin','Executive / Director','Sales & BD'])KDEF[r]+=' insight bid innovate deploy perform';
KDEF.Finance+=' innovate deploy perform';KDEF['Read only']+=' insight bid innovate deploy perform';KDEF['Delivery staff']='timesheets innovate deploy perform';KDEF.Contractor='timesheets innovate deploy';
function regApp(a,secs,detail,tabs){APPSECS[a]=secs;secs.forEach(s=>{SECPERM[s.k]=a;s.views.forEach(([k,l])=>{TITLES[k]=l})});Object.entries(detail||{}).forEach(([p,sec])=>APPDETAIL[p]=[a,sec]);if(tabs)APPTABS[a]=tabs}
// render: pick product from the view, then draw
let LASTV30='';const DYNV=[];
const _render30=render;render=function(){const v=UI.view||'home';
 if(typeof FASTVIEW==='function'&&v===LASTV30&&FASTVIEW(v))return;
 for(const [p,f] of DYNV)if(v.startsWith(p)&&!V10[v])V10[v]=()=>f(v);
 const a=appOf(v);if(a&&a!==APP)setApp(a);else if(!document.body.dataset.app)setApp(APP);
 if(!/^(k[bidp]|suite)/.test(v)&&!a&&APP!=='crm'&&CRM_SECTIONS.some(s=>s.views.some(x=>x[0]===v.split('-')[0])))setApp('crm');
 _render30();LASTV30=v;document.body.classList.toggle('kiboard',v.startsWith('kib-'));if(!v.startsWith('kib-'))document.body.classList.remove('kipresent');
 if(APP!=='crm'&&APPTABS[APP]){const sec=sectionOf(v);$('#tabs').innerHTML=APPTABS[APP].map(([k,l,i])=>`<button class="${sectionOf(k)===sec&&!(v.split('-')[0]!==k&&APPTABS[APP].some(x=>x[0]===v.split('-')[0]))||v.split('-')[0]===k?'on':''}" data-go="${k}" aria-label="${l}">${icon(i)}<span>${l}</span></button>`).join('')}
 const sw=$('#appsw');if(sw)sw.hidden=APPS.filter(canApp).length<2};
// drawNav wrapper: mobile sheet header shows product
const _drawSheet30=drawSheet;drawSheet=function(){_drawSheet30();const s=$('#sheet .in');if(!s)return;const hd=s.querySelector('.hd .logo');if(hd)hd.innerHTML=LOGO+'Kindra <b class="appn">'+APPOF[APP].n+'</b>';
 if(!s.querySelector('.sheetapps'))s.querySelector('.hd').insertAdjacentHTML('afterend',`<div class="sheetapps">${APPS.filter(canApp).map(a=>`<button data-appgo="${a.k}" class="${APP===a.k?'on':''}" style="--ac:${a.c}"><span class="apl">${kLogo(a.c,46)}</span>${a.n}</button>`).join('')}</div>`);icons()};
// "New" button per product
const NEWBY={};
$('#newbtn').addEventListener('click',e=>{if(APP!=='crm'&&NEWBY[APP]){e.stopImmediatePropagation();e.preventDefault();NEWBY[APP]()}},true);
// shared seeding helper: writes demo docs once, bypassing role checks
const rawPut=(c,o)=>(typeof _put20==='function'?_put20:put)(c,o,true);
function seedOnce(flag,fn){if(MODE!=='db'&&MODE!=='local')return;const p=P();if(!p||!p.id)return;p.seeded=p.seeded||{};if(p.seeded[flag])return;p.seeded[flag]=today();rawPut('config',p);try{fn()}catch(e){console.warn(e)}}
const pickR=(a,i)=>a[Math.abs(i)%a.length];
const team30=()=>(P().team||P().owners||[]).slice(0,14);
/* ---------- suite visual ---------- */
TITLES.suite='Kindra suite';
const kLogo=(c,sz=30)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" fill="${c}"/><path d="M9 23 23 9M9 15l8 8M15 9l8 8M9 9l14 14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".92"/><circle cx="23" cy="9" r="3.4" fill="#f2c14a"/></svg>`;
function orbitHTML(launch){const crm=APPOF.crm;const sat=APPS.filter(a=>a.k!=='crm'&&(!launch||canApp(a)));const n=sat.length;const ang=i=>(-90+(n===1?90:360/n*i+(n%2?0:180/n)))*Math.PI/180;
 return`<div class="orbit${launch?' launch':''}" id="orbit"><svg class="olines" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>${sat.map(a=>`<linearGradient id="lg_${a.k}" x1="0" x2="1"><stop offset="0" stop-color="${crm.c}"/><stop offset="1" stop-color="${a.c}"/></linearGradient>`).join('')}</defs>
 <circle cx="500" cy="320" r="235" class="oring"/><circle cx="500" cy="320" r="150" class="oring r2"/>
 ${sat.map((a,i)=>{const an=ang(i);const x=500+Math.cos(an)*360,y=320+Math.sin(an)*235;return`<path id="op_${a.k}" d="M500 320 Q ${(500+x)/2+Math.sin(an)*40} ${(320+y)/2-Math.cos(an)*40} ${x} ${y}" class="olink" stroke="url(#lg_${a.k})"/>${[0,1,2].map(j=>`<circle r="4" fill="${a.c}" class="opart"><animateMotion dur="${3.2+i*.4}s" begin="-${(j*1.1+i*.3).toFixed(2)}s" repeatCount="indefinite" keyPoints="${j%2?'1;0':'0;1'}" keyTimes="0;1" calcMode="linear"><mpath href="#op_${a.k}"/></animateMotion></circle>`).join('')}`}).join('')}</svg>
 <button class="onode core" data-appgo="crm" style="--ac:${crm.c};left:50%;top:50%"><span class="oglow"></span><span class="ologo">${kLogo(crm.c,52)}</span><b>Kindra${launch?' Connect':''}</b><small>${launch?'The CRM: clients, deals, delivery':'Connect: the CRM at the core'}</small></button>
 ${sat.map((a,i)=>{const an=ang(i);const x=50+Math.cos(an)*36,y=50+Math.sin(an)*36.7;return`<button class="onode sat" data-appgo="${a.k}" style="--ac:${a.c};left:${x}%;top:${y}%;--d:${i*.15}s"><span class="ologo sm">${kLogo(a.c,40)}</span><b>Kindra ${a.n}</b><small>${a.d}</small></button>`}).join('')}</div>`}
V10.suite=()=>`<div class="suite"><div class="suhd"><small>THE KINDRA SUITE</small><h1>One platform. <em>Every part of the work.</em></h1><p>Connect with every client, know what's changing in their world, win the work, shape the answer together, deliver it brilliantly and grow the people doing it, all on one platform with Kindra Connect at the centre.</p></div>${orbitHTML(false)}
 <div class="suflow">${[['crm','Connect','Every client, contact, deal and conversation in one place.'],['insight','Insight','A new leader, strategy or policy shift becomes a reason to call, with something worth saying.'],['bid','Win','A tender lands. Win pulls the client, case studies and partners from Connect.'],['innovate','Shape','The team huddles on a live board to shape the solution and the win themes.'],['deploy','Deliver','Won work becomes a plan with tasks, timeline and workload.'],['perform','Grow','People learn, reflect, build their roadmap and pick their next stretch.']].map(([k,t,d],i)=>`<button class="sfs" data-appgo="${k}" style="--ac:${APPOF[k].c}"><span class="sfn">${i+1}</span><b>${t}</b><span>${d}</span></button>`).join('')}</div></div>`;
/* ---------- launcher after sign-in ---------- */
function showLaunch(){const ok=APPS.filter(canApp);if(ok.length<2){$('#launch')?.remove();return}$('#launch')?.remove();const hr=new Date().getHours();
 document.body.insertAdjacentHTML('beforeend',`<div id="launch" role="dialog" aria-label="Choose a Kindra product"><div class="lchd"><span class="lclogo">${kLogo(APPOF.crm.c,34)}<b>Kindra</b></span><span class="lcme">${av(me())}<span><b>${esc(me())}</b><small>${esc(typeof myRole==='function'?myRole():'')}</small></span></span></div>
 <div class="suhd"><small>${hr<12?'GOOD MORNING':hr<18?'GOOD AFTERNOON':'GOOD EVENING'}, ${esc(me().split(' ')[0].toUpperCase())}</small><h1>Where would you like <em>to start?</em></h1><p>${ok.length===APPS.length?'You have the whole Kindra suite.':'These are the parts of Kindra your role gives you.'} You can switch at any time from the grid next to the logo.</p></div>${orbitHTML(true)}</div>`);icons()}
document.addEventListener('click',e=>{const t=e.target.closest('#launch [data-appgo]');if(t){e.stopPropagation();const a=APPOF[t.dataset.appgo];$('#launch').classList.add('out');setTimeout(()=>$('#launch')?.remove(),260);go(a.k==='crm'&&typeof tsOnly==='function'&&tsOnly()?'timesheets':a.home)}},true);
if(A.sigo){const _sigo30=A.sigo;A.sigo=a=>{_sigo30(a);showLaunch()}}
document.addEventListener('click',e=>{if(e.target.closest('[data-signin]'))setTimeout(showLaunch,0)});
