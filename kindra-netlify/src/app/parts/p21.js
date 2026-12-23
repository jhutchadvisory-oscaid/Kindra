
/* p21: client portal designs, brand colour, logo and full-width layout */
const PTHEMES=[
 {id:'classic',name:'Classic',d:'Warm paper and soft cards'},
 {id:'minimal',name:'Minimal',d:'Clean white with fine lines'},
 {id:'bold',name:'Bold',d:'Brand-coloured header, big type'},
 {id:'editorial',name:'Editorial',d:'Serif headlines, magazine feel'},
 {id:'midnight',name:'Midnight',d:'Dark mode'}];
const PSW=['#2d55d6','#0f766e','#7c3aed','#b45309','#be123c','#0369a1','#4d7c0f','#111827','#0e7490','#c2410c','#9d174d','#475569'];
const pcfg=c=>c&&c.portal||{};
const _sp21=showPortal;
showPortal=function(){const y=$('#portal')?.scrollTop||0;_sp21.apply(this,arguments);dressPortal();const p=$('#portal');if(p)p.scrollTop=y;};
function dressPortal(){const el=$('#portal');if(!el)return;const c=S.companies[PORTAL.co];if(!c)return;const cfg=pcfg(c);const th=cfg.theme||'classic';
 el.classList.add('pt-'+th);
 if(cfg.logo){const m=el.querySelector('.pmono');if(m)m.outerHTML=`<span class="plogo"><img src="${esc(cfg.logo)}" alt="${esc(c.name)} logo"></span>`}
 // wide layouts: put cards side by side on big screens
 const main=el.querySelector('.pmain');
 if(main&&['proposals','projects'].includes(PORTAL.tab)){const cards=[...main.children].filter(x=>x.classList.contains('pc'));if(cards.length>1){const g=document.createElement('div');g.className='pwide';cards[0].before(g);cards.forEach(x=>g.appendChild(x))}}
 const left=el.querySelector('.pcols>div:first-child');if(left)left.classList.add('pwide','pwl');
 if(PORTAL.tab==='settings'&&main)main.innerHTML=custHTML(c);
 icons();
 const col=$('#pc_col');if(col)col.addEventListener('change',()=>pcSet({accent:col.value}));
}
function custHTML(c){const cfg=pcfg(c);const th=cfg.theme||'classic';const acc=cfg.accent||pcol(c.name);
 return`<h2 class="pt">Settings</h2><div class="pset"><div class="pc"><div class="pch"><div><b>Branding</b><small>Choose how your portal looks. Changes save straight away and show for everyone at ${esc(c.name)}.</small></div></div>
 <h4 class="psh">${icon('layout-template')}Design</h4><div class="ptg">${PTHEMES.map(t=>`<button class="ptc${t.id===th?' on':''}" data-act="pctheme" data-v="${t.id}"><span class="ptm ptm-${t.id}" style="--acc:${acc}"><i></i><b></b><em></em><em></em></span><span><b>${t.name}</b><small>${t.d}</small></span>${t.id===th?icon('check'):''}</button>`).join('')}</div>
 <h4 class="psh">${icon('palette')}Brand colour</h4><div class="psw">${PSW.map(s=>`<button data-act="pcacc" data-v="${s}" style="background:${s}" class="${s.toLowerCase()===String(acc).toLowerCase()?'on':''}" aria-label="${s}"></button>`).join('')}<label class="pscus" title="Pick any colour"><input type="color" id="pc_col" value="${esc(acc)}"><span>Custom</span></label></div>
 <h4 class="psh">${icon('image-up')}Logo</h4><div class="plup">${cfg.logo?`<div class="plprev"><img src="${esc(cfg.logo)}" alt=""></div>`:`<div class="plprev empty">${initials(c.name)}<small>No logo yet</small></div>`}<div class="pact" style="justify-content:flex-start;margin-top:10px"><button class="btn sm pri accbtn" data-act="pclogo">${icon('upload')}${cfg.logo?'Replace logo':'Upload logo'}</button>${cfg.logo?`<button class="btn sm ghost" data-act="pclogox">Remove</button>`:''}</div><small class="note">PNG or SVG with a transparent background works best. It replaces the initials in the header.</small></div>
 <div class="pact" style="margin-top:22px;justify-content:flex-start"><button class="btn sm ghost" data-act="pcreset">Reset to default</button></div></div></div>`}
const pcPut=c=>(typeof _put20==='function'?_put20:put)('companies',c,true);
function pcSet(ch){const c=S.companies[PORTAL.co];if(!c)return;c.portal={...pcfg(c),...ch};Object.keys(c.portal).forEach(k=>{if(c.portal[k]==null)delete c.portal[k]});pcPut(c);showPortal();toast('Saved')}
A.pctheme=a=>pcSet({theme:a.dataset.v});
A.pcacc=a=>pcSet({accent:a.dataset.v});
A.pclogox=()=>pcSet({logo:null});
A.pcreset=()=>{const c=S.companies[PORTAL.co];if(!c)return;delete c.portal;pcPut(c);showPortal();toast('Back to the default look')};
A.pclogo=()=>{let f=$('#pc_file');if(!f){f=document.createElement('input');f.type='file';f.id='pc_file';f.accept='image/png,image/svg+xml,image/jpeg,image/webp';f.style.display='none';document.body.appendChild(f);f.addEventListener('change',()=>{const x=f.files[0];f.value='';if(x)pcUpload(x)})}f.click()};
async function logoBlob(file){
 if(file.type==='image/svg+xml')return{blob:file,url:await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(file)})};
 const u=URL.createObjectURL(file);try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u});const k=Math.min(1,480/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);const url=cv.toDataURL('image/png');const blob=await new Promise(r=>cv.toBlob(r,'image/png'));return{blob,url}}finally{URL.revokeObjectURL(u)}}
async function pcUpload(file){if(file.size>5e6){toast('That file is over 5 MB. Try a smaller logo');return}toast('Adding logo…');try{const{blob,url}=await logoBlob(file);let src=url;const as=await getAssets();if(as){try{const a=await as.upload(new File([blob],file.name.replace(/\.[^.]+$/,'')+(file.type==='image/svg+xml'?'.svg':'.png'),{type:blob.type||file.type}));src=a.url||('/_blob/'+a.id)}catch(e){}}
 if(src.startsWith('data:')&&src.length>400000){toast('That logo is too detailed. Try a simpler or smaller file');return}pcSet({logo:src});toast('Logo added')}catch(e){toast('Could not read that image')}}
