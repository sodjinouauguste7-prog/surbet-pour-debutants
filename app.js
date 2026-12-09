const SB="https://jvfycieymgxowrvkssin.supabase.co",KEY="sb_publishable_lnn6Uxfg5iEDWqAVZvGt7w_rd59k34v";
const WA="https://wa.me/qr/YH3V2R4SFPBMP1",WAN="2290157289904",EURO=655.957,SK="surbet_session";
let S=null,P=null,PR=[],PROMO=0,pend=null,last=null,msg="",RS=[];const F={o:"",s:"",q:"",u:""};
try{S=JSON.parse(localStorage.getItem(SK))}catch(e){}
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=t=>new Date(t).toLocaleDateString("fr-FR");
const fc=f=>Number(f).toLocaleString("fr-FR").replace(/\u202f/g," ")+" FCFA";
const eur=f=>(f/EURO).toFixed(2).replace(".",",")+" €";
let PCT=20,PKNOWN=false;const pp=x=>Math.round(x*(100-PCT)/100),pad=n=>String(n).padStart(3,"0");
const wa=t=>`<a class="btn" href="${WA}" target="_blank" rel="noopener">${t}</a>`;
const saveS=s=>{S=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}};
const setSess=j=>saveS({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()/1000+(j.expires_in||3600),uid:j.user&&j.user.id});
async function api(p,o={}){
 if(S&&S.refresh_token&&S.expires_at<Date.now()/1000+60&&!o.noref){try{setSess(await api("/auth/v1/token?grant_type=refresh_token",{m:"POST",b:{refresh_token:S.refresh_token},noref:1,noauth:1}))}catch(e){saveS(null);P=null}}
 const h={apikey:KEY,"Content-Type":"application/json",...(o.h||{})};if(S&&!o.noauth)h.Authorization="Bearer "+S.access_token;
 const r=await fetch(SB+p,{method:o.m||"GET",headers:h,body:o.raw||(o.b?JSON.stringify(o.b):undefined)});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.hint))||"Erreur "+r.status);return j}
async function promoInfo(){
 try{const j=await api("/rest/v1/rpc/promo_info",{m:"POST",b:{},noauth:1});return{n:j.remaining||0,pct:j.pct||0,known:true}}
 catch(e){try{return{n:(await api("/rest/v1/rpc/promo_remaining",{m:"POST",b:{},noauth:1}))||0,pct:20,known:false}}catch(e2){return{n:0,pct:20,known:false}}}}
async function loadBase(){
 const [a,b,c]=await Promise.all([api("/rest/v1/products?select=*&order=sort",{noauth:1}).catch(()=>[]),promoInfo(),S?api("/rest/v1/profiles?id=eq."+S.uid+"&select=*").then(x=>x[0]||null).catch(()=>null):null]);
 PR=a.filter(x=>x.kind!=="pack"&&x.active!==false);PROMO=b.n;PCT=b.pct;PKNOWN=b.known;P=c}
async function recov(){const q=new URLSearchParams(location.hash.slice(1));if(q.get("type")!=="recovery")return;
 S={access_token:q.get("access_token"),refresh_token:q.get("refresh_token"),expires_at:Date.now()/1000+3600};
 try{S.uid=(await api("/auth/v1/user")).id;saveS(S)}catch(e){saveS(null)}history.replaceState(null,"","#nouveau")}
const active=()=>P&&P.sub_end&&new Date(P.sub_end)>new Date();
async function act(fn){try{await fn();msg="Enregistré."}catch(x){msg=x.message}render()}

/* offres */
const durLabel=p=>p.days===365?"1 an":p.days+" jours";
const benefits=p=>p.kind==="guide"?["Accès à vie après validation du paiement","Guide PDF pédagogique","À retrouver dans « Mes accès »"]:["Calculateur Surebet indépendant","Sites de recherche de surebet","Accès pendant "+durLabel(p)];
function card(p){const L=PROMO>0,f=L?pp(p.price_fcfa):p.price_fcfa;
 return`<div class="card offer ${p.recommended?"rec":""}">${p.recommended?'<span class="tag">Offre recommandée</span>':""}<div class="eyebrow">${p.kind==="guide"?"ACHAT UNIQUE":"ABONNEMENT"}</div><h3>${esc(p.name)}</h3><div class="dur">${p.kind==="guide"?"Accès à vie":durLabel(p)}</div><p class="mut">${esc(p.content)}</p><ul class="ben">${benefits(p).map(b=>`<li>${b}</li>`).join("")}</ul><div class="pbox">${L?`<span class="disc">−${PCT} % lancement</span><div><span class="old">${fc(p.price_fcfa)}</span> <span class="oldeur">${eur(p.price_fcfa)}</span></div>`:""}<div class="pr">${fc(f)}</div><div class="eur">${eur(f)}</div></div>${L?`<p class="places">${PROMO} place(s) restante(s)</p>`:""}<button class="btn" onclick="buy('${esc(p.id)}')">${p.kind==="guide"?"Acheter le guide":"S’abonner"}</button></div>`}
