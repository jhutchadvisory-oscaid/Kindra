/* p37: sign-in panel rotates through the Kindra suite */
const SISL=[
 ['crm','Kindra','Where your best work','comes together.','From the first conversation with a client to the people who deliver the work, everything your firm does lives in one place, connected and live.'],
 ['crm','Kindra Connect','Every opportunity,','caught live.','The CRM that reads your inbox, briefs you before meetings and writes your follow-ups, so nothing slips.'],
 ['insight','Kindra Insight','Know what\'s changing,','before they ask.','New leaders, strategies and policy shifts across your market, turned into something worth saying to each client.'],
 ['bid','Kindra Win','Bids that win,','written faster.','Qualify in minutes, drag in your best case studies and get a predicted score before the buyer ever sees it.'],
 ['innovate','Kindra Shape','Think together,','live.','A whiteboard your whole team can huddle round, with silent storms, idea fusion and a customer in the room.'],
 ['deploy','Kindra Deliver','Deliver what','you promised.','Waterfall, agile or a plan on a page, with the benefits tracked all the way to the client\'s board.'],
 ['perform','Kindra Grow','Grow people,','not paperwork.','Roadmaps, learning and reflection that help everyone get better at the work they love.']];
let SIT=null,SII=0;
const _ssi37=showSignIn;showSignIn=function(){_ssi37.apply(this,arguments);const mid=document.querySelector('#signin .sib-mid');if(!mid)return;SII=0;
 mid.innerHTML=`<div class="sisl">${SISL.map(([k,n,a,b,d],i)=>`<div class="sis${i===0?' on':''}" style="--sc:${APPOF[k].c}"><h1>${a}<br><em>${b}</em></h1><p>${d}</p></div>`).join('')}</div>`;
 siGo(0);clearInterval(SIT);if(!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches))SIT=setInterval(()=>{if(!document.querySelector('#signin .sisl')){clearInterval(SIT);return}siGo((SII+1)%SISL.length)},10000)};
function siGo(i){SII=i;const sib=document.querySelector('#signin .sib');if(!sib)return;const c=APPOF[SISL[i][0]].c;sib.style.setProperty('--sc',c);const r=sib.querySelector('.silogo svg rect');if(r){r.style.fill=c}const t=sib.querySelector('.silogo span');if(t){t.style.opacity=0;setTimeout(()=>{t.textContent=SISL[i][1];t.style.opacity=1},350)}
 sib.querySelectorAll('.sis').forEach((s,j)=>s.classList.toggle('on',j===i));sib.querySelectorAll('[data-sidot]').forEach((d,j)=>{d.classList.toggle('on',j===i);d.classList.remove('run');if(j===i){void d.offsetWidth;d.classList.add('run')}})}
document.addEventListener('click',e=>{const d=e.target.closest('[data-sidot]');if(!d)return;clearInterval(SIT);siGo(+d.dataset.sidot);SIT=setInterval(()=>{if(!document.querySelector('#signin .sisl')){clearInterval(SIT);return}siGo((SII+1)%SISL.length)},10000)});
