
/* plan du mois v1 */
let expScope="all",expQ="";
function renderExp(){
  const dOf=h=>h.date||new Date(h.start).toISOString().slice(0,10);
  const mondayOf=d=>{const x=new Date(d+"T12:00:00");const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  const inPer=d=>!histPer||(histMode==="week"?mondayOf(d)===histPer:d.slice(0,7)===histPer);
  let items=[];state.history.forEach(h=>(h.expenses||[]).forEach(e=>items.push({d:dOf(h),e})));
  (state.expenses||[]).forEach(e=>items.push({d:state.date,e,cur:true}));
  if(expScope==="period"&&histPer)items=items.filter(x=>inPer(x.d));
  const paint=()=>{
  const q=expQ.trim().toLowerCase();
  const its=q?items.filter(x=>(expLabel(x.e)+" "+(x.e.label||"")).toLowerCase().includes(q)):items;
  const byD={};its.forEach(x=>(byD[x.d]=byD[x.d]||[]).push(x));
  const days=Object.keys(byD).sort().reverse();
  const all=its.map(x=>x.e),oth=sumExp(othList(all)),adv=sumExp(advList(all));
  const list=days.length?days.map(d=>{const L=byD[d].map(x=>x.e);return `<div class="card"><h2 style="text-transform:capitalize">${esc(dayLabel(d))}</h2><div class="hist" style="border-bottom:2px solid var(--line)"><div><b>Total du jour</b><small>Dépenses ${fmt(sumExp(othList(L)))} · Avances ${fmt(sumExp(advList(L)))}</small></div><b style="color:var(--red)">− ${fmt(sumExp(L))}</b></div>${byD[d].map(x=>`<div class="line"><div class="nm">${esc(expLabel(x.e))}${x.cur?'<small style="display:block;color:var(--mut)">service en cours</small>':''}</div><div class="amt">− ${fmt(x.e.amt)}</div></div>`).join('')}</div>`}).join(''):'<div class="empty">Aucune dépense trouvée.</div>';
  $("#exBody").innerHTML=(q?`<div class="confirm" style="margin:0 0 12px"><b>Total « ${esc(expQ.trim())} » : ${fmt(oth+adv)}</b><small style="display:block">${all.length} ligne${all.length>1?'s':''} · ${days.length} jour${days.length>1?'s':''}</small></div>`:`<div class="stats"><div class="stat"><span>Dépenses (masrouf)</span><b style="font-size:20px;color:var(--red)">${fmt(oth)}</b></div><div class="stat"><span>Avances${advList(all).length?' ('+esc(advTxt(all))+')':''}</span><b style="font-size:20px;color:var(--red)">${fmt(adv)}</b></div></div><div class="confirm" style="margin:0 0 12px"><b>Total sorti : ${fmt(oth+adv)}</b></div>`)+list;
  };
  const pName=histPer?(histMode==="week"?"Semaine du "+new Date(histPer+"T12:00:00").toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):new Date(histPer+"-15T12:00:00").toLocaleDateString('fr-FR',{month:'long',year:'numeric'})):"";
  $("#main").innerHTML=`<div class="row" style="margin:6px 0 12px"><button class="btn ghost" id="exBack">‹ Historique</button></div>
  <div class="views" style="margin-bottom:10px"><button id="exAll" aria-pressed="${expScope==='all'}">Toutes</button><button id="exPer" aria-pressed="${expScope==='period'}" ${histPer?'':'disabled'}>${histPer?esc(pName):'Période'}</button></div>
  <input id="exQ" type="search" placeholder="Chercher : ramzi, nour, frites, thon..." value="${esc(expQ)}" style="width:100%;margin-bottom:12px">
  <div id="exBody"></div>`;
  paint();$("#exQ").oninput=e=>{expQ=e.target.value;paint()};
  $("#exBack").onclick=()=>{view="hist";render();window.scrollTo(0,0)};
  $("#exAll").onclick=()=>{expScope="all";render()};$("#exPer").onclick=()=>{expScope="period";render()};
}