const cards=f=>PR.filter(p=>f(p)).map(card).join("");
const banner=()=>PROMO>0?`<p class="promo-ribbon"><b>Offre de lancement −${PCT} %</b> pour les premiers clients dont le paiement est confirmé, une seule fois par client. Offre limitée dans le temps : places restantes <b>${PROMO}</b>.</p>`:"";
const track=(html,id,loop)=>`<div class="offers-track" data-offer-track="${id}" data-loop="${loop?1:0}">${html}</div>`;
const offres=()=>`<h2>CHOISISSEZ VOTRE FORMULE</h2>${banner()}<h3>Guide numérique</h3>${cards(p=>p.kind==="guide")}<h3>Abonnement à l’espace membre</h3>${track(cards(p=>p.kind==="abonnement"),"sub",1)}<p class="mut">Faites glisser les offres du doigt pour les découvrir. Paiement par MTN Mobile Money, vérifié manuellement. Prix en FCFA ; équivalents en euros indicatifs (1 € = 655,957 FCFA).</p>`;
/* défilement horizontal continu (de droite à gauche), pause pendant le toucher, reprise automatique */
const OFF={raf:0,last:0,paused:false,tm:0,trk:[],io:null,reduce:false};
function offResume(){OFF.trk.forEach(o=>{o.pos=o.t.scrollLeft;o.set=-1});OFF.paused=false}
function offPause(){clearTimeout(OFF.tm);OFF.paused=true}
function offLater(ms){clearTimeout(OFF.tm);OFF.tm=setTimeout(offResume,ms)}
function stopOffers(){cancelAnimationFrame(OFF.raf);OFF.raf=0;clearTimeout(OFF.tm);if(OFF.io){OFF.io.disconnect();OFF.io=null}OFF.trk=[]}
function startOffers(){stopOffers();OFF.paused=false;OFF.last=0;OFF.reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 document.querySelectorAll('[data-offer-track][data-loop="1"]').forEach(t=>{const kids=[...t.children];if(kids.length<2)return;
  const gap=parseFloat(getComputedStyle(t).columnGap)||14,span=kids[kids.length-1].offsetLeft+kids[kids.length-1].offsetWidth-kids[0].offsetLeft+gap;
  if(span<=t.clientWidth+8)return;
  kids.forEach(k=>{const c=k.cloneNode(true);c.setAttribute("aria-hidden","true");c.querySelectorAll("button").forEach(b=>b.tabIndex=-1);t.appendChild(c)});
  const o={t,span,pos:t.scrollLeft,set:-1,vis:true};OFF.trk.push(o);
  t.addEventListener("pointerdown",offPause,{passive:true});t.addEventListener("touchstart",offPause,{passive:true});
  t.addEventListener("pointerup",()=>offLater(1600),{passive:true});t.addEventListener("pointercancel",()=>offLater(1600),{passive:true});
  t.addEventListener("touchend",()=>offLater(1800),{passive:true});t.addEventListener("touchcancel",()=>offLater(1800),{passive:true});
  t.addEventListener("wheel",()=>{offPause();offLater(1800)},{passive:true});
  t.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")offPause()});t.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")offLater(600)});
  t.addEventListener("focusin",offPause);t.addEventListener("focusout",()=>offLater(1500))});
 if(!OFF.trk.length||OFF.reduce)return;
 if("IntersectionObserver" in window){OFF.io=new IntersectionObserver(es=>es.forEach(e=>{const o=OFF.trk.find(x=>x.t===e.target);if(o)o.vis=e.isIntersecting}));OFF.trk.forEach(o=>OFF.io.observe(o.t))}
 const tick=ts=>{const dt=Math.min(48,ts-(OFF.last||ts));OFF.last=ts;
  if(!OFF.paused&&!document.hidden)OFF.trk.forEach(o=>{if(!o.vis)return;if(o.set>=0&&Math.abs(o.t.scrollLeft-o.set)>3)o.pos=o.t.scrollLeft;o.pos+=dt*0.036;if(o.pos>=o.span)o.pos-=o.span;o.t.scrollLeft=o.pos;o.set=o.t.scrollLeft});
  OFF.raf=requestAnimationFrame(tick)};
 OFF.raf=requestAnimationFrame(tick)}
function waMsg(p,r){const dur=p.days===365?"1 an":p.days+" jours";
 const w=p.kind==="pack"?`au ${p.name} de SURBET POUR DÉBUTANTS, comprenant le guide à vie et ${dur} d'accès membre`:p.kind==="guide"?"à l'achat du guide SURBET POUR DÉBUTANTS":`à l'abonnement SURBET POUR DÉBUTANTS de ${dur}`,ask="Pouvez-vous m'indiquer les modalités de paiement ?";
 return r.discount_pct>0?`Bonjour Monsieur, j'aimerais souscrire ${w}.\n\nPrix normal : ${fc(r.normal_price)}.\nRéduction de lancement : ${r.discount_pct} %.\nPrix promotionnel : ${fc(r.final_price)} (${eur(r.final_price)}).\n\n${ask}`:`Bonjour Monsieur, j'aimerais souscrire ${w}, au prix de ${fc(r.final_price)} (${eur(r.final_price)}). ${ask}`}
async function buy(id){const p=PR.find(x=>x.id===id);if(!p)return;
 if(!S||!P){pend=id;location.hash="#connexion";render();return}
 try{const rid=await api("/rest/v1/rpc/create_purchase_request",{m:"POST",b:{p_product:id}});   // 1) enregistrement
  const r=(await api("/rest/v1/purchase_requests?id=eq."+rid+"&select=*"))[0];
  const m=waMsg(p,r),url="https://wa.me/"+WAN+"?text="+encodeURIComponent(m);                      // 2) message = prix enregistré
  last={id:r.id,msg:m,url};try{window.open(url,"_blank","noopener")}catch(e){}
  location.hash="#demande";render()}
 catch(x){document.getElementById("app").insertAdjacentHTML("afterbegin",'<p class="warn">'+esc(x.message)+'</p>')}}
function copyMsg(){const e=document.getElementById("cp");try{navigator.clipboard.writeText(last.msg).then(()=>e.textContent="Message copié.",()=>e.textContent="Copie impossible : sélectionnez le texte.")}catch(x){e.textContent="Copie impossible : sélectionnez le texte."}}

/* auth */
async function auth(reg){const g=x=>document.getElementById(x),e=g("em").value.trim().toLowerCase(),pw=g("pw").value,er=g("aerr");er.textContent="";
 if(!/^\S+@\S+\.\S+$/.test(e)){er.textContent="Adresse e-mail invalide.";return}
 if(reg&&pw.length<8){er.textContent="Mot de passe : 8 caractères minimum.";return}
 try{const j=reg?await api("/auth/v1/signup",{m:"POST",noauth:1,b:{email:e,password:pw,data:{full_name:(g("nm")||{value:""}).value.trim()}}}):await api("/auth/v1/token?grant_type=password",{m:"POST",noauth:1,b:{email:e,password:pw}});
  if(!j.access_token){er.textContent="Compte créé : confirmez votre adresse e-mail grâce au message reçu, puis connectez-vous.";return}
  setSess(j);await loadBase();if(pend){const id=pend;pend=null;buy(id)}else location.hash="#dashboard"}catch(x){er.textContent=x.message}}
