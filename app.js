import {initializeApp,getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,
 initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,setDoc,addDoc,updateDoc,deleteDoc,getDoc,writeBatch} from './firebase.js';
import {firebaseConfig} from './config.js';
import {SEED} from './seed.js';
import {STAGES,COSTS} from './hotels.js';

const CATS=[
 {k:'aereo',n:'Aéreos',c:'#3b6fd8'},
 {k:'hosp',n:'Hospedagens',c:'#d21034'},
 {k:'traslado',n:'Traslados',c:'#7a5af0'},
 {k:'passeio',n:'Passeios e experiências',c:'#16a7a2'},
 {k:'doc',n:'Documentos e assistência',c:'#d4881c'},
 {k:'roteiro',n:'Roteiro Carpe Diem',c:'#0b2a5b'},
 {k:'nota',n:'Ideias e anotações',c:'#6b7a93'}];
const CAT=Object.fromEntries(CATS.map(c=>[c.k,c]));
const PH={viagem:{n:'Em trânsito',c:'#5d7396'},cidade:{n:'Cidade do Panamá',c:'#d21034'},blas:{n:'San Blas (catamarã)',c:'#16a7a2'},resort:{n:'Resort à beira-mar',c:'#c98f1e'},bsb:{n:'Brasília',c:'#5d7396'}};
const DAYS=[[5,'viagem','Sinop → Brasília'],[6,'cidade','Brasília → Panamá'],[7,'cidade',''],[8,'cidade',''],[9,'blas','Ida a San Blas'],[10,'blas',''],[11,'resort','San Blas → resort'],[12,'resort',''],[13,'resort',''],[14,'bsb','Panamá → Brasília'],[15,'bsb','Brasília → Sinop']];
const WD=['dom','seg','ter','qua','qui','sex','sáb'];
const MAXB=700*1024;
const iso=d=>'2027-02-'+String(d).padStart(2,'0');
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okUrl=u=>typeof u==='string'&&/^https:\/\//i.test(u);
const VIEWS=['checklist','roteiro','hoteis','arquivos'];

let items=[],loaded=false,fresh=false,filter='all',editing=null,editFiles=[],me=null,db=null,unsub=null,installEvt=null;
let view=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'checklist';