const PINK="delbosco-pin";
const sha=async s=>{try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("db|"+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){let h=0;for(const c of "db|"+s)h=(h*31+c.charCodeAt(0))|0;return"f"+h}};
const pinGet=()=>{try{return localStorage.getItem(PINK)||""}catch(e){return""}};
let pinFails=0,pinUntil=0,hiddenAt=0;
function lockScreen(){if(!pinGet()||$("#lock"))return;const d=document.createElement("div");d.id="lock";d.style.cssText="position:fixed;inset:0;z-index:100;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:24px";
  d.innerHTML=`<div class="card" style="max-width:320px;width:100%;text-align:center;margin:0"><h2>🔒 DEL BOSCO</h2><p class="note">Entre ton code PIN</p><input id="lkIn" type="password" inputmode="numeric" autocomplete="off" maxlength="8" style="width:100%;font:inherit;font-size:22px;text-align:center;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);margin-bottom:8px"><p class="note" id="lkMsg" style="color:var(--red);min-height:18px"></p><button class="btn go" id="lkGo" style="width:100%">Ouvrir</button></div>`;document.body.appendChild(d);
  const go=async()=>{if(Date.now()<pinUntil){$("#lkMsg").textContent="Attends "+Math.ceil((pinUntil-Date.now())/1000)+" s";return}const h=await sha($("#lkIn").value);if(h===pinGet()){pinFails=0;d.remove()}else{pinFails++;$("#lkIn").value="";if(pinFails>=5){pinFails=0;pinUntil=Date.now()+30000;$("#lkMsg").textContent="Trop d'essais : attends 30 s"}else $("#lkMsg").textContent="Code incorrect"}};
  $("#lkGo").onclick=go;$("#lkIn").onkeydown=e=>{if(e.key==="Enter")go()};try{$("#lkIn").focus()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>120000)lockScreen()});