async function forgot(){const e=document.getElementById("em").value.trim(),er=document.getElementById("aerr");
 try{await api("/auth/v1/recover",{m:"POST",noauth:1,b:{email:e}});er.textContent="Si ce compte existe, un e-mail de réinitialisation a été envoyé."}catch(x){er.textContent=x.message}}
async function setPw(){const pw=document.getElementById("pw").value,er=document.getElementById("aerr");if(pw.length<8){er.textContent="8 caractères minimum.";return}
 try{await api("/auth/v1/user",{m:"PUT",b:{password:pw}});location.hash="#dashboard"}catch(x){er.textContent=x.message}}
async function logout(){try{await api("/auth/v1/logout",{m:"POST"})}catch(e){}saveS(null);P=null;location.hash="#accueil";render()}
const need=()=>`<h2>Connexion requise</h2><a class="btn" href="#connexion">Me connecter</a>`;
const authForm=reg=>`<h2>${reg?"Créer un compte":"Connexion"}</h2>${pend?'<p class="warn">Connectez-vous ou créez un compte pour enregistrer votre demande d’achat.</p>':""}<div class="card">${reg?'<label>Nom (facultatif)</label><input id="nm" autocomplete="name">':""}<label>Adresse e-mail</label><input id="em" type="email" autocomplete="email"><label>Mot de passe</label><input id="pw" type="password" autocomplete="${reg?"new-password":"current-password"}"><div class="err" id="aerr"></div><button class="btn" onclick="auth(${reg})">${reg?"Créer mon compte":"Me connecter"}</button><a class="btn alt" href="#${reg?"connexion":"inscription"}">${reg?"J’ai déjà un compte":"Créer un compte"}</a>${reg?"":'<button class="btn alt" onclick="forgot()">Mot de passe oublié</button>'}</div>`;

/* guide PDF */
async function getPdf(){const d=document.getElementById("pd");try{const j=await api("/storage/v1/object/sign/guide/guide.pdf",{m:"POST",b:{expiresIn:300}});d.innerHTML=`<a class="btn" href="${SB}/storage/v1${j.signedURL}" target="_blank" rel="noopener">Ouvrir le guide</a>`}catch(x){d.innerHTML='<p class="err">'+esc(x.message)+'</p>'}}

/* calculateur */
function calc(cap,odds){
 const S=odds.reduce((a,o)=>a+1/o,0);
 const raw=odds.map(o=>cap/o/S);
 const st=raw.map(Math.floor);
 let left=cap-st.reduce((a,b)=>a+b,0);
 raw.map((r,i)=>[r-st[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0){st[i]++;left--}});
 const ret=st.map((s,i)=>s*odds[i]);
 const min=Math.min(...ret),profit=min-cap;
 return{st,ret,min,profit,yld:profit/cap*100,ok:profit>0};
}
const n0=x=>Math.round(x).toLocaleString("fr-FR").replace(/\u202f/g," ");
function runCalc(){
 const g=id=>document.getElementById(id).value.trim().replace(",",".");
 const out=document.getElementById("res"),er=document.getElementById("cerr");
 out.innerHTML="";er.textContent="";
 const num=v=>v!==""&&/^\d+(\.\d+)?$/.test(v)?parseFloat(v):NaN;
 const cap=num(g("cap"));
 if(!(cap>0)||!Number.isInteger(cap)){er.textContent="Saisissez un capital entier strictement positif (en FCFA).";return}
 const k=+document.getElementById("nb").value,odds=[];
 for(let i=1;i<=k;i++){const o=num(g("o"+i));if(!(o>1)){er.textContent="La cote "+i+" doit être un nombre supérieur à 1.";return}odds.push(o)}
 const r=calc(cap,odds);
 out.innerHTML=`<div class="card"><p><span class="badge ${r.ok?"b-ok":"b-no"}">${r.ok?"Surebet théorique détecté":"Aucun surebet théorique positif détecté"}</span></p>`+
 odds.map((o,i)=>`<div class="row"><span>Mise ${i+1} (cote ${o})</span><b>${n0(r.st[i])} FCFA</b></div><div class="row"><span class="mut">Retour brut issue ${i+1}</span><span>${n0(r.ret[i])} FCFA</span></div>`).join("")+
 `<div class="row"><span>Retour minimal estimé</span><b>${n0(r.min)} FCFA</b></div>
 <div class="row"><span>${r.profit>=0?"Bénéfice":"Perte"} théorique</span><b style="color:var(${r.profit>=0?"--ok":"--bad"})">${r.profit>=0?"+":"−"}${n0(Math.abs(r.profit))} FCFA</b></div>
 <div class="row"><span>Rendement théorique</span><b>${r.yld.toFixed(2).replace(".",",")} %</b></div>
 <p class="warn">Ce calcul est théorique et repose uniquement sur les cotes saisies. Il ne vérifie pas la disponibilité réelle des cotes, la compatibilité des marchés, les limites de mise ou l’acceptation des paris. Vérifiez toutes les conditions avant toute décision. Aucun bénéfice n’est garanti.</p></div>`;
}
function toggle3(){document.getElementById("w3").style.display=document.getElementById("nb").value==="3"?"block":"none"}



/* admin */
async function upPdf(){const f=document.getElementById("pdff").files[0];if(!f||f.type!=="application/pdf"){msg="Choisissez un fichier PDF.";return render()}
 act(()=>api("/storage/v1/object/guide/guide.pdf",{m:"POST",raw:f,h:{"Content-Type":"application/pdf","x-upsert":"true"}}))}
function setAccess(id){const g=document.getElementById("ag_"+id).checked,d=document.getElementById("ad_"+id).value;
 act(async()=>{try{await api("/rest/v1/rpc/admin_set_access",{m:"POST",b:{p_user:id,p_guide:g,p_sub_end:d?new Date(d+"T23:59:59Z").toISOString():null}})}catch(e){throw new Error(/admin_set_access|Could not find/i.test(e.message)?"Fonction non installée : exécutez migration_v4.sql dans Supabase.":e.message)}})}
