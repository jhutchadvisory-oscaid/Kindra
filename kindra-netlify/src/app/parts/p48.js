/* p48: sign-in on wide screens: the suite as a quiet column of products beside the headline */
const _ssi48=showSignIn;showSignIn=function(){_ssi48.apply(this,arguments);const sib=document.querySelector('#signin .sib');if(!sib||sib.querySelector('.sistack'))return;
 sib.insertAdjacentHTML('beforeend',`<div class="sistack" aria-hidden="true">${APPS.map(a=>`<div class="sitile" data-k="${a.k}" style="--ac:${a.c}">${kLogo(a.c,44)}<span><b>Kindra ${a.n}</b><small>${{crm:'Relationships and pipeline',insight:'Market intelligence',bid:'Tenders and bids',innovate:'Live whiteboards',deploy:'Plans and benefits',perform:'Growth and learning'}[a.k]||''}</small></span></div>`).join('')}</div>`);siStack(SII||0)};
function siStack(i){const k=i===0?null:SISL[i][0];document.querySelectorAll('#signin .sitile').forEach(t=>{t.classList.toggle('on',!!k&&t.dataset.k===k);t.classList.toggle('dim',!!k&&t.dataset.k!==k)})}
const _siGo48=siGo;siGo=function(i){_siGo48(i);siStack(i)};