function renderHist(){
  ensureIngs();
  const byDate={};state.history.forEach((h,i)=>{const d=h.date||new Date(h.start).toISOString().slice(0,10);(byDate[d]=byDate[d]||[]).push(Object.assign({i},h))});
  const dates=Object.keys(byDate).sort().reverse();
  const hist=dates.length?dates.map(d=>{
    const list=byDate[d];const net=list.reduce((s,h)=>s+(h.net!=null?h.net:h.total),0);
    const svcs=list.map(h=>{
      const op=openSvc[h.i];const hx=h.expenses||[];
      const det=op?`<div class="card" style="margin:8px 0">${(h.rows||[]).map(r=>`<div class="line"><div class="nm">${esc(label(r.c,r.n,r.s))}</div><div class="qty"><span>× ${r.q}</span></div><div class="amt">${fmt(r.amt)}</div></div>`).join('')}${hx.map(e=>`<div class="line"><div class="nm">${advWho(e)?'Avance : '+esc(advWho(e)):'Dépense : '+esc(e.label)}</div><div class="amt">− ${fmt(e.amt)}</div><div class="qty"><button data-hxd="${h.i}:${hx.indexOf(e)}" aria-label="Supprimer">×</button></div></div>`).join('')}<div class="row" style="margin-top:10px"><input data-hxl="${h.i}" placeholder="Dépense oubliée (ex: Pain)" style="flex:2 1 130px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><input data-hxa="${h.i}" inputmode="decimal" placeholder="DT" style="flex:1 1 60px;width:70px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn" data-hxadd="${h.i}">Ajouter</button></div><div class="row" style="margin-top:8px;align-items:center"><button class="btn ghost" data-cp="${h.i}">Copier ce rapport</button><button class="btn" data-dt="${h.i}">Rapport détaillé</button><label style="font-size:13px;color:var(--mut)">Date : <input type="date" data-hd="${h.i}" value="${h.date||new Date(h.start).toISOString().slice(0,10)}" style="font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label></div></div>`:'';
      return `<div class="hist" data-op="${h.i}" style="cursor:pointer"><div>${hhmm(h.start)} → ${hhmm(h.end)}<small>${h.count} articles · recette ${fmt(h.total)}${hx.length?' · dépenses '+fmt(h.expTotal||sumExp(hx)):''}</small></div><b>${fmt(h.net!=null?h.net:h.total)}</b></div>${det}`}).join('');
    return `<div class="card"><h2 style="text-transform:capitalize">${esc(dayLabel(d))}</h2><div class="hist" style="border-bottom:2px solid var(--line)"><div><b>Net du jour</b><small>${list.length} service${list.length>1?'s':''} · Recette ${fmt(list.reduce((a,h)=>a+h.total,0))} · Dépenses ${fmt(sumExp(othList(list.flatMap(h=>h.expenses||[]))))} · Avances ${fmt(sumExp(advList(list.flatMap(h=>h.expenses||[]))))}</small></div><b style="color:var(--pr)">${fmt(net)}</b></div>${svcs}<div class="row" style="margin-top:10px"><button class="btn ghost" data-day="${d}">Copier le rapport du jour</button></div></div>`}).join(''):`<div class="empty">Pas encore de service clôturé.</div>`;
  const cur=state.sales.length||state.expenses.length?`<div class="card"><h2>Service en cours</h2><div class="hist"><div>${esc(dayLabel(state.date))}<small>depuis ${hhmm(state.start)} · pas encore clôturé</small></div><b>${fmt(aggregate(state.sales).total-sumExp(state.expenses))}</b></div></div>`:'';
  const dOf=h=>h.date||new Date(h.start).toISOString().slice(0,10);
  const monday=d=>{const x=new Date(d+"T12:00:00");const w=(x.getDay()+6)%7;x.setDate(x.getDate()-w);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  const keyFn=h=>histMode==="week"?monday(dOf(h)):dOf(h).slice(0,7);
  const nameFn=k=>{try{if(histMode==="week"){const e=new Date(k+"T12:00:00");e.setDate(e.getDate()+6);const f=x=>x.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});return "Semaine du "+f(new Date(k+"T12:00:00"))+" au "+f(e)}return new Date(k+"-15T12:00:00").toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}catch(e){return k}};
  const periods=[...new Set(state.history.map(keyFn))].sort().reverse();
  if(!histPer||!periods.includes(histPer))histPer=periods[0]||null;
  const pword=histMode==="week"?"semaine":"mois";
  let monthCard='';let mList=[];
  if(histPer){
    mList=state.history.filter(h=>keyFn(h)===histPer);
    const rec=mList.reduce((a,h)=>a+h.total,0),ex=mList.reduce((a,h)=>a+(h.expTotal!=null?h.expTotal:sumExp(h.expenses)),0),cnt=mList.reduce((a,h)=>a+h.count,0),days=new Set(mList.map(dOf)).size;
    const rows=mergeRows(mList).sort((a,b)=>b.q-a.q||b.amt-a.amt);
    const soldK=new Set(rows.map(r=>keyOf(r.c,r.n,r.s)));const unsold=[];MENU.filter(x=>x.c!=="Suppléments").forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{if(!soldK.has(keyOf(m.c,it.n,sz)))unsold.push(label(m.c,it.n,sz))})));
    monthCard=`<div class="card"><h2>Total par période</h2><div class="views" style="margin-bottom:10px"><button id="pMonth" aria-pressed="${histMode==='month'}">Mois</button><button id="pWeek" aria-pressed="${histMode==='week'}">Semaine</button></div><select id="mSel" style="font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);width:100%;text-transform:capitalize">${periods.map(m=>`<option value="${m}" ${m===histPer?'selected':''}>${esc(nameFn(m))}</option>`).join('')}</select>
    <div class="stats" style="grid-template-columns:1fr 1fr 1fr;margin:12px 0 8px"><div class="stat"><span>Recette</span><b style="font-size:18px">${fmt(rec)}</b></div><div class="stat" data-goexp style="cursor:pointer;border-color:var(--red)"><span>Dépenses ›</span><b style="font-size:18px;color:var(--red)">${fmt(ex)}</b></div><div class="stat m"><span>Net</span><b style="font-size:18px">${fmt(rec-ex)}</b></div></div>
    <p class="note" style="margin:0 0 8px"><button class="btn ghost" data-goexp style="padding:10px 14px;font-size:14px">Voir les dépenses par date ›</button></p><p class="note" style="margin:0 0 8px">${days} jour${days>1?'s':''} · ${mList.length} service${mList.length>1?'s':''} · ${cnt} articles vendus</p>
    <p class="note" style="margin:0 0 8px"><b>Coût matières ≈ ${fmt(rows.reduce((a,r)=>a+r.q*costOf(keyOf(r.c,r.n,r.s)),0))}</b> · <b>Marge brute ≈ ${fmt(rec-rows.reduce((a,r)=>a+r.q*costOf(keyOf(r.c,r.n,r.s)),0))}</b> (estimation, hors masrouf)</p>
    ${(()=>{const ex2=mList.flatMap(h=>h.expenses||[]);return ex2.length?`<p class="note" style="margin:0 0 8px">Dépenses : <b>${fmt(sumExp(othList(ex2)))}</b> · Avances : <b>${fmt(sumExp(advList(ex2)))}</b>${advList(ex2).length?' ('+esc(advTxt(ex2))+')':''}</p>`:''})()}
    <h2 style="margin:14px 0 6px;font-size:15px">Détail par jour</h2>${(()=>{const ds=[...new Set(mList.map(dOf))].sort();return ds.map(d=>{const L=mList.filter(h=>dOf(h)===d),r=L.reduce((a,h)=>a+h.total,0),ex3=L.flatMap(h=>h.expenses||[]),dp=sumExp(othList(ex3)),av=sumExp(advList(ex3));return `<div class="hist"><div style="text-transform:capitalize">${esc(dayLabel(d))}<small>Recette ${fmt(r)} · Dépenses ${fmt(dp)} · Avances ${fmt(av)}</small></div><b>${fmt(r-dp-av)}</b></div>`}).join('')})()}
    <h2 style="margin:14px 0 6px;font-size:15px">Articles vendus (du + vendu au - vendu)</h2><input id="aSearch" placeholder="Chercher un article (ex : thon)" style="width:100%;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);margin-bottom:6px">
    <div id="aRows">${rows.map((r,i)=>{const k=keyOf(r.c,r.n,r.s),cst=r.q*costOf(k);return `<div class="line" data-nm="${esc(label(r.c,r.n,r.s).toLowerCase())}" data-q="${r.q}" data-a="${r.amt}" data-c="${cst}"><div style="width:26px;color:var(--mut);font-weight:700">${i+1}</div><div class="nm">${esc(label(r.c,r.n,r.s))}<small style="display:block;color:var(--mut);font-size:12px">coût ≈ ${fmt(cst)} · bénéfice ≈ ${fmt(r.amt-cst)}</small></div><div class="qty"><span>× ${r.q}</span></div><div class="amt">${fmt(r.amt)}</div></div>`}).join('')}</div>
    <div class="confirm" id="aTot" style="margin-top:8px"></div>
    ${unsold.length?`<h2 style="margin:14px 0 6px;font-size:15px;color:var(--red)">Aucune vente sur cette période (${unsold.length})</h2><p class="note" style="margin:0">${unsold.map(esc).join(' · ')}</p>`:''}
    <div class="row" style="margin-top:10px"><button class="btn ghost" id="mCopy">Copier le rapport (${pword})</button></div></div>`;
  }
  const wk={};state.history.forEach(h=>{const k=monday(dOf(h));(wk[k]=wk[k]||[]).push(h)});
  const wkCard=Object.keys(wk).length?`<div class="card"><h2>Totaux par semaine</h2><p class="note" style="margin:0 0 6px">Touche une semaine pour voir le détail.</p>${Object.keys(wk).sort().reverse().map(k=>{const L=wk[k],r=L.reduce((a,h)=>a+h.total,0),ex4=L.flatMap(h=>h.expenses||[]),dp=sumExp(othList(ex4)),av=sumExp(advList(ex4));const e=new Date(k+"T12:00:00");e.setDate(e.getDate()+6);const f=x=>x.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});return `<div class="hist" data-wk="${k}" style="cursor:pointer"><div>${f(new Date(k+"T12:00:00"))} → ${f(e)}<small>Recette ${fmt(r)} · Dépenses ${fmt(dp)} · Avances ${fmt(av)}</small></div><b>${fmt(r-dp-av)}</b></div>`}).join('')}</div>`:'';
  const costEd=`<div class="card"><details><summary style="cursor:pointer;font-weight:700">Coût des articles (estimation, tu peux corriger)</summary><p class="note">Coût des matières pour 1 article. Ce sont des estimations : corrige-les avec tes vrais prix.</p>${MENU.map(m=>`<h2 style="margin:12px 0 4px;font-size:14px">${esc(m.c)}</h2>`+m.items.map(it=>it.s.map(([sz])=>{const k=keyOf(m.c,it.n,sz);return `<div class="line"><div class="nm">${esc(label(m.c,it.n,sz))}</div><input data-cost="${esc(k)}" inputmode="decimal" value="${costOf(k)}" style="width:80px;font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"></div>`}).join('')).join('')).join('')}</details></div>`;
  const chCard=`<div class="card"><h2>Charges du local (par mois)</h2><p class="note" style="margin:0 0 8px">Réparties sur 30 jours dans le rapport de clôture : <b>${fmt(chargesDay())} par jour</b>.</p>${state.charges.map(c=>`<div class="line"><div class="nm">${esc(c.name)}</div><input data-ch="${c.id}" inputmode="decimal" value="${c.amt}" style="width:90px;font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"><span>DT</span><div class="qty"><button data-chd="${c.id}" aria-label="Supprimer">×</button></div></div>`).join('')}<div class="row" style="margin-top:10px"><input id="chN" placeholder="Nouvelle charge" style="flex:2 1 120px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><input id="chA" inputmode="decimal" placeholder="DT/mois" style="flex:1 1 70px;width:80px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn ghost" id="chAdd">Ajouter</button></div></div>`;
  const fmtT=ts=>new Date(ts).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const logCard=`<div class="card"><h2>Journal (annulations)</h2>${(state.log||[]).length?(state.log||[]).slice(0,40).map(x=>`<div class="hist"><div>${esc(x.a)}<small>${esc(fmtT(x.ts))} · ${esc(x.t)}</small></div><b>${x.m?fmt(x.m):''}</b></div>`).join(''):'<div class="empty">Aucune annulation enregistrée.</div>'}</div>`;
  const pinCard=`<div class="card"><h2>Code PIN (ce téléphone)</h2><p class="note">${pinGet()?'🔒 Actif : demandé à l\'ouverture et après 2 min en arrière-plan.':'Désactivé. Un code PIN protège les recettes si le téléphone est perdu ou prêté.'}</p><div class="row"><input id="pinNew" type="password" inputmode="numeric" maxlength="8" placeholder="Nouveau code (4 à 8 chiffres)" style="flex:2 1 160px;font:inherit;padding:10px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn" id="pinSet">${pinGet()?'Changer':'Activer'}</button></div>${pinGet()?'<div class="row" style="margin-top:8px"><input id="pinCur" type="password" inputmode="numeric" maxlength="8" placeholder="Code actuel" style="flex:2 1 160px;font:inherit;padding:10px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn ghost" id="pinOff">Désactiver</button></div>':''}</div>`;
  const bkCard=`<div class="card"><h2>Sauvegarde</h2><p class="note">Copie toute la caisse (ventes, dépenses, avances, objectif) et colle-la dans WhatsApp « Moi-même » ou une note. Si un jour tout disparaît, colle-la dans Restaurer.</p><div class="row"><button class="btn" id="bkCopy">Copier la sauvegarde</button></div><details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Restaurer une sauvegarde</summary><textarea id="bkIn" rows="4" placeholder="Colle ici la sauvegarde DELBOSCO-BACKUP..." style="width:100%;margin:10px 0;font:inherit;padding:10px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></textarea><p class="note" id="bkMsg" hidden></p><button class="btn ghost" id="bkGo">Restaurer</button></details></div>`;
  const wkKeys=Object.keys(wk).sort().reverse();if(!wkSel||!wk[wkSel])wkSel=wkKeys[0]||null;
  const wkRep=wkSel?`<div class="card"><h2>Rapport détaillé de la semaine</h2><select id="wrSel" style="font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);width:100%">${wkKeys.map(k=>{const e=new Date(k+"T12:00:00");e.setDate(e.getDate()+6);const g=x=>x.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});return `<option value="${k}" ${k===wkSel?'selected':''}>${g(new Date(k+"T12:00:00"))} → ${g(e)}</option>`}).join('')}</select><pre id="wrTxt" style="white-space:pre-wrap;font:13px/1.5 inherit;margin:10px 0">${esc(weekText(wkSel,wk[wkSel]))}</pre><button class="btn ghost" id="wrCopy">Copier le rapport</button></div>`:'';
  $("#main").innerHTML=monthCard+wkCard+wkRep+cur+hist+chCard+bkCard+pinCard+logCard+costEd;
  if($("#wrSel")){$("#wrSel").onchange=e=>{wkSel=e.target.value;render()};$("#wrCopy").onclick=async()=>{const t=$("#wrTxt").textContent;try{await navigator.clipboard.writeText(t);toast("Rapport copié")}catch(e){const r=document.createRange();r.selectNodeContents($("#wrTxt"));const sl=getSelection();sl.removeAllRanges();sl.addRange(r);toast("Copie le texte sélectionné")}}}
  document.querySelectorAll('[data-ch]').forEach(i=>i.onchange=()=>{const c=state.charges.find(x=>x.id===i.dataset.ch),v=parseFloat(i.value.replace(",","."));if(v>=0){c.amt=v;save();toast("Enregistré");render()}});
  document.querySelectorAll('[data-chd]').forEach(b=>b.onclick=()=>{state.charges=state.charges.filter(x=>x.id!==b.dataset.chd);save();render()});
  $("#chAdd").onclick=()=>{const n=$("#chN").value.trim(),v=parseFloat(($("#chA").value||"").replace(",","."));if(!n||!(v>=0)){toast("Écris le nom et le montant");return}state.charges.push({id:"c"+Date.now(),name:n,amt:v});save();render()};
  $("#pinSet").onclick=async()=>{const v=$("#pinNew").value.trim();if(!/^\d{4,8}$/.test(v)){toast("4 à 8 chiffres");return}try{localStorage.setItem(PINK,await sha(v))}catch(e){toast("Impossible");return}toast("Code PIN enregistré");render()};
  if($("#pinOff"))$("#pinOff").onclick=async()=>{if(await sha($("#pinCur").value.trim())!==pinGet()){toast("Code incorrect");return}try{localStorage.removeItem(PINK)}catch(e){}toast("PIN désactivé");render()};
  $("#bkCopy").onclick=async()=>{const t="DELBOSCO-BACKUP "+new Date().toISOString().slice(0,10)+"\n"+JSON.stringify(state);try{await navigator.clipboard.writeText(t);toast("Sauvegarde copiée")}catch(e){const ta=$("#bkIn");ta.value=t;ta.closest("details").open=true;ta.select();toast("Copie ce texte")}};
  {let armed=false;$("#bkGo").onclick=()=>{const m=$("#bkMsg");m.hidden=false;let d;try{const t=$("#bkIn").value;d=JSON.parse(t.slice(t.indexOf("{")));if(!Array.isArray(d.sales)||!Array.isArray(d.history))throw 0}catch(e){m.textContent="Sauvegarde invalide. Colle tout le texte copié.";armed=false;return}
    if(!armed){armed=true;m.textContent="Cela remplace les données actuelles ("+d.history.length+" services clôturés dans la sauvegarde). Appuie encore sur Restaurer pour confirmer.";return}
    state=Object.assign(state,d);save();toast("Sauvegarde restaurée");render()}}
  document.querySelectorAll('[data-goexp]').forEach(b=>b.onclick=()=>{expScope=histPer?"period":"all";view="exp";render();window.scrollTo(0,0)});
  document.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{histMode="week";histPer=b.dataset.wk;render();window.scrollTo(0,0)});
  document.querySelectorAll('[data-cost]').forEach(i=>i.onchange=()=>{const v=parseFloat(i.value.replace(",","."));if(v>=0){state.costs[i.dataset.cost]=v;save();toast("Coût enregistré")}});
  if(histPer){const tot=()=>{const q=$("#aSearch").value.trim().toLowerCase();let n=0,qt=0,a=0,c=0;document.querySelectorAll('#aRows [data-nm]').forEach(r=>{const vis=!q||r.dataset.nm.includes(q);r.style.display=vis?'':'none';if(vis){n++;qt+=+r.dataset.q;a+=+r.dataset.a;c+=+r.dataset.c}});$("#aTot").innerHTML='<b>'+(q?'Total de la recherche « '+esc(q)+' »':'Total des articles')+'</b><br>'+n+' article'+(n>1?'s':'')+' · '+qt+' vendus<br>Recette : <b>'+fmt(a)+'</b> · Coût ≈ '+fmt(c)+'<br>Bénéfice brut ≈ <b style="color:var(--green)">'+fmt(a-c)+'</b>'};
    $("#aSearch").oninput=tot;tot();
    $("#mSel").onchange=e=>{histPer=e.target.value;render()};
    $("#pMonth").onclick=()=>{histMode="month";histPer=null;render()};$("#pWeek").onclick=()=>{histMode="week";histPer=null;render()};
    $("#mCopy").onclick=()=>{const rows=mergeRows(mList);const rec=mList.reduce((a,h)=>a+h.total,0);const exps=mList.flatMap(h=>h.expenses||[]);const ex=sumExp(exps);
      let t="DEL BOSCO · Rapport de la période\n"+nameFn(histPer)+"\n\n";rows.forEach(r=>t+=r.q+" × "+label(r.c,r.n,r.s)+" = "+fmt(r.amt)+"\n");
      t+="\nRECETTE : "+fmt(rec)+"\nDÉPENSES : "+fmt(sumExp(othList(exps)))+(advList(exps).length?"\nAVANCES : "+advTxt(exps):"")+"\n\nNET : "+fmt(rec-ex);copyTxt(t)}}
  const hxFix=h=>{h.expTotal=sumExp(h.expenses||[]);h.net=h.total-h.expTotal};
  document.querySelectorAll('[data-dt]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();copyTxt(detailText(state.history[+b.dataset.dt]))});
  document.querySelectorAll('[data-hxadd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.hxadd,l=document.querySelector('[data-hxl="'+i+'"]').value.trim(),v=parseFloat((document.querySelector('[data-hxa="'+i+'"]').value||"").replace(",","."));if(!l||!(v>0)){toast("Écris le nom et le prix");return}const h=state.history[i];const e={label:l,amt:v},m=ingFromLabel(l)||ingAuto(l,v);if(m){e.ing=m.g.id;e.grams=m.grams;m.g.bought=(m.g.bought||0)+m.grams}h.expenses=(h.expenses||[]).concat([e]);hxFix(h);save();toast(m?"Ajouté au stock : +"+fmtQ(m.g,m.grams):"Dépense ajoutée");render()});
  document.querySelectorAll('[data-hxd]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const [i,j]=b.dataset.hxd.split(":").map(Number),h=state.history[i];ingUndo(h.expenses[j]);h.expenses.splice(j,1);hxFix(h);save();toast("Dépense supprimée");render()});
  document.querySelectorAll('[data-hd]').forEach(i=>i.onchange=()=>{if(i.value){state.history[+i.dataset.hd].date=i.value;save();toast("Date modifiée");render()}});
  document.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const i=b.dataset.op;openSvc[i]=!openSvc[i];render()});
  document.querySelectorAll('[data-cp]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const h=state.history[+b.dataset.cp];copyTxt(reportText({rows:h.rows,total:h.total,count:h.count},h.date||"",h.start,h.end,h.expenses))});
  document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>copyTxt(dayReportText(b.dataset.day,byDate[b.dataset.day])));
}