function toast(t,ms=3500){const s=$('status');s.textContent=t;s.style.display='block';clearTimeout(toast.t);if(ms)toast.t=setTimeout(()=>s.style.display='none',ms)}
const inTrip=date=>/^2027-02-(0[5-9]|1[0-5])$/.test(date||'');
function fmtDate(date){if(!date)return '';const [y,m,d]=date.split('-').map(Number);const dt=new Date(y,m-1,d);return WD[dt.getDay()]+' '+String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0')}
const sortItems=a=>a.slice().sort((x,y)=>(x.order??999)-(y.order??999)||(x.date||'9').localeCompare(y.date||'9')||(x.time||'').localeCompare(y.time||'')||(x.at||0)-(y.at||0));

/* ---------- header ---------- */
function header(){
 const now=new Date(),start=new Date(2027,1,5),end=new Date(2027,1,15,23,59);
 const days=Math.ceil((start-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
 if(days>0){$('cd').textContent=days;$('cdl').textContent=days===1?'dia para embarcar':'dias para embarcar'}
 else if(now<=end){$('cd').textContent='Boa viagem!';$('cdl').textContent='a viagem está acontecendo'}
 else{$('cd').textContent='Até a próxima';$('cdl').textContent='viagem concluída'}
 $('strip').innerHTML=DAYS.map(([d,p,t])=>{const dt=new Date(2027,1,d);return `<button class="day" style="background:${PH[p].c}" data-day="${d}" title="${esc(PH[p].n)}"><b>${String(d).padStart(2,'0')}</b><small>${WD[dt.getDay()]}${t?'<br>'+esc(t):''}</small></button>`}).join('');
 $('legend').innerHTML=Object.values(PH).filter((p,i,a)=>a.findIndex(q=>q.n===p.n)===i).map(p=>`<span style="--c:${p.c}">${esc(p.n)}</span>`).join('');
}
function progress(){
 const t=items.length,d=items.filter(i=>i.done).length;
 $('pt').textContent=!me?'Entre para ver a checklist':loaded?(t?`${d} de ${t} itens prontos`:'Nenhum item ainda'):'Carregando…';
 $('pb').style.width=t?(d/t*100)+'%':'0';
}

/* ---------- views ---------- */
function row(it,showDate=true){
 const c=CAT[it.cat]||CAT.nota,meta=[];
 if(showDate&&it.date)meta.push(fmtDate(it.date));
 if(it.time)meta.push(it.time);
 if(it.place)meta.push(it.place);
 const nf=(it.files||[]).length;if(nf)meta.push(nf===1?'1 arquivo':nf+' arquivos');
 return `<div class="row${it.done?' done':''}">
  <button class="ck-hit" data-tg="${esc(it.id)}" aria-label="Marcar como pronto: ${esc(it.title)}"><span class="ck${it.done?' on':''}"></span></button>
  <button class="body" data-ed="${esc(it.id)}">${showDate?'':`<span class="tag" style="--c:${c.c}">${esc(c.n)}</span>`}<b>${esc(it.title)}</b>${meta.length?`<span class="meta">${meta.map(m=>`<span>${esc(m)}</span>`).join('')}</span>`:''}</button></div>`;
}
function render(){
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===view));
 progress();
 const v=$('view');
 if(!me){v.innerHTML='';return}
 if(!loaded){v.innerHTML='<p class="note">Carregando os itens da viagem…</p>';return}
 if(!items.length&&fresh){v.innerHTML=`<div class="sec"><p>A lista está vazia. Quer começar com a checklist que a Carpe Diem mandou (voos, hospedagens, traslados, passeios e documentos)?</p><div class="acts"><button class="btn pri" id="seed">Carregar checklist da Carpe Diem</button></div></div>`;return}
 if(view==='checklist'){
  const cats=CATS.filter(c=>filter==='all'||c.k===filter);
  v.innerHTML=`<div class="chips">${[{k:'all',n:'Tudo'},...CATS].map(c=>`<button class="chip${filter===c.k?' on':''}" data-f="${c.k}">${esc(c.n)}</button>`).join('')}</div>
  <div class="grid">${cats.map(c=>{const list=sortItems(items.filter(i=>(CAT[i.cat]?i.cat:'nota')===c.k));const d=list.filter(i=>i.done).length;
   return `<section class="sec"><h2><span class="dot" style="--c:${c.c}"></span>${esc(c.n)}<em>${d}/${list.length}</em></h2>${list.map(i=>row(i)).join('')||'<div class="empty">Nada aqui ainda.</div>'}<button class="more" data-new="${c.k}">+ Adicionar em ${esc(c.n.toLowerCase())}</button></section>`}).join('')}</div>`;
 }else if(view==='roteiro'){
  const other=sortItems(items.filter(i=>i.date&&!inTrip(i.date)));
  v.innerHTML=`<p class="note">Tudo que tem dia marcado aparece aqui, em ordem de horário. Toque num dia da faixa azul para pular direto.</p><div class="days">${DAYS.map(([d,p,t])=>{const list=items.filter(i=>i.date===iso(d)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
   return `<section class="sec" id="d${d}" style="--c:${PH[p].c}"><div class="dhead"><b>${String(d).padStart(2,'0')}</b><span>${esc(fmtDate(iso(d)))} · ${esc(PH[p].n)}</span>${t?`<small>${esc(t)}</small>`:''}</div>${list.map(i=>row(i,false)).join('')||'<div class="empty">Dia livre por enquanto.</div>'}<button class="more" data-newday="${d}">+ Adicionar neste dia</button></section>`}).join('')}
   ${other.length?`<section class="sec"><h2>Outras datas</h2>${other.map(i=>row(i)).join('')}</section>`:''}</div>`;
 }else if(view==='hoteis'){
  const safe=u=>typeof u==='string'&&u.startsWith('https://');
  const mapUrl=h=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.q||h.n+' Panama');
  v.innerHTML=`<p class="note">Sugestões para cada etapa, não são reservas. Toque em "Salvar opção" para levar um hotel para a checklist (em Hospedagens) e conversar com a Carpe Diem.</p><div class="days"><section class="sec"><h2>Estimativa sem resort</h2><p class="note">${esc(COSTS.intro)}</p><div class="costs">${COSTS.opts.map(o=>`<div class="cost"><b>${esc(o.n)}</b><small>${esc(o.d)}</small><dl>${o.l.map(([k,x])=>`<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join('')}<div class="tot"><dt>Total</dt><dd>${esc(o.t)}</dd></div></dl><p>${esc(o.o)}</p></div>`).join('')}</div><p class="note">${esc(COSTS.note)}</p></section>${STAGES.map(st=>`<section class="sec" style="--c:${st.c}"><div class="dhead"><b style="font-size:22px">${esc(st.n)}</b><small>${esc(st.d)}</small></div><p class="note" style="margin:6px 0 4px">${esc(st.intro)}</p>${st.crit?`<div class="crit"><b>Critérios para escolher</b><ol>${st.crit.map(c=>`<li><b>${esc(c.n)}</b>${c.d?`: ${esc(c.d)}`:''}</li>`).join('')}</ol><p>${esc(st.best)}</p><small>Em cada hotel: ✓ atende, ? a confirmar. Só marcamos o que já foi pesquisado.</small></div>`:''}
   ${st.groups.map(g=>`<h3 class="gh${g.ag?' ag':''}">${esc(g.n)}</h3>${g.h.map(h=>{const saved=items.find(i=>i.sug===h.n);
    return `<div class="hotel"><div class="hb"><b>${esc(h.n)}</b><span>${esc(h.t)}</span>${st.crit&&h.c!=null?`<span class="chips">${st.crit.filter(c=>h.c.includes(c.k)).map(c=>`<i class="ok">✓ ${esc(c.s)}</i>`).join('')}${st.crit.filter(c=>(h.cq||'').includes(c.k)).map(c=>`<i>? ${esc(c.s)}</i>`).join('')}</span>`:''}${h.r?`<span class="rm">${st.k==='blas'?'Cabine':'Quarto'}: ${esc(h.r)}</span>`:''}${h.p?`<span class="pr">${h.est?'Estimativa 3 noites':'Total da estadia'}: ${esc(h.p)}${h.cafe?' · café da manhã incluso':''}</span>`:''}<span class="lk">${safe(h.u)?`<a href="${esc(h.u)}" target="_blank" rel="noopener">${esc(h.un||'Site do hotel')}</a>`:''}${safe(h.b)?`<a href="${esc(h.b)}" target="_blank" rel="noopener">${esc(h.bn||'Booking')}</a>`:''}<a href="${mapUrl(h)}" target="_blank" rel="noopener">Mapa</a></span></div>${saved?`<button class="btn sm on" data-ed="${esc(saved.id)}">Salvo</button>`:`<button class="btn sm" data-sug="${esc(st.k)}|${esc(h.n)}">Salvar opção</button>`}</div>`}).join('')}`).join('')}</section>`).join('')}</div>`;
 }else{
  const files=[];items.forEach(i=>{(i.files||[]).forEach(f=>files.push({f,i}));if(okUrl(i.link))files.push({l:i.link,i})});
  v.innerHTML=`<p class="note">Vouchers, passagens, reservas, seguro e links de todos os itens, num lugar só. Para anexar, abra um item (ou toque em Adicionar) e envie o arquivo.</p>
  ${files.length?`<div class="files">${files.map(({f,l,i})=>{const c=CAT[i.cat]||CAT.nota;
   if(f){const ext=/^image\//.test(f.type||'')?'FOTO':(String(f.name).split('.').pop()||'ARQ').slice(0,4).toUpperCase();
    return `<button class="file" data-open="${esc(f.id)}"><span class="ic" style="--c:${c.c}">${esc(ext)}</span><span><b>${esc(f.name)}</b><small>${esc(i.title)}</small></span></button>`}
   return `<a class="file" href="${esc(l)}" target="_blank" rel="noopener"><span class="ic" style="--c:${c.c}">LINK</span><span><b>${esc(l.replace(/^https:\/\/(www\.)?/,'').slice(0,48))}</b><small>${esc(i.title)}</small></span></a>`}).join('')}</div>`:'<div class="sec"><div class="empty">Nenhum arquivo ou link ainda.</div></div>'}`;
 }
}

/* ---------- editor ---------- */
$('f-cat').innerHTML=CATS.map(c=>`<option value="${c.k}">${esc(c.n)}</option>`).join('');
function renderFiles(){$('fl').innerHTML=editFiles.map((f,n)=>`<div><button type="button" class="fn" data-open="${esc(f.id)}">${esc(f.name)}</button><button type="button" class="x" data-rm="${n}" aria-label="Remover ${esc(f.name)}">✕</button></div>`).join('')}
function openEd(it,preset={}){
 editing=it?it.id:null;const d=it||{cat:'nota',...preset};
 $('fh').textContent=it?'Editar item':'Novo item';
 $('f-cat').value=CAT[d.cat]?d.cat:'nota';$('f-title').value=d.title||'';$('f-date').value=d.date||'';$('f-time').value=d.time||'';
 $('f-place').value=d.place||'';$('f-link').value=d.link||'';$('f-notes').value=d.notes||'';$('f-done').checked=!!d.done;
 editFiles=(d.files||[]).map(f=>({...f}));renderFiles();
 $('fdel').hidden=!it;$('fdel').textContent='Apagar';delete $('fdel').dataset.sure;
 const by=it?.byName?`Adicionado por ${it.byName}`:'',ed=it?.edName&&it.edName!==it.byName?` · editado por ${it.edName}`:'';
 $('fby').textContent=by+ed;
 $('ov').classList.add('on');
}
function closeEd(){$('ov').classList.remove('on');editing=null;editFiles=[]}
function formData(){return{cat:$('f-cat').value,title:$('f-title').value.trim(),date:$('f-date').value,time:$('f-time').value,place:$('f-place').value.trim(),link:$('f-link').value.trim(),notes:$('f-notes').value.trim(),done:$('f-done').checked,files:editFiles}}
const nm=()=>me.displayName||String(me.email).split('@')[0];
function stamp(){return{edName:nm(),edAt:Date.now()}}
function fail(err){console.error(err);toast(err?.code==='permission-denied'?'Sem permissão para salvar. Confira se seu e-mail está na lista de acesso.':'Não deu para salvar agora. Tente de novo.',6000)}

async function save(e){
 e.preventDefault();
 const f=formData();if(!f.title){$('f-title').focus();return}
 if(f.link&&!okUrl(f.link)){if(/^http:\/\//i.test(f.link))f.link='https://'+f.link.slice(7);else if(!/^[a-z]+:/i.test(f.link))f.link='https://'+f.link;else{toast('O link precisa começar com https://');return}}
 const id=editing;closeEd();
 try{
  if(id)await updateDoc(doc(db,'items',id),{...f,...stamp()});
  else await addDoc(collection(db,'items'),{...f,byName:nm(),at:Date.now()});
  toast(navigator.onLine?'Salvo':'Salvo no celular. Vai sincronizar quando voltar a internet.');
 }catch(err){fail(err)}
}
async function toggle(id){
 const it=items.find(i=>i.id===id);if(!it)return;
 try{await updateDoc(doc(db,'items',id),{done:!it.done,...stamp()})}catch(err){fail(err)}
}
async function del(){
 const b=$('fdel');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar: apagar item';return}
 const id=editing,it=items.find(i=>i.id===id);closeEd();
 try{await deleteDoc(doc(db,'items',id));for(const f of it?.files||[])deleteDoc(doc(db,'files',f.id)).catch(()=>{});toast('Item apagado')}catch(err){fail(err)}
}

/* ---------- files ---------- */
const toB64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
async function shrink(file){
 const bmp=await createImageBitmap(file);let w=bmp.width,h=bmp.height,s=Math.min(1,1800/Math.max(w,h));
 const cv=document.createElement('canvas');
 for(let q=.82;;q-=.12){cv.width=Math.round(w*s);cv.height=Math.round(h*s);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));if(b.size<=MAXB||q<.4){if(b.size<=MAXB)return b;s*=.7;q=.94;if(s<.15)return b}}
}
async function upload(){
 const inp=$('f-file');const fs=[...inp.files];inp.value='';
 for(const file of fs){
  try{
   let blob=file,type=file.type||'application/octet-stream',name=file.name;
   if(/^image\//.test(type)&&!/svg/.test(type)){toast('Preparando '+name+'…',0);blob=await shrink(file);type='image/jpeg';name=name.replace(/\.[^.]+$/,'')+'.jpg'}
   if(blob.size>MAXB){toast(`${name} tem ${Math.round(blob.size/1024)} KB. O limite é 700 KB: salve no Google Drive e cole o link no item.`,8000);continue}
   toast('Enviando '+name+'…',0);
   const ref=await addDoc(collection(db,'files'),{name,type,data:await toB64(blob),byName:nm(),at:Date.now()});
   editFiles.push({id:ref.id,name,type});renderFiles();toast('Arquivo anexado. Toque em Salvar.');
  }catch(err){fail(err)}
 }
}
async function openFile(id){
 try{
  toast('Abrindo…',0);
  const s=await getDoc(doc(db,'files',id));if(!s.exists()){toast('Arquivo não encontrado.');return}
  const f=s.data();const bin=atob(f.data);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([u8],{type:f.type}));
  $('status').style.display='none';
  if(/^image\//.test(f.type)){$('pvimg').src=url;$('pv').classList.add('on')}
  else{const a=document.createElement('a');a.href=url;a.download=f.name;a.target='_blank';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 }catch(err){toast('Não deu para abrir o arquivo agora.');console.error(err)}
}

/* ---------- hotel suggestions ---------- */
async function saveSug(key){
 const [sk,name]=key.split('|');const st=STAGES.find(x=>x.k===sk);const h=st?.groups.flatMap(g=>g.h).find(x=>x.n===name);if(!h)return;
 try{await addDoc(collection(db,'items'),{cat:'hosp',title:`Opção: ${h.n} (${st.n})`,sug:h.n,date:st.date,notes:h.t+(h.r?' Quarto: '+h.r:'')+(h.p?(h.est?' Estimativa 3 noites: ':' Total da estadia: ')+h.p+(h.cafe?', café da manhã incluso':'')+(/[.]$/.test(h.p)?'':'.'):'')+' Ainda não reservado.',link:h.u||h.b||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(h.q||h.n+' Panama'),done:false,files:[],byName:nm(),at:Date.now()});toast('Salvo em Hospedagens')}catch(err){fail(err);render()}
}

/* ---------- seed ---------- */
async function seed(){
 const b=writeBatch(db),at=Date.now();
 SEED.forEach((s,n)=>b.set(doc(db,'items','cd'+String(n).padStart(2,'0')),{...s,order:n,at,byName:'Carpe Diem',notes:'Do checklist da Carpe Diem.',files:[]}));
 try{await b.commit();toast('Checklist carregada')}catch(err){fail(err)}
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-sug],[data-tg],[data-ed],[data-f],[data-new],[data-newday],[data-day],[data-rm],[data-open],#seed');if(!t)return;
 if(t.id==='seed'){t.disabled=true;seed()}
 else if(t.dataset.sug){t.disabled=true;saveSug(t.dataset.sug)}
 else if(t.dataset.tg)toggle(t.dataset.tg);
 else if(t.dataset.ed)openEd(items.find(i=>i.id===t.dataset.ed));
 else if(t.dataset.f){filter=t.dataset.f;render()}
 else if(t.dataset.new)openEd(null,{cat:t.dataset.new});
 else if(t.dataset.newday)openEd(null,{cat:'passeio',date:iso(+t.dataset.newday)});
 else if(t.dataset.day){if(!me)return;location.hash='roteiro';view='roteiro';render();setTimeout(()=>$('d'+t.dataset.day)?.scrollIntoView({behavior:'smooth',block:'start'}),30)}
 else if(t.dataset.rm!==undefined){editFiles.splice(+t.dataset.rm,1);renderFiles()}
 else if(t.dataset.open)openFile(t.dataset.open);
});
$('addBtn').addEventListener('click',()=>openEd(null,{cat:view==='arquivos'?'doc':'nota'}));
$('fcancel').addEventListener('click',closeEd);
$('fdel').addEventListener('click',del);
$('form').addEventListener('submit',save);
$('f-file').addEventListener('change',upload);
$('ov').addEventListener('click',e=>{if(e.target.id==='ov')closeEd()});
$('pvx').addEventListener('click',()=>{$('pv').classList.remove('on');URL.revokeObjectURL($('pvimg').src)});
$('pv').addEventListener('click',e=>{if(e.target.id==='pv')$('pvx').click()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('pv').classList.contains('on'))$('pvx').click();else if($('ov').classList.contains('on'))closeEd()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS.includes(h)){view=h;render()}});
const net=()=>{$('net').textContent=navigator.onLine?'':'Sem internet: mudanças ficam salvas e sincronizam depois'};
addEventListener('online',net);addEventListener('offline',net);net();

/* install */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;$('install').hidden=false});
$('install').addEventListener('click',async()=>{if(!installEvt)return;installEvt.prompt();await installEvt.userChoice;installEvt=null;$('install').hidden=true});
addEventListener('appinstalled',()=>{$('install').hidden=true;toast('App instalado! Procure o ícone Panamá 2027.')});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ---------- firebase ---------- */
header();render();
const app=initializeApp(firebaseConfig);
const auth=getAuth(app);auth.languageCode='pt';
db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
getRedirectResult(auth).catch(()=>{});
$('login').addEventListener('click',async()=>{
 try{await signInWithPopup(auth,provider)}
 catch(err){if(/popup-blocked|operation-not-supported|cancelled-popup/.test(err?.code||''))signInWithRedirect(auth,provider);else if(!/popup-closed/.test(err?.code||''))toast('Não deu para entrar: '+authMsg(err),6000)}
});
const AUTHMSG={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'Senha incorreta.','auth/user-not-found':'Não existe conta com esse e-mail. Toque em Criar conta.','auth/email-already-in-use':'Esse e-mail já tem conta. Toque em Entrar (ou em Esqueci a senha).','auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.','auth/invalid-email':'E-mail inválido.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.','auth/network-request-failed':'Sem internet.'};
const authMsg=err=>AUTHMSG[err?.code]||err?.code||String(err);
const creds=()=>({e:$('l-email').value.trim(),p:$('l-pass').value});
$('emailForm').addEventListener('submit',async e=>{e.preventDefault();const {e:em,p}=creds();try{await signInWithEmailAndPassword(auth,em,p)}catch(err){toast(authMsg(err),6000)}});
$('l-new').addEventListener('click',async()=>{const {e:em,p}=creds();if(!em||p.length<6){toast('Digite o e-mail e uma senha de pelo menos 6 caracteres.');return}
 try{const c=await createUserWithEmailAndPassword(auth,em,p);await sendEmailVerification(c.user);toast('Conta criada! Confira seu e-mail.',6000)}catch(err){toast(authMsg(err),6000)}});
$('l-reset').addEventListener('click',async()=>{const em=$('l-email').value.trim();if(!em){toast('Digite seu e-mail primeiro.');$('l-email').focus();return}
 try{await sendPasswordResetEmail(auth,em);toast('Enviamos um link para criar uma nova senha em '+em,7000)}catch(err){toast(authMsg(err),6000)}});
$('v-ok').addEventListener('click',async()=>{try{await auth.currentUser.reload();if(auth.currentUser.emailVerified){await auth.currentUser.getIdToken(true);startSession(auth.currentUser)}else toast('Ainda não aparece como confirmado. Toque no link do e-mail e tente de novo.',6000)}catch(err){toast(authMsg(err))}});
$('v-again').addEventListener('click',async()=>{try{await sendEmailVerification(auth.currentUser);toast('E-mail reenviado. Olhe também o lixo eletrônico.',6000)}catch(err){toast(authMsg(err),6000)}});
for(const b of['logout','v-out','gateOut'])$(b).addEventListener('click',()=>signOut(auth));

function gate(msg,{login=false,verify=false,out=false}={}){
 $('gate').hidden=false;$('gmsg').textContent=msg;$('loginBox').hidden=!login;$('verifyBox').hidden=!verify;$('gateOut').hidden=!out;
 $('nav').hidden=true;$('foot').hidden=true;$('view').innerHTML='';
}
function startSession(user){
 unsub?.();unsub=null;items=[];loaded=false;fresh=false;me=user;
 $('gate').hidden=true;$('nav').hidden=false;$('foot').hidden=false;
 $('who').textContent='Conectado como '+(user.displayName||user.email);
 render();
 unsub=onSnapshot(collection(db,'items'),{includeMetadataChanges:true},s=>{
  items=s.docs.map(d=>({...d.data(),id:d.id}));loaded=true;fresh=!s.metadata.fromCache;render();
 },err=>{
  loaded=true;
  if(err?.code==='permission-denied'){me=null;progress();gate(`A conta ${user.email} ainda não tem acesso à viagem. Peça para o Dê incluir esse e-mail, ou saia e entre com outra conta.`,{out:true})}
  else toast('Erro ao carregar os dados: '+(err?.code||err),8000);
 });
}
onAuthStateChanged(auth,user=>{
 unsub?.();unsub=null;items=[];loaded=false;me=null;
 if(!user){progress();gate('Entre para ver e editar a viagem. Só quem está na lista da viagem tem acesso.',{login:true});return}
 const pw=user.providerData.some(p=>p.providerId==='password');
 if(pw&&!user.emailVerified){progress();gate(`Falta confirmar o e-mail: enviamos um link para ${user.email}. Abra o e-mail (veja também o lixo eletrônico), toque no link e depois volte aqui e toque em Já confirmei.`,{verify:true});return}
 startSession(user);
});
