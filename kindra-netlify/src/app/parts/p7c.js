
/* ---------- Kindra Assist: AI as a sub-function ---------- */
const ASSIST=[
 ['brief','sparkles','Pipeline briefing','A written read-out of where you stand against plan, and what to do this week',()=>{go('dashboard');setTimeout(()=>A.brief(),60)}],
 ['inbox','mail-search','Find opportunities in my inbox','Reads recent Gmail or Outlook and suggests deals and contacts for review',()=>{go('capture');setTimeout(()=>{const e=$('#ibbtn');e&&e.scrollIntoView({behavior:'smooth',block:'center'})},60)}],
 ['badge','id-card','Scan a name badge','Reads the badge and researches the person\'s professional background',()=>{PHOTO_MODE='badge';$('#badgefile').click()}],
 ['paste','message-square-text','Read a message or notes','Paste WhatsApp, LinkedIn, Teams or meeting notes to find the opportunity',()=>{go('capture');setTimeout(()=>{const e=$('#pastebox');if(e){e.scrollIntoView({behavior:'smooth',block:'center'});e.focus()}},60)}],
 ['notes','pencil-line','Find leads in conference notes','Turns notes, photos and voice notes from an event into possible leads',()=>{const ev=arr('captures').find(c=>c.status==='raw'&&c.eventId);go(ev?'event-'+ev.eventId:'capture')}],
 ['proposal','text','Draft a proposal','Pick a deal, then build a proposal from its deliverables, team and rate card in Word, PowerPoint or PDF',()=>{toast('Open a deal and choose Proposal');go('pipeline')}],
 ['email','megaphone','Draft a campaign email','Writes an email for a campaign in your house tone',()=>{const c=arr('campaigns').find(x=>x.status==='Live')||arr('campaigns')[0];if(c){UI.campTab='email';go('campaign-'+c.id)}else go('campaigns')}],
 ['weekly','newspaper','Weekly team update','Pulls this week\'s wins and progress into a message to send round',()=>{go('weekly');setTimeout(()=>A.wkai(),60)}],
 ['ask','message-circle-question','Ask how Kindra works','Quick answers about the system before you contact support',()=>openHelp()]];
function openAssist(){const pend=arr('captures').filter(c=>c.status==='pending').length;
 openModal(head('Assist','Built-in help for the repetitive work. Nothing is added to the CRM until you approve it.')+`<div class="pb">${pend?`<button class="card" data-go="capture" data-act="close" style="width:100%;display:flex;align-items:center;gap:12px;text-align:left;margin-bottom:14px;background:var(--p5);border:0">${icon('inbox')}<span><b>${pend} suggestion${pend>1?'s':''} waiting for review</b><br><span class="note">Open the review queue</span></span>${icon('chevron-right')}</button>`:''}<div class="list">${ASSIST.map(([k,i,n,d])=>`<div class="it" data-assist="${k}"><span class="av" style="background:var(--soft);color:var(--ink)">${icon(i)}</span><div style="flex:1"><b>${n}</b><small>${d}</small></div>${icon('chevron-right')}</div>`).join('')}</div></div>`)}
function openHelp(){closeModal();const h=$('#help');h.classList.add('open');setTimeout(()=>$('#helpin')&&$('#helpin').focus(),50)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-assist]');if(a){e.stopPropagation();const x=ASSIST.find(z=>z[0]===a.dataset.assist);closeModal();x&&x[4]()}},true);
$('#assistbtn').addEventListener('click',()=>{closeMenus();openAssist()});