const reqAct=(id,a)=>act(()=>api("/rest/v1/rpc/admin_set_request",{m:"POST",b:{p_id:id,p_action:a}}));
const revoke=u=>act(()=>api("/rest/v1/rpc/admin_revoke",{m:"POST",b:{p_user:u}}));
function saveProd(id){const v=x=>document.getElementById(x+"_"+id);
 act(()=>api("/rest/v1/products?id=eq."+encodeURIComponent(id),{m:"PATCH",b:{name:v("n").value.trim(),content:v("c").value.trim(),price_fcfa:parseInt(v("p").value,10),days:parseInt(v("d").value,10)||0,grants_guide:v("g").checked,active:v("a").checked,recommended:v("r").checked}}))}
function addProd(){const g=x=>document.getElementById(x).value.trim(),k=g("nk"),id=g("ni").toLowerCase();
 if(!/^[a-z0-9_]{1,20}$/.test(id)){msg="Identifiant : lettres minuscules, chiffres, _ (20 max).";return render()}
 act(()=>api("/rest/v1/products",{m:"POST",b:{id,name:g("nn"),content:g("nc"),kind:k,grants_guide:k!=="abonnement",days:k==="guide"?0:parseInt(g("nd"),10)||0,price_fcfa:parseInt(g("np"),10),sort:PR.length+10}}))}
function savePromo(){act(()=>api("/rest/v1/promo_settings?id=eq.1",{m:"PATCH",b:{enabled:document.getElementById("pon").checked,max_places:parseInt(document.getElementById("pmax").value,10),...(document.getElementById("pdisc")?{discount_pct:parseInt(document.getElementById("pdisc").value,10)}:{})}}))}
function addRes(){const g=x=>document.getElementById(x).value.trim();
 act(()=>api("/rest/v1/resources",{m:"POST",b:{name:g("rn"),description:g("rd"),url:g("rl"),sort:Math.max(0,...RS.map(r=>r.sort))+1}}))}
function resAct(id,a){const i=RS.findIndex(r=>r.id===id),r=RS[i],u="/rest/v1/resources?id=eq."+id;
 if(a==="del")return act(()=>api(u,{m:"DELETE"}));
 if(a==="tog")return act(()=>api(u,{m:"PATCH",b:{active:!r.active}}));
 if(a==="rec")return act(async()=>{await api("/rest/v1/resources?id=gt.0",{m:"PATCH",b:{recommended:false}});await api(u,{m:"PATCH",b:{recommended:true}})});
 const j=a==="up"?i-1:i+1;if(j<0||j>=RS.length)return;const o=RS[j];
 act(async()=>{await api(u,{m:"PATCH",b:{sort:j+1}});await api("/rest/v1/resources?id=eq."+o.id,{m:"PATCH",b:{sort:i+1}})})}

const BACK=`<a class="back" href="#espace">← Retour à l’espace membre</a>`;
const CALC_HTML=`<h2>Calculateur Surebet</h2><div class="card"><label>Capital total (FCFA)</label><input id="cap" inputmode="numeric" placeholder="100000">
 <label>Nombre de cotes</label><select id="nb" onchange="toggle3()"><option value="2">2</option><option value="3">3</option></select>
 <label>Cote 1</label><input id="o1" inputmode="decimal"><label>Cote 2</label><input id="o2" inputmode="decimal">
 <div id="w3" style="display:none"><label>Cote 3</label><input id="o3" inputmode="decimal"></div>
 <div class="err" id="cerr"></div><button class="btn" onclick="runCalc()">Calculer</button></div><div id="res"></div>`;