function cleanState(){(state.ings||[]).forEach(g=>{g.id=String(g.id).replace(/[^\w-]/g,"")});(state.charges||[]).forEach(c=>{c.id=String(c.id).replace(/[^\w-]/g,"")});if(!/^\d{4}-\d{2}-\d{2}$/.test(String(state.date)))state.date=todayStr()}
const COMBO_K="Menus|Remise combo|",COMBO_D=0.5,COMBO_S=["Makloub","Baguette","Ciabatta","Tacos","Taco/Burger"];
function syncCombo(){
  let sw=0,dr=0;Object.entries(cart).forEach(([k,l])=>{if(k===COMBO_K)return;if(COMBO_S.includes(l.c))sw+=l.q;else if(l.c==="Boissons"&&/^Soda/.test(l.n))dr+=l.q});
  const n=Math.min(sw,dr);if(n>0)cart[COMBO_K]={c:"Menus",n:"Remise combo",s:"",p:-COMBO_D,q:n,frl:[],scl:[]};else delete cart[COMBO_K];
}
function render(){
  syncCombo();cleanState();ensureCharges();
  $("#vHist").setAttribute('aria-pressed',view==="hist");$("#vPromo").setAttribute('aria-pressed',view==="promo");{const nP=Object.keys(promoOn()).length,pb=$("#pBadge");pb.hidden=!nP;pb.textContent=nP}$("#vGoal").setAttribute('aria-pressed',view==="goal");$("#vInv").setAttribute('aria-pressed',view==="inv");$("#vBuy").setAttribute('aria-pressed',view==="buy");$("#vFic").setAttribute('aria-pressed',view==="fic");$("#vPrep").setAttribute('aria-pressed',view==="prep");$("#vOrd").setAttribute('aria-pressed',view==="ord");{const bg=$("#oBadge"),n0=(state.orders||[]).length;bg.hidden=!n0;bg.textContent=n0}$("#vSale").setAttribute('aria-pressed',view==="sale");$("#vSvc").setAttribute('aria-pressed',view==="svc");
  view==="sale"?renderSale():view==="svc"?renderSvc():view==="ord"?renderOrd():view==="promo"?renderPromo():view==="goal"?renderGoal():view==="inv"?renderInv():view==="buy"?renderBuy():view==="fic"?renderFic():view==="prep"?renderPrep():view==="exp"?renderExp():renderHist();injectLow();
  const n=cartCount(),t=cartTotal();
  $("#barTot").textContent=view==="sale"?fmt(t):view==="hist"?fmt(state.history.reduce((a,h)=>a+(h.net!=null?h.net:h.total),0)):fmt(aggregate(state.sales).total-sumExp(state.expenses));
  $("#barSub").textContent=view==="sale"?(n?n+" article"+(n>1?"s":"")+" dans le panier":"Panier vide"):view==="hist"?"Net de tous les services clôturés":"Net du service (recette − dépenses)";
  $("#bPay").hidden=view!=="sale";$("#bar").hidden=view==="ord"||view==="goal"||view==="promo"||view==="exp"||view==="inv"||view==="buy";$("#bClear").hidden=!(view==="sale"&&n);
  $("#bPay").disabled=!n;
}
$("#vSale").onclick=()=>{view="sale";render()};
$("#vSvc").onclick=()=>{view="svc";confirming=null;render()};
$("#vHist").onclick=()=>{view="hist";render()};
$("#vOrd").onclick=()=>{view="ord";render()};
$("#vGoal").onclick=()=>{view="goal";render()};$("#vPromo").onclick=()=>{view="promo";render()};
$("#vInv").onclick=()=>{view="inv";render()};
$("#vBuy").onclick=()=>{view="buy";render()};$("#vFic").onclick=()=>{view="fic";render()};$("#vPrep").onclick=()=>{view="prep";render()};
$("#bPay").onclick=pay;
$("#bClear").onclick=()=>{cart={};discPct=0;render()};
lockScreen();render();load();
