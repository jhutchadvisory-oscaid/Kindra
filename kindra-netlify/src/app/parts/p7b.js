const LOGO='<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="10" style="fill:var(--g)"/><path d="M9 23 23 9M9 15l8 8M15 9l8 8M9 9l14 14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".92"/><circle cx="23" cy="9" r="3.4" fill="#f2c14a"/></svg>';

/* ---------- navigation: pill bar, dropdowns, mobile sheet ---------- */
const GROUPS=[
 {k:'sell',n:'Sell',c:'#c08a2e',items:[['dashboard','Dashboard','Plan, pace and forecast'],['pipeline','Pipeline','Every open deal by stage'],['contacts','Contacts','People and new leads'],['companies','Companies','Clients and partners'],['campaigns','Campaigns','Marketing linked to pipeline']]},
 {k:'capture',n:'Capture',c:'#4f6fa8',items:[['capture','Capture & review','Badges, inbox and messages'],['field','Conference mode','Quick capture on the event floor'],['messages','Messages','Ask a colleague for a view']]},
 {k:'deliver',n:'Deliver',c:'#2f7a5b',items:[['delivery','Delivery','Projects and assurance'],['capacity','Capacity','People against demand'],['invoices','Invoices','Billing and cash']]},
 {k:'team',n:'Team',c:'#b5583f',items:[['weekly','Weekly update','Good news to share'],['tasks','Tasks','What needs doing'],['plan','Plan & rates','Targets, rate cards, checklists']]}];
let DD=null,SHEET=false;const ACC={};
const viewKey=v=>{const b=v.split('-')[0];return{campaign:'campaigns',project:'delivery',event:'capture',more:'dashboard'}[b]||b};
const viewGroup=v=>sectionOf(v);
function badgeFor(k){const n=k==='capture'?arr('captures').filter(c=>c.status==='pending').length:k==='messages'?msgCount():k==='tasks'?dueCount():0;return n?`<span class="ct">${n}</span>`:''}
function drawNav(){const sec=sectionOf(UI.view);document.body.dataset.sec=sec;
 $('#topnav').innerHTML=SECTIONS.map(s=>`<button data-go="${s.views[0][0]}" class="${sec===s.k?'on':''}">${s.n}</button>`).join('');
 $('#tabs').innerHTML=[['home','Overview','layout-dashboard'],['pipeline','Pipeline','square-kanban'],['capture','Capture','scan-line'],['companies','Network','building-2'],['delivery','Delivery','briefcase']].map(([k,l,i])=>`<button class="${k==='capture'?'cap ':''}${(k==='capture'?UI.view==='capture':sectionOf(k)===sec)?'on':''}" data-go="${k}" aria-label="${l}">${icon(i)}<span>${l}</span></button>`).join('');
 if(SHEET)drawSheet()}
function drawDD(){const g=GROUPS.find(x=>x.k===DD);const b=document.querySelector(`[data-dd="${DD}"]`);if(!g||!b){closeMenus();return}const r=b.getBoundingClientRect();const dd=$('#dd');const vk=viewKey(UI.view);
 dd.innerHTML=g.items.map(([k,n,d])=>`<button class="ddi ${vk===k?'on':''}" data-go="${k}"><span class="dot" style="background:${g.c}"></span><div style="flex:1"><b>${n}</b><small>${d}</small></div>${badgeFor(k)}</button>`).join('');
 dd.style.left=Math.max(12,Math.min(r.left-8,innerWidth-332))+'px';dd.style.top=(r.bottom+12)+'px';dd.classList.add('open')}
function drawSheet(){const sec=sectionOf(UI.view);const s=$('#sheet');
 s.innerHTML=`<div class="in"><div class="hd"><button class="logo" data-go="home">${LOGO}Kindra</button><button class="btn sm" data-sheetsearch="1" style="margin-left:auto">${icon('search')}Search</button><button class="btn ghost sm" data-sheet="0" aria-label="Close">${icon('x')}</button></div>
 ${SECTIONS.map(g=>{const open=ACC[g.k]??(g.k===sec);return`<div class="acc"><button data-acc="${g.k}" aria-expanded="${open}"><span style="display:flex;align-items:center;gap:12px"><span class="sdot" style="background:var(--s-${g.k})"></span>${g.n}</span>${icon(open?'chevron-down':'chevron-right')}</button>${open?`<div class="items">${g.views.map(([k,n])=>`<button data-go="${k}" class="${UI.view===k?'on':''}">${n}${badgeFor(k)}</button>`).join('')}</div>`:''}</div>`}).join('')}
 <div class="acc"><button data-go="plan"><span style="display:flex;align-items:center;gap:12px"><span class="sdot" style="background:var(--ink)"></span>Settings</span>${icon('chevron-right')}</button></div>
 <button class="btn" data-act="mycard" style="width:100%;min-height:52px;font-size:16px;margin-top:4px">${icon('qr-code')}Connect with me</button>
 <button class="btn pri" data-sheetnew="1" style="width:100%;min-height:56px;font-size:17px;margin-top:6px">${icon('plus')}Create something new</button></div>`;s.classList.add('open')}
function closeMenus(){DD=null;SHEET=false;$('#dd').classList.remove('open');$('#sheet').classList.remove('open');document.querySelectorAll('[data-dd]').forEach(b=>{b.classList.remove('open');b.setAttribute('aria-expanded','false')})}
document.addEventListener('click',e=>{const t=e.target;const d=t.closest('[data-dd]');if(d){e.stopPropagation();DD=DD===d.dataset.dd?null:d.dataset.dd;if(DD)drawNav();else closeMenus();return}
 const sh=t.closest('[data-sheet]');if(sh){e.stopPropagation();SHEET=sh.dataset.sheet==='1';if(SHEET)drawSheet();else closeMenus();return}
 const ac=t.closest('[data-acc]');if(ac){e.stopPropagation();const g=ac.dataset.acc;ACC[g]=!(ACC[g]??(g===sectionOf(UI.view)));drawSheet();return}
 if(t.closest('[data-sheetsearch]')){closeMenus();openPal();return}
 if(t.closest('[data-sheetnew]')){closeMenus();$('#newbtn').click();return}
 if(t.closest('[data-go]'))return;
 if(SHEET&&t.id==='sheet')closeMenus()},true);
$('#menubtn').addEventListener('click',e=>{e.stopPropagation();SHEET=true;drawSheet()});
addEventListener('resize',()=>{if(DD)drawDD()});
addEventListener('scroll',()=>{if(DD)closeMenus()},{passive:true});