const gate=()=>{if(!P)return need();if(!active()&&!P.is_admin)return`<h2>Espace membre</h2><p class="warn">Accès bloqué : aucun abonnement actif.</p><a class="btn" href="#presmembre">S’abonner / Renouveler</a>`;return null};
const SV='<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICO_CALC=SV+'<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="3.5" rx=".8"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/></svg>';
const ICO_WEB=SV+'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.8 3 2.8 16 0 19M12 2.5c-2.8 3-2.8 16 0 19"/></svg>';
const hubHtml=()=>`<div class="eyebrow">SURBET POUR DÉBUTANTS</div><h2>ESPACE MEMBRE</h2><p>Bienvenue ! Retrouvez ici les outils réservés à votre abonnement. Choisissez un service ci-dessous.</p>${P&&P.sub_end?`<p class="valid">Abonnement valable jusqu’au <b>${fmt(P.sub_end)}</b>.</p>`:""}<div class="card hub"><div class="ico">${ICO_CALC}</div><h3>Calculateur Surebet</h3><p>Calculez la répartition de vos mises et estimez votre rendement.</p><a class="btn" href="#calculateur">Ouvrir le calculateur</a></div><div class="card hub hub2"><div class="ico">${ICO_WEB}</div><h3>Sites de recherche de surebet</h3><p>Découvrez les plateformes permettant de repérer des opportunités de surebet.</p><a class="btn vbtn" href="#sites">Découvrir les sites</a></div><p class="mut" style="text-align:center"><a class="lnk" href="#abonnements">Prolonger mon abonnement</a> · <a class="lnk" href="#dashboard">Mes accès</a></p>`;
/* pages */
const PG={
accueil:()=>`<section class="hero"><div class="eyebrow">COMPRENDRE · CALCULER · VÉRIFIER</div><h1>SURBET POUR DÉBUTANTS</h1><p>Découvre les bases du surebet, apprends à répartir tes mises et utilise des outils pratiques pour examiner les opportunités.</p><a class="btn" href="#guide">Découvrir le guide</a><a class="btn alt" href="#presmembre">Explorer l’espace membre</a></section><div class="card"><h3>Une approche pédagogique et pratique</h3><p>Un guide pour apprendre, puis un espace membre avec calculateur indépendant et ressources spécialisées. Avance avec méthode et vérifie toujours les conditions des bookmakers.</p></div><p class="warn"><b>Important :</b> le surebet ne garantit pas un bénéfice réel. Les conditions des bookmakers, les variations de cotes et les erreurs d’exécution peuvent entraîner des pertes.</p>${offres()}`,
abonnements:()=>`<h2>Abonnements à l’espace membre</h2>${banner()}${track(cards(p=>p.kind==="abonnement"),"sub2",1)}<p class="mut">Faites glisser les offres pour les découvrir. Paiement par MTN Mobile Money, vérifié manuellement. Une demande enregistrée n’active aucun accès : l’activation est faite par l’administrateur après vérification du paiement.</p>`,
guide:()=>`<section class="hero"><div class="eyebrow">GUIDE NUMÉRIQUE · ACHAT UNIQUE</div><h1>Apprenez les bases du surebet</h1><p>Un guide pédagogique pour comprendre le surebet, calculer ses mises et rester prudent. Accès à vie après validation du paiement.</p></section>
<div class="card"><h3>Ce que vous y trouverez</h3><ul><li>Ce qu’est réellement le surebet.</li><li>Comment fonctionnent les cotes.</li><li>Comment reconnaître une opportunité théorique.</li><li>Comment répartir les mises et calculer le retour potentiel.</li><li>Pourquoi certaines opportunités peuvent être trompeuses.</li><li>Quelles erreurs éviter et quels risques prendre en considération.</li></ul></div>
<div class="card"><h3>Objectifs</h3><p>Comprendre, calculer, vérifier et rester prudent : vous n’avez pas besoin d’être expert en mathématiques pour suivre les explications.</p></div>
<div class="card"><h3>Avantages</h3><ul><li>Achat unique, accès à vie.</li><li>Guide PDF à lire ou à télécharger depuis « Mes accès ».</li><li>Pensé pour être lu sur téléphone.</li><li>Un exemple chiffré en FCFA et un plan d’apprentissage sur sept jours.</li></ul></div>
<p class="warn"><b>Important :</b> le surebet ne garantit pas un bénéfice réel. Ce guide est un support éducatif, sans promesse de gains.</p>${banner()}${cards(p=>p.kind==="guide")}<p class="mut">Commande via WhatsApp, paiement par MTN Mobile Money, accès activé après vérification du paiement.</p>`,
async presmembre(){if(P&&active())return hubHtml();return`<h2>VOTRE ESPACE MEMBRE</h2><section class="hero"><div class="eyebrow">OUTILS & RESSOURCES</div><h1>Allez plus loin dans votre pratique.</h1><p>Un espace réservé aux abonnés pour accéder à un calculateur indépendant et à une sélection de ressources de recherche d’opportunités.</p></section><div class="card"><h3>🧮 Un calculateur indépendant</h3><p>Vérifiez la répartition des mises et les retours théoriques à partir des cotes que vous saisissez.</p><h3>🔎 Des ressources spécialisées</h3><p>Retrouvez une sélection de sites et applications destinés à rechercher des opportunités potentielles.</p><h3>👤 Un accès personnel</h3><p>Votre abonnement, son statut et sa date d’expiration sont consultables depuis votre compte.</p></div>${S&&P?`<div class="card"><p><span class="badge b-no">${P.sub_end?"Abonnement expiré":"Aucun abonnement actif"}</span></p><p>${P.sub_end?`Votre abonnement a expiré le ${fmt(P.sub_end)}. Choisissez une formule pour le renouveler.`:`Votre compte est connecté, mais l’accès membre n’est pas encore activé. Choisissez une formule ci-dessous : votre demande sera enregistrée, puis vous serez redirigé vers WhatsApp.`}</p><a class="btn alt" href="#dashboard">Voir mes accès</a></div>`:`<div class="card"><h3>Déjà membre ?</h3><p class="mut">Connectez-vous pour retrouver votre statut et vos accès.</p><a class="btn" href="#connexion">Se connecter</a><a class="btn alt" href="#inscription">Créer un compte</a></div>`}${banner()}<h3>Choisissez votre abonnement</h3>${track(cards(p=>p.kind==="abonnement"),"member-sub",1)}<p class="mut">Après votre demande, vous serez redirigé vers WhatsApp. Le paiement se fait par MTN Mobile Money ; l’accès est activé manuellement par l’administrateur après vérification du paiement.</p>`},
connexion:()=>authForm(false),packs:()=>PG.abonnements(),inscription:()=>authForm(true),
nouveau:()=>S?`<h2>Nouveau mot de passe</h2><div class="card"><label>Nouveau mot de passe</label><input id="pw" type="password" autocomplete="new-password"><div class="err" id="aerr"></div><button class="btn" onclick="setPw()">Enregistrer</button></div>`:need(),
contact:()=>`<h2>Contact et assistance</h2><div class="card"><p>Pour un achat, un abonnement, un renouvellement ou une question, contactez-nous sur WhatsApp. L’administrateur vérifie personnellement le paiement avant d’activer votre accès.</p></div>${wa("Écrire sur WhatsApp")}`,
demande:()=>!last?`<h2>Aucune demande récente</h2><a class="btn" href="#accueil">Voir les offres</a>`:`<h2>Demande n° ${pad(last.id)} enregistrée</h2><div class="card"><p>Statut : En attente de paiement. Aucun accès n’est activé tant que le paiement n’a pas été vérifié par l’administrateur.</p><p class="mut" style="white-space:pre-wrap;user-select:all">${esc(last.msg)}</p><a class="btn" href="${esc(last.url)}" target="_blank" rel="noopener">Ouvrir WhatsApp</a><button class="btn alt" onclick="copyMsg()">Copier le message</button><div class="err" id="cp"></div></div>`,
async dashboard(){if(!P)return need();
 const rq=await api("/rest/v1/purchase_requests?select=*&order=id.desc&limit=20"),ac=active(),ex=!!P.sub_end&&!ac,g=!!P.guide_access;
 return`<h2>Mes accès</h2><p class="mut">Connecté : ${esc(P.email)}</p>
<div class="card acc-g"><h3>MON GUIDE NUMÉRIQUE</h3><p><span class="badge ${g?"b-ok":"b-no"}">${g?"Accès activé":"Non acheté"}</span></p>${g?`<p><b>Votre guide est disponible.</b><br><span class="mut">Accès à vie, même si votre abonnement expire.</span></p><a class="btn" href="#pdf">Lire / télécharger mon guide</a>`:`<p><b>Vous ne possédez pas encore le guide.</b></p><a class="btn" href="#guide">Découvrir et acheter le guide</a>`}</div>
<div class="card acc-m"><h3>MON ESPACE MEMBRE</h3><p><span class="badge ${ac?"b-ok":"b-no"}">${ac?"Abonnement actif":ex?"Abonnement expiré":"Aucun abonnement"}</span></p>${ac?`<p><b>Votre abonnement est actif.</b><br>Expire le <b>${fmt(P.sub_end)}</b></p><a class="btn" href="#espace">Entrer dans mon espace membre</a>`:ex?`<p><b>Votre abonnement a expiré.</b><br>Expiré le <b>${fmt(P.sub_end)}</b></p><a class="btn" href="#presmembre">Renouveler mon abonnement</a>`:`<p><b>Vous n’avez pas d’abonnement actif.</b></p><a class="btn" href="#presmembre">Découvrir les abonnements</a>`}</div>
<div class="card"><h3>Comment accéder à mes achats ?</h3><ol><li>Choisissez une offre dans la rubrique <a href="#guide" style="color:var(--gold)">Guide</a> ou <a href="#presmembre" style="color:var(--gold)">Espace membre</a>.</li><li>Cliquez sur le bouton d’achat : votre demande est enregistrée.</li><li>Contactez l’administrateur sur WhatsApp et payez par MTN Mobile Money.</li><li>Attendez la confirmation du paiement et l’activation de vos droits.</li><li>Revenez dans « Mes accès » : vos boutons d’accès apparaissent.</li></ol><p class="warn">Une demande d’achat enregistrée ne signifie pas que le paiement est confirmé. Vos accès ne sont activés qu’après vérification du paiement par l’administrateur.</p></div>
<div class="card"><h3>Mes demandes d’achat</h3>${rq.map(r=>`<div class="row"><span>N° ${pad(r.id)} · ${esc(r.product_name)}<br><span class="mut">${esc(r.status)}</span></span><b>${fc(r.final_price)}</b></div>`).join("")||"<p class='mut'>Aucune demande.</p>"}</div>
${P.is_admin?`<a class="btn alt" href="#admin">Administration</a>`:""}<button class="btn alt" onclick="logout()">Me déconnecter</button>`},
async pdf(){if(!P)return need();if(!P.guide_access&&!P.is_admin)return`<h2>Guide</h2><p class="warn">Accès non autorisé : le guide n’est pas activé sur votre compte.</p><a class="btn" href="#guide">Acheter le guide</a>`;
 return`<h2>Guide SURBET POUR DÉBUTANTS</h2><div class="card"><button class="btn" onclick="getPdf()">Télécharger le PDF</button><div id="pd"></div></div>`},
async espace(){const g=gate();if(g)return g;return hubHtml()},
async calculateur(){const g=gate();if(g)return g;return BACK+CALC_HTML},
async sites(){const g=gate();if(g)return g;const rs=(await api("/rest/v1/resources?select=*&order=sort")).filter(r=>r.active);
 return`${BACK}<h2>Sites de recherche de surebet</h2><p class="warn">Services externes, sans garantie de gains ni de couverture de tous les bookmakers accessibles depuis le Bénin. Vérifiez la compatibilité avant tout abonnement.</p>${rs.map(r=>`<div class="card vio ${r.recommended?"rec":""}">${r.recommended?'<span class="tag">Recommandé pour commencer</span>':""}<div class="xb">SERVICE EXTERNE ↗</div><h3>${esc(r.name)}</h3><p class="desc">${esc(r.description)}</p><a class="btn vbtn" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Visiter le site ↗</a></div>`).join("")||"<p class='mut'>Aucune ressource.</p>"}`},
async admin(){if(!P||!P.is_admin)return`<h2>Administration</h2><p class="warn">Accès refusé.</p>`;
 const [rq,us,ap,st,bn,rs,lg]=await Promise.all([api("/rest/v1/purchase_requests?select=*,profiles(email,full_name)&order=id.desc&limit=200"),api("/rest/v1/profiles?select=*&order=created_at.desc&limit=30"+(F.u?"&email=ilike.*"+encodeURIComponent(F.u)+"*":"")),api("/rest/v1/products?select=*&order=sort"),api("/rest/v1/promo_settings?select=*&id=eq.1"),api("/rest/v1/promo_beneficiaries?select=created_at,profiles(email)"),api("/rest/v1/resources?select=*&order=sort"),api("/rest/v1/admin_log?select=*&order=id.desc&limit=20")]);
 RS=rs;const ps=st[0]||{enabled:false,max_places:10},m=msg;msg="";
 const ST=["En attente de paiement","Paiement confirmé","Accès activé","Demande annulée"],q=F.q.toLowerCase(),em=r=>(r.profiles&&r.profiles.email)||"";
 const L=rq.filter(r=>(!F.o||r.product_id===F.o)&&(!F.s||r.status===F.s)&&(!q||em(r).toLowerCase().includes(q)||((r.profiles&&r.profiles.full_name)||"").toLowerCase().includes(q)));
 const inp=(i,l,v)=>`<label>${l}</label><input id="${i}" value="${esc(v)}">`;
 return`<h2>Administration</h2>${m?`<p class="warn">${esc(m)}</p>`:""}
<div class="card"><h3>DEMANDES D’ACHAT</h3><select onchange="F.o=this.value;render()"><option value="">Toutes les offres</option>${ap.map(p=>`<option value="${esc(p.id)}" ${F.o===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select><select onchange="F.s=this.value;render()"><option value="">Tous les statuts</option>${ST.map(x=>`<option ${F.s===x?"selected":""}>${x}</option>`).join("")}</select><input placeholder="Rechercher un client" value="${esc(F.q)}" onchange="F.q=this.value;render()">
${L.map(r=>`<div class="row" style="display:block"><b>DEMANDE N° ${pad(r.id)}</b><br>Client : ${esc((r.profiles&&r.profiles.full_name)||"—")}<br>E-mail : ${esc(em(r))}<br>Offre : ${esc(r.product_name)}<br>Contenu : ${esc(r.content)}<br>Prix : ${r.discount_pct>0?`<s>${fc(r.normal_price)}</s> −${r.discount_pct} % → `:""}<b>${fc(r.final_price)}</b> <span class="mut">(${eur(r.final_price)})</span><br>Statut : <b>${esc(r.status)}</b><br>Date : ${new Date(r.created_at).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}<br><span class="mut">${(r.history||[]).map(h=>new Date(h.t).toLocaleString("fr-FR")+" · "+esc(h.s)).join("<br>")}</span><br>${r.status===ST[0]?`<button class="btn sm" onclick="reqAct(${r.id},'paid')">Paiement reçu</button>`:""}${r.status===ST[1]?`<button class="btn sm" onclick="reqAct(${r.id},'act')">Activer les droits</button>`:""}${r.status===ST[0]||r.status===ST[1]?`<button class="btn sm alt" onclick="reqAct(${r.id},'cancel')">Annuler</button>`:""}</div>`).join("")||"<p class='mut'>Aucune demande.</p>"}</div>
<div class="card"><h3>Clients</h3><input placeholder="Rechercher par e-mail" value="${esc(F.u)}" onchange="F.u=this.value;render()">${us.map(x=>`<div class="row" style="display:block"><b>${esc(x.email)}</b><br><span class="mut">Guide : ${x.guide_access?"oui":"non"} · Abonnement : ${x.sub_end?(new Date(x.sub_end)>new Date()?"jusqu’au ":"expiré le ")+fmt(x.sub_end):"aucun"}</span><br><label><input type="checkbox" id="ag_${x.id}" style="width:auto" ${x.guide_access?"checked":""}> Guide à vie</label><label>Fin d’abonnement</label><input type="date" id="ad_${x.id}" value="${x.sub_end?x.sub_end.slice(0,10):""}"><button class="btn sm" onclick="setAccess('${x.id}')">Enregistrer l’accès</button>${x.sub_end?`<button class="btn sm alt" onclick="revoke('${x.id}')">Révoquer l’abonnement</button>`:""}</div>`).join("")}</div>
<div class="card"><h3>Promotion de lancement</h3><p>Bénéficiaires : <b>${bn.length}</b> · Places restantes : <b>${ps.enabled?Math.max(0,ps.max_places-bn.length):0}</b></p><p class="mut">${bn.map(b=>esc(b.profiles&&b.profiles.email)).join(", ")||"Aucun"}</p><label><input type="checkbox" id="pon" style="width:auto" ${ps.enabled?"checked":""}> Promotion de lancement active</label><br>${ps.discount_pct!==undefined?inp("pdisc","Taux de réduction (%)",ps.discount_pct):`<p class="mut">Taux actuel : ${PCT} % (modifiable après installation de migration_v4.sql).</p>`}${inp("pmax","Nombre de places",ps.max_places)}<button class="btn" onclick="savePromo()">Enregistrer</button></div>
<div class="card"><h3>Offres, prix et durées</h3>${ap.map(p=>`<div class="row" style="display:block"><b>${esc(p.id)}</b> <span class="mut">(${eur(p.price_fcfa)})</span>${inp("n_"+p.id,"Nom",p.name)}${inp("c_"+p.id,"Contenu",p.content)}${inp("p_"+p.id,"Prix FCFA",p.price_fcfa)}${inp("d_"+p.id,"Durée d’abonnement (jours, 0 = aucune)",p.days)}<label><input type="checkbox" id="g_${p.id}" style="width:auto" ${p.grants_guide?"checked":""}> Donne le guide à vie</label><br><label><input type="checkbox" id="a_${p.id}" style="width:auto" ${p.active?"checked":""}> Active</label><br><label><input type="checkbox" id="r_${p.id}" style="width:auto" ${p.recommended?"checked":""}> Offre recommandée</label><button class="btn sm" onclick="saveProd('${esc(p.id)}')">Enregistrer</button></div>`).join("")}
<h3>Ajouter une offre</h3>${inp("ni","Identifiant (ex. s180)","")}${inp("nn","Nom","")}${inp("nc","Contenu","")}<label>Type</label><select id="nk"><option value="abonnement">Abonnement</option><option value="pack">Pack</option><option value="guide">Guide</option></select>${inp("nd","Durée (jours)","")}${inp("np","Prix FCFA","")}<button class="btn" onclick="addProd()">Ajouter</button></div>
<div class="card"><h3>Ressources</h3>${rs.map(r=>`<div class="row" style="display:block"><b>${esc(r.name)}</b> <span class="mut">${r.active?"active":"désactivée"}${r.recommended?" · recommandée":""}</span><br>${[["up","↑"],["down","↓"],["rec","Recommandée"],["tog",r.active?"Désactiver":"Activer"],["del","Supprimer"]].map(([a,l])=>`<button class="btn sm alt" onclick="resAct(${r.id},'${a}')">${l}</button>`).join("")}</div>`).join("")}${inp("rn","Nom","")}${inp("rd","Description","")}${inp("rl","Lien (https://…)","")}<button class="btn" onclick="addRes()">Ajouter</button></div>
<div class="card"><h3>Guide PDF</h3><p class="mut">Envoie (ou remplace) le fichier du guide dans l’espace privé.</p><input type="file" id="pdff" accept="application/pdf"><button class="btn" onclick="upPdf()">Envoyer le PDF</button></div>
<div class="card"><h3>Historique</h3>${lg.map(l=>`<p class="mut">${new Date(l.created_at).toLocaleString("fr-FR")} — ${esc(l.action)} ${esc(l.details)}</p>`).join("")||"<p class='mut'>Vide.</p>"}</div>`}
};
const LG={
apropos:["À propos","SURBET POUR DÉBUTANTS est un produit numérique éducatif pour les débutants : comprendre le surebet, apprendre à calculer ses mises et vérifier avec méthode.|Il réunit un guide pédagogique et un espace membre (calculateur indépendant et ressources externes).|Apprendre, comprendre et vérifier avec méthode."],
faq:["Questions fréquentes","<b>Le surebet garantit-il un gain ?</b> Non. Les cotes changent, les mises peuvent être refusées ou limitées : des pertes sont possibles.|<b>Comment payer ?</b> Passez commande (WhatsApp s’ouvre), puis payez par MTN Mobile Money, seul moyen de paiement au lancement. L’administrateur vérifie personnellement le paiement puis active votre accès.|<b>Que se passe-t-il à la fin de l’abonnement ?</b> Vous perdez l’accès au calculateur et aux ressources, mais le guide acheté reste accessible à vie.|<b>Comment fonctionne la promotion ?</b> Une réduction de lancement est proposée aux premiers clients dont le paiement est confirmé (taux et places restantes affichés sur le site), une seule fois par client. Ce n’est pas une réduction permanente."],
fonctionnement:["Fonctionnement du service","1. Choisissez une offre et cliquez sur le bouton d’achat : vous êtes redirigé vers WhatsApp.|2. Payez par MTN Mobile Money (moyen de paiement du lancement) en suivant les indications de l’administrateur.|3. Après vérification du paiement, l’administrateur active vos droits.|4. Retrouvez le guide et/ou l’espace membre dans votre compte.|Le guide et l’abonnement sont deux droits indépendants."],
aide:["Aide et assistance","Pour un achat, un renouvellement ou une question, écrivez-nous sur WhatsApp."],
cgu:["Conditions générales d’utilisation","Le site fournit un contenu éducatif et des outils de calcul théoriques. Il ne constitue ni un conseil financier ou juridique, ni une promesse de gains.|Vous êtes responsable du respect des lois applicables aux paris dans votre pays et des conditions de chaque opérateur.|Le compte est personnel ; le partage d’accès et la copie du contenu payant sont interdits.|Les ressources externes sont des services tiers, sans lien de garantie avec nous."],
cgv:["Conditions générales de vente","Les prix sont indiqués en FCFA, avec un équivalent indicatif en euros (1 € = 655,957 FCFA).|Le paiement s’effectue hors du site, par MTN Mobile Money, après accord via WhatsApp ; l’accès est activé après vérification du paiement.|Le guide offre un accès à vie. L’abonnement dure 30, 90 ou 365 jours : un renouvellement avant expiration s’ajoute à la date existante, après expiration la nouvelle période commence à la validation.|Promotion de lancement : réduction limitée aux premiers clients dont le paiement est confirmé, une seule fois par client ; taux et places restantes affichés sur le site."],
confidentialite:["Politique de confidentialité","Données collectées : adresse e-mail, droits d’accès et historique d’activation.|Aucun numéro de carte ou coordonnée bancaire n’est collecté ni affiché sur le site.|Ces données servent uniquement à gérer votre compte et vos accès. Pour les consulter ou les supprimer, contactez-nous via WhatsApp."],
cookies:["Politique relative aux cookies","Le site n’utilise que le stockage technique nécessaire à la connexion. Aucun cookie publicitaire ou de suivi n’est utilisé à ce jour."],
remboursement:["Politique de remboursement","Les produits numériques sont activés après paiement et ne sont en principe pas remboursables une fois l’accès activé.|Un remboursement ou une correction est possible en cas d’erreur d’activation ou de problème technique empêchant l’accès. Demande via WhatsApp."],
risques:["Avertissement sur les risques liés aux paris sportifs","Les paris sportifs comportent des risques de perte. Le surebet ne garantit aucun bénéfice : cotes modifiées, mises refusées ou limitées, marchés incompatibles, vérifications d’identité, retards de retrait.|N’engagez jamais d’argent nécessaire à vos dépenses essentielles, n’empruntez pas pour parier, et respectez les lois applicables."]};
const DR=["cgu","cgv","confidentialite","cookies","remboursement"];
Object.assign(PG,Object.fromEntries(Object.entries(LG).map(([k,[t,b]])=>[k,()=>`<h2>${t}</h2><div class="card">${b.split("|").map(x=>`<p>${x}</p>`).join("")}</div>${DR.includes(k)?'<p class="warn">Texte provisoire, à faire valider avant la mise en production.</p>':""}${k==="aide"?wa("Écrire sur WhatsApp"):""}`])));
function footer(){const l=(k,t)=>`<a href="#${k}">${t}</a>`;return`<div class="fcols"><div><h4>SURBET POUR DÉBUTANTS</h4><p>Apprendre, comprendre et vérifier avec méthode.</p></div><div><h4>NOS OFFRES</h4>${l("guide","Guide numérique")}${l("abonnements","Abonnement 30 jours")}${l("abonnements","Abonnement 90 jours")}${l("abonnements","Abonnement annuel")}</div><div><h4>INFORMATIONS</h4>${l("apropos","À propos")}${l("faq","Questions fréquentes")}${l("fonctionnement","Fonctionnement du service")}${l("aide","Aide et assistance")}</div><div><h4>INFORMATIONS LÉGALES</h4>${l("cgu","Conditions d’utilisation")}${l("cgv","Conditions de vente")}${l("confidentialite","Confidentialité")}${l("cookies","Cookies")}${l("remboursement","Remboursement")}${l("risques","Risques des paris sportifs")}</div><div><h4>CONTACT</h4><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><span>E-mail : bientôt disponible</span></div></div><div class="copy">© SURBET POUR DÉBUTANTS — Tous droits réservés.</div>`}
async function render(){
 const h=(location.hash||"#accueil").slice(1).split("?")[0],f=PG[h]||PG.accueil,app=document.getElementById("app");
 stopOffers();app.innerHTML='<p class="mut">Chargement…</p>';
 try{await loadBase();app.innerHTML=await f()}catch(x){app.innerHTML='<p class="warn">'+esc(x.message)+'</p>'}
 startOffers();
 const NV=[["accueil","Accueil"],["guide","Guide"],["presmembre","Espace membre"],["dashboard","Mes accès"],["fonctionnement","Comment ça marche ?"],["faq","FAQ"],["contact","Contact / Assistance"]].concat(P?[]:[["connexion","Connexion"]]),hl={espace:"presmembre",calculateur:"presmembre",sites:"presmembre",abonnements:"presmembre",pdf:"dashboard",demande:"dashboard"}[h]||h;
 document.getElementById("nav").innerHTML=NV.map(([k,l],i)=>`<a href="#${k}" class="${hl===k?"on":""}${i>3?" sec":""}">${l}</a>`).join("");
 document.getElementById("nav").classList.remove("open");document.getElementById("foot").innerHTML=footer();
 if(h!==window._h)window.scrollTo(0,0);window._h=h}
addEventListener("hashchange",render);
recov().then(render);
