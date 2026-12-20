const CHEESES=["Mozzarella","Gruyère","Emmental","Cheddar","Camembert","Parmesan"];
const portionOf=g=>g.port>0?g.port:(g.name==="Mozzarella"?30:20);
const ingUse=(ing,rows)=>rows.reduce((a,r)=>{const rec=ing.rec[keyOf(r.c,r.n,r.s)]||0;
  const sk=sauceKey(ing.name);if(r.scq&&SAUCES.includes(sk)){const n=(r.sc||{})[sk]||0;return a+(OLDS.includes(sk)?n*sauceG()+Math.max(0,r.q-r.scq)*rec:r.q*rec+n*sauceG())}
  if(r.fr&&CHEESES.includes(ing.name))return a+(r.fr[ing.name]||0)*portionOf(ing)+Math.max(0,r.q-(r.frq||0))*rec;
  return a+r.q*rec},0);
const ingCats=ing=>{const m={};const add=rows=>rows.forEach(r=>{const v=r.q*(ing.rec[keyOf(r.c,r.n,r.s)]||0);if(v)m[r.c]=(m[r.c]||0)+v});state.history.forEach(h=>add(h.rows||[]));add(aggregate(state.sales).rows);return Object.entries(m).sort((x,y)=>y[1]-x[1])};
const normS=t=>String(t).toLowerCase().replace(/[\u2018\u2019\u02bc`\u00b4]/g,"'").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const ingLeft=g=>(g.stock==null&&!g.bought)?null:(g.stock||0)+(g.bought||0)-(ingTotal(g)-(g.base||0));
const sqz=x=>normS(x).replace(/(.)\1+/g,"$1");
function ingFromLabel(l){
  const m=String(l).match(/^\s*(\d+(?:[.,]\d+)?)\s*(kgs?|kilos?|kilogrammes?|grs?|grammes?|g)?\b\s*(?:[x×]\s*)?(.+?)\s*$/i);if(!m)return null;
  const q=parseFloat(m[1].replace(",",".")),n=sqz(m[3]),u=(m[2]||"").toLowerCase();if(!(q>0)||n.length<3)return null;
  const L=state.ings||[];
  const nm=x=>[x.name].concat(x.alias||[]).map(sqz);
  const g=L.find(x=>nm(x).includes(n))||L.map(x=>[x,Math.max(0,...nm(x).filter(k=>n.includes(k)).map(k=>k.length))]).filter(t=>t[1]>0).sort((a,b)=>b[1]-a[1]).map(t=>t[0])[0]||L.find(x=>nm(x).some(k=>k.includes(n)));
  if(!g)return null;
  const raw=g.pc?(g.pcw&&u?(/^k/.test(u)?q*1000:q)/g.pcw:q):/^k/.test(u)?q*1000:u?q:q*(g.unit||1000);
  return {g,grams:Math.round(raw*(g.yield||100)/100),raw};
}
function ingAuto(l,amt){
  const n=sqz(String(l).replace(/^\s*[x×]\s*/i,"").trim());if(n.length<3||!(amt>0))return null;
  const g=(state.ings||[]).find(x=>[x.name].concat(x.alias||[]).map(sqz).includes(n));if(!g)return null;
  let raw=null;
  if(g.buy&&g.buy.amt>0&&g.buy.qty>0)raw=amt*g.buy.qty/g.buy.amt;
  else if(g.price>0)raw=g.pc?amt/g.price:amt/g.price*1000;
  if(!(raw>0))return null;
  return {g,grams:Math.round(raw*(g.yield||100)/100*10)/10,raw,auto:true};
}
function ingUndo(e){if(!e||!e.ing||!e.grams)return;const g=(state.ings||[]).find(x=>x.id===e.ing);if(g)g.bought=Math.max(0,(g.bought||0)-e.grams)}
const ingTotal=ing=>state.history.reduce((a,h)=>a+ingUse(ing,h.rows||[]),0)+ingUse(ing,aggregate(state.sales).rows);
let igOpen={};
let svcMode="time";
function renderSvc(){
  ensureIngs();
  const a=aggregate(state.sales);const ex=sumExp(state.expenses);
  const rows=a.rows.length?a.rows.map(r=>`<div class="line"><div class="nm">${esc(label(r.c,r.n,r.s))}</div><div class="qty"><span>× ${r.q}</span></div><div class="amt">${fmt(r.amt)}</div></div>`).join(''):`<div class="empty">Aucune vente dans ce service.</div>`;
  const hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  const timeRows=state.sales.length?[...state.sales].reverse().map((sv,i,arr)=>`<div class="line" style="align-items:flex-start"><div class="nm"><b>${hm(sv.ts||sv.id)}</b> <small style="color:var(--mut)">· vente ${arr.length-i}</small>${sv.lines.map((l,li)=>`<small style="display:flex;align-items:center;gap:8px;margin-top:4px"><button data-xs="${sv.id}" data-xl="${li}" aria-label="Annuler un article" style="flex:none;width:28px;height:28px;border-radius:50%;border:1px solid var(--red);background:transparent;color:var(--red);font:700 14px/1 inherit;padding:0;cursor:pointer">✕</button><span>${l.q} × ${esc(label(l.c,l.n,l.s))}</span></small>`).join('')}</div><div class="amt">${fmt(sv.total)}</div></div>`).join(''):'<div class="empty">Aucune vente dans ce service.</div>';
  const ingCard=`<div class="card"><h2>Ingrédients</h2>${state.ings.map(g=>{const u=ingUse(g,a.rows),tot=ingTotal(g),cats=ingCats(g),left=ingLeft(g);
    return `<details data-igx="${g.id}" ${igOpen["x"+g.id]?"open":""} style="border-top:1px solid var(--line);padding-top:10px;margin-top:10px"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px;font-size:15px"><b>${esc(g.name)}</b><span style="color:${left!=null&&left<0?'var(--red)':'var(--mut)'}">${left==null?'stock ?':fmtQ(g,left)}</span></summary>
    <div class="stats" style="margin:8px 0"><div class="stat"><span>Utilisé (ce service)</span><b style="font-size:18px">${fmtQ(g,u)}</b></div><div class="stat"><span>Stock restant</span><b style="font-size:18px;color:${left!=null&&left<0?'var(--red)':'inherit'}">${left==null?'—':fmtQ(g,left)}</b></div></div><p class="note" style="margin:0 0 8px">${g.bought?`Acheté depuis le dernier stock : ${fmtQ(g,g.bought)} · `:''}${g.pc?'':`<label>Rendement <input data-ig-yield="${g.id}" inputmode="decimal" value="${g.yield||100}" style="width:56px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> %</label> · <label>1 unité = <input data-ig-unit="${g.id}" inputmode="decimal" value="${g.unit||1000}" style="width:70px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> g</label>`}</p><p class="note" style="margin:0 0 8px"><label>Prix d'achat <input data-ig-price="${g.id}" inputmode="decimal" value="${g.price||''}" placeholder="0" style="width:70px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> DT ${g.pc?'par pièce':'par kg'}</label>${ingPrice(g)!=null?` · utilisé : ${fmt(g.pc?ingPrice(g):ingPrice(g)*1000)} ${g.pc?'/ pièce':'/ kg'+(g.yield&&g.yield<100?' (cuit)':'')}`:''}</p><p class="note" style="margin:0 0 8px"><label>Achat auto : <input data-ig-ba="${g.id}" inputmode="decimal" value="${g.buy?g.buy.amt:''}" placeholder="16" style="width:60px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> DT = <input data-ig-bq="${g.id}" inputmode="decimal" value="${g.buy?(g.pc?g.buy.qty:g.buy.qty/1000):''}" placeholder="2,5" style="width:60px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> ${g.pc?'pièces':'kg'}</label><small style="display:block;color:var(--mut)">Si tu écris juste « ${esc(g.name.toLowerCase())} » + le prix dans les dépenses, le stock augmente de cette quantité (sinon : prix d'achat).</small></p><p class="note" style="margin:0 0 8px"><label>Alerte si stock < <input data-ig-al="${g.id}" inputmode="decimal" value="${g.alert||''}" placeholder="auto" style="width:60px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"> ${g.pc?'pcs':'g'}</label><small style="display:block;color:var(--mut)">Vide = auto : le plus grand entre 1 jour de consommation et 5 portions.</small></p><div class="confirm" style="margin:0 0 8px"><b>Total depuis le début : ${fmtQ(g,tot)}</b>${cats.map(([c,v])=>`<small style="display:block">${esc(c)} : ${fmtQ(g,v)}</small>`).join('')}</div>
    <div class="row"><input data-ig-st="${g.id}" inputmode="decimal" placeholder="${g.pc?'Stock en pièces (ex: 50)':'Stock en g (ex: 2000)'}" style="flex:1 1 120px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn ghost" data-ig-set="${g.id}">Définir le stock</button></div>
    <details data-ige="${g.id}" style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">✏️ Modifier cet ingrédient</summary><div style="display:grid;gap:8px;margin-top:8px">
      <label class="note">Nom<input data-igf="${g.id}:name" value="${esc(g.name)}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label>
      <label class="note">Prix d'achat (DT ${g.pc?'par pièce':'par kg'})<input data-igf="${g.id}:price" inputmode="decimal" value="${g.price||''}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label>
      ${g.pc?(g.pcw?`<label class="note">Poids d'une pièce (g)<input data-igf="${g.id}:pcw" inputmode="decimal" value="${g.pcw}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label>`:''):`<label class="note">1 unité = … g (ex: boîte de thon 1300)<input data-igf="${g.id}:unit" inputmode="decimal" value="${g.unit||1000}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label><label class="note">Rendement % (cuit ÷ cru, 100 si pas de perte)<input data-igf="${g.id}:yield" inputmode="decimal" value="${g.yield||100}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label>`}
      <div class="note">Achat auto (quand tu écris juste le nom + le prix dans les dépenses)<div style="display:flex;gap:6px;align-items:center;margin-top:4px"><input data-igf="${g.id}:ba" inputmode="decimal" placeholder="DT" value="${g.buy?g.buy.amt:''}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"> = <input data-igf="${g.id}:bq" inputmode="decimal" placeholder="${g.pc?'pièces':'kg'}" value="${g.buy?(g.pc?g.buy.qty:g.buy.qty/1000):''}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></div></div>
      <label class="note">Alerte minimum (${g.pc?'pièces':'g'}), vide = auto<input data-igf="${g.id}:alert" inputmode="decimal" value="${g.alert||''}" style="width:100%;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></label>
      <button class="btn" data-ige-save="${g.id}">Enregistrer les modifications</button></div></details>
    <details data-igd="${g.id}" ${igOpen[g.id]?"open":""} style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">${g.pc?'Quantité par article':'Grammes par article'} (${esc(g.name)})</summary>${MENU.map(m=>`<h2 style="margin:12px 0 4px;font-size:14px">${esc(m.c)}</h2>`+m.items.map(it=>it.s.map(([sz])=>{const k=keyOf(m.c,it.n,sz);return `<div class="line"><div class="nm">${esc(label(m.c,it.n,sz))}</div><input data-ig-rec="${g.id}" data-k="${esc(k)}" inputmode="decimal" value="${g.rec[k]||0}" style="width:80px;font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"></div>`}).join('')).join('')).join('')}</details><div class="row" style="margin-top:10px"><button class="btn ghost" data-ig-del="${g.id}" style="color:var(--red)">Supprimer cet ingrédient</button></div></details>`}).join('')}
    <div class="row" style="margin-top:12px"><input id="igNew" placeholder="Nouvel ingrédient (ex: Thon)" style="flex:1 1 120px;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn ghost" id="igAdd">Ajouter</button></div>
    <p class="note">Pour les pièces (pains, boissons) écris juste le nombre (ex : « 24 Baguette »). Écris la quantité devant l'article dans les dépenses (ex : « 1 Thon » = +1 boîte, « 2 kg Poulet » = 2 kg crus × rendement 70 % = +1,4 kg cuits). Stock restant = stock défini + achats − ventes. Tacos et Taco/Burger : 60 g de mozzarella par défaut (modifiable).</p></div>`;
  const exl=state.expenses.length?state.expenses.map((e,i)=>`<div class="line"><div class="nm">${esc(expLabel(e))}</div><div class="amt">− ${fmt(e.amt)}</div><div class="qty"><button data-xd="${i}" aria-label="Supprimer">×</button></div></div>`).join(''):`<div class="empty">Aucune dépense.</div>`;
  const conf=confirming?`<div class="confirm"><p>Clôturer le service ? Recette ${fmt(a.total)}, dépenses ${fmt(ex)}, net ${fmt(a.total-ex)}. Le service est archivé et le compteur repart à zéro.</p><div class="row"><button class="btn danger" id="cYes">Oui, clôturer</button><button class="btn ghost" id="cNo">Annuler</button></div></div>`:'';
  const lrCard=state.lastRep?`<div class="card" style="border-color:var(--green)"><h2>Rapport de clôture</h2><pre style="white-space:pre-wrap;font:inherit;font-size:13px;margin:0 0 10px">${esc(state.lastRep)}</pre><div class="row"><button class="btn" id="lrCopy">Copier le rapport</button><button class="btn ghost" id="lrClose">Fermer</button></div></div>`:'';
  const srcAgg=(()=>{const S={},H={};state.sales.forEach(x=>{const k=x.src||"Emporter",h=new Date(x.ts||x.id).getHours();S[k]=S[k]||{n:0,amt:0};S[k].n++;S[k].amt+=x.total;H[h]=H[h]||{n:0,amt:0};H[h].n++;H[h].amt+=x.total});return{S,H}})();
  const srcCard=state.sales.length?`<div class="card"><h2>Source et heures</h2>${Object.entries(srcAgg.S).sort((a,b)=>b[1].amt-a[1].amt).map(([k,v])=>`<div class="line"><div class="nm">${esc(k)}</div><div class="qty"><span>${v.n} vente${v.n>1?'s':''}</span></div><div class="amt">${fmt(v.amt)}</div></div>`).join('')}<p class="note">Par heure : ${Object.entries(srcAgg.H).sort((a,b)=>a[0]-b[0]).map(([h,v])=>h+"h : "+v.n).join(" · ")}</p></div>`:'';
  $("#main").innerHTML=lrCard+srcCard+`<div class="card"><h2>Date du service</h2><input type="date" id="svcDate" value="${state.date}" style="font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);width:100%"><p class="note">Change la date si tu enregistres un autre jour.</p></div>
  <div class="stats"><div class="stat"><span>Recette</span><b style="font-size:20px">${fmt(a.total)}</b></div><div class="stat"><span>Dépenses</span><b style="font-size:20px;color:var(--red)">${fmt(sumExp(othList(state.expenses)))}</b></div><div class="stat"><span>Avances${advList(state.expenses).length?' ('+esc(advTxt(state.expenses))+')':' (Nour, Ramzi)'}</span><b style="font-size:20px;color:var(--red)">${fmt(sumExp(advList(state.expenses)))}</b></div><div class="stat m"><span>Net</span><b style="font-size:20px">${fmt(a.total-ex)}</b></div></div>
  <div class="card"><h2>Articles vendus (${a.count})</h2><div class="views" style="margin-bottom:10px"><button id="smTime" aria-pressed="${svcMode==='time'}">Par heure</button><button id="smItem" aria-pressed="${svcMode==='item'}">Par article</button></div>${svcMode==='time'?timeRows:rows}</div>
  ${ingCard}
  <div class="card"><h2>Dépenses (masrouf)</h2>${exl}<div class="row" style="margin-top:10px"><button class="btn ghost" id="exN" style="flex:1 1 120px">Avance Nour</button><button class="btn ghost" id="exR" style="flex:1 1 120px">Avance Ramzi</button></div><div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="exL" placeholder="Schat, gaz, pain…" style="flex:2;min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><input id="exA" inputmode="decimal" placeholder="Prix" style="flex:1;min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn go" id="exAdd" style="flex:none">+</button></div></div>
  <div class="row"><button class="btn ghost" id="bCopy" ${state.sales.length||state.expenses.length?'':'disabled'}>Copier le rapport</button><button class="btn ghost" id="bUndo" ${state.sales.length?'':'disabled'}>Annuler dernière vente</button><button class="btn danger" id="bClose" ${state.sales.length||state.expenses.length?'':'disabled'}>Clôturer le service</button></div>${conf}
  <p class="note">Tout est gardé automatiquement. Le rapport copié se colle dans WhatsApp.</p>
`;
  document.querySelectorAll('[data-igd]').forEach(d=>d.ontoggle=()=>{igOpen[d.dataset.igd]=d.open});
  {let armed=null;document.querySelectorAll('[data-ig-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.igDel;if(armed!==id){armed=id;b.textContent="Appuie encore pour confirmer";return}state.ings=state.ings.filter(x=>x.id!==id);save();render();toast("Ingrédient supprimé")})}
  document.querySelectorAll('[data-igx]').forEach(d=>d.ontoggle=()=>{igOpen['x'+d.dataset.igx]=d.open});
  document.querySelectorAll('[data-ig-yield]').forEach(i=>i.onchange=()=>{const g=state.ings.find(x=>x.id===i.dataset.igYield),v=parseFloat(i.value.replace(",","."));if(v>0&&v<=300){g.yield=v;save();toast("Enregistré")}else toast("Rendement entre 1 et 300")});
  document.querySelectorAll('[data-ig-ba],[data-ig-bq]').forEach(i=>i.onchange=()=>{const id=i.dataset.igBa||i.dataset.igBq,g=state.ings.find(x=>x.id===id),pf=x=>parseFloat((x||"").replace(",","."));const A=pf(document.querySelector('[data-ig-ba="'+id+'"]').value),Q=pf(document.querySelector('[data-ig-bq="'+id+'"]').value);if(A>0&&Q>0){g.buy={amt:A,qty:g.pc?Q:Q*1000};save();toast("Achat auto enregistré");render()}else if(!(A>0)&&!(Q>0)){delete g.buy;save();render()}});
  document.querySelectorAll('[data-ige-save]').forEach(b=>b.onclick=()=>{const id=b.dataset.igeSave,g=state.ings.find(x=>x.id===id);if(!g)return;
    const F=k=>{const i=document.querySelector('[data-igf="'+id+':'+k+'"]');return i?i.value:null},P=k=>{const v=F(k);if(v==null||v.trim()==="")return null;const n=parseFloat(v.replace(",","."));return isNaN(n)?NaN:n};
    const nm=(F("name")||"").trim();if(nm)g.name=nm;
    const pr=P("price");if(pr!=null&&pr>=0)g.price=pr;else if(F("price")!=null&&F("price").trim()==="")delete g.price;
    const pw=P("pcw");if(pw>0)g.pcw=pw;const un=P("unit");if(un>0)g.unit=un;const yl=P("yield");if(yl>0&&yl<=300)g.yield=yl;
    const ba=P("ba"),bq=P("bq");if(ba>0&&bq>0)g.buy={amt:ba,qty:g.pc?bq:bq*1000};else if(ba==null&&bq==null)delete g.buy;
    const al=P("alert");if(al>0)g.alert=al;else if(F("alert")!=null&&F("alert").trim()==="")delete g.alert;
    igOpen["x"+id]=true;save();render();toast("Modifications enregistrées")});
  document.querySelectorAll('[data-ig-al]').forEach(i=>i.onchange=()=>{const g=state.ings.find(x=>x.id===i.dataset.igAl),v=parseFloat((i.value||"0").replace(",","."));if(v>0)g.alert=v;else delete g.alert;save();toast("Alerte enregistrée");render()});
  document.querySelectorAll('[data-ig-price]').forEach(i=>i.onchange=()=>{const g=state.ings.find(x=>x.id===i.dataset.igPrice),v=parseFloat((i.value||"0").replace(",","."));if(v>=0){g.price=v;save();toast("Prix enregistré");render()}});
  document.querySelectorAll('[data-ig-unit]').forEach(i=>i.onchange=()=>{const g=state.ings.find(x=>x.id===i.dataset.igUnit),v=parseFloat(i.value.replace(",","."));if(v>0){g.unit=v;save();toast("Enregistré")}});
  document.querySelectorAll('[data-ig-set]').forEach(b=>b.onclick=()=>{const g=state.ings.find(x=>x.id===b.dataset.igSet),v=parseFloat(document.querySelector('[data-ig-st="'+g.id+'"]').value.replace(",","."));if(!(v>=0)){toast("Écris le stock en grammes");return}g.stock=v;g.base=ingTotal(g);g.bought=0;save();render();toast("Stock enregistré")});
  document.querySelectorAll('[data-ig-rec]').forEach(i=>i.onchange=()=>{const g=state.ings.find(x=>x.id===i.dataset.igRec),v=parseFloat(i.value.replace(",","."));if(v>=0){const before=ingLeft(g);g.rec[i.dataset.k]=v;if(before!=null)g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-before);save();toast("Enregistré");const d=i.closest("details");render();}});
  $("#igAdd").onclick=()=>{const n=$("#igNew").value.trim();if(!n)return;{const id="i"+Date.now();state.ings.push({id,name:n,stock:null,base:0,rec:{},yield:100,unit:1000});igOpen[id]=true}save();render()};
  if(state.lastRep){$("#lrCopy").onclick=()=>copyTxt(state.lastRep);$("#lrClose").onclick=()=>{state.lastRep=null;save();render()}}
  $("#smTime").onclick=()=>{svcMode="time";render()};$("#smItem").onclick=()=>{svcMode="item";render()};
  $("#svcDate").onchange=e=>{if(e.target.value){state.date=e.target.value;state.dateSet=true;save()}};
  $("#exAdd").onclick=addExpense;$("#exN").onclick=()=>{$("#exL").value="Nour";$("#exA").focus()};$("#exR").onclick=()=>{$("#exL").value="Ramzi";$("#exA").focus()};
  document.querySelectorAll('[data-xd]').forEach(b=>b.onclick=()=>{ingUndo(state.expenses[+b.dataset.xd]);state.expenses.splice(+b.dataset.xd,1);save();render()});
  $("#bCopy").onclick=()=>copyTxt(reportText(a,state.date,state.start,Date.now(),state.expenses));
  $("#bUndo").onclick=undoLast;
  document.querySelectorAll('[data-xs]').forEach(bt=>bt.onclick=e=>{e.stopPropagation();const sv=state.sales.find(x=>String(x.id)===bt.dataset.xs);if(!sv)return;const li=+bt.dataset.xl,l=sv.lines[li];if(!l)return;
    logAct("Article annulé",label(l.c,l.n,l.s),l.p||0);sv.total=Math.max(0,(sv.total||0)-(l.p||0));
    if(l.fr&&l.frq>0){const per=l.fr.length/l.frq;l.fr.splice(l.fr.length-per,per);l.frq--}
    if(l.scl&&l.scl.length)l.scl.pop();
    if(l.q>1)l.q--;else sv.lines.splice(li,1);
    if(!sv.lines.length)state.sales=state.sales.filter(x=>x!==sv);
    save();render();toast("Article annulé")});
  $("#bClose").onclick=()=>{confirming=true;render()};
  if(confirming){$("#cYes").onclick=closeService;$("#cNo").onclick=()=>{confirming=null;render()}}
}

function parseOrder(txt){
  const idx={};MENU.forEach(m=>m.items.forEach(it=>it.s.forEach(([sz,p])=>{idx[label(m.c,it.n,sz)]={c:m.c,n:it.n,s:sz,p}})));
  const g=k=>{const m=txt.match(new RegExp("^\\s*"+k+"\\s*:\\s*(.*)$","mi"));return m?m[1].trim():""};
  const lines=[];let bad=0;
  txt.split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*(\d+)\s*[×xX]\s*(.+?)\s*(?:\[(.*?)\])?\s*=\s*([\d.,]+)\s*DT/);if(!m)return;
    const q=+m[1],lb=m[2].trim(),opt=(m[3]||"").trim(),amt=parseFloat(m[4].replace(",","."));const h=idx[lb];
    if(!(q>=1&&q<=50)||!(amt>0&&amt<=1000)){bad++;return}
    const o=opt?{opt}:{};
    if(h){const u=amt/q,pr=promoP(h.c,h.n,h.s,h.p),okP=Math.abs(u-pr)<0.01,p=okP?pr:Math.max(h.p,u);lines.push(Object.assign({c:h.c,n:h.n,s:h.s,p,q},(!okP&&Math.abs(u-h.p)>0.01)?{warn:"Prix du message "+fmt(u)+" · menu "+fmt(h.p)}:{},o))}
    else lines.push(Object.assign({c:"Autre",n:lb,s:"",p:amt/q,q,warn:"Article inconnu : vérifie le prix"},o))});
  if(!lines.length)return null;
  return{id:Date.now(),ts:Date.now(),nom:g("Nom"),tel:g("T[ée]l"),mode:g("Mode"),adr:g("Adresse"),rem:g("Remarque"),lines,bad};
}
function renderOrd(){
  const m=$("#main");
  const list=state.orders.length?state.orders.map((o,i)=>{
    const tot=o.lines.reduce((a,l)=>a+l.p*l.q,0);const liv=/livraison/i.test(o.mode);
    return `<div class="card"><h2>${esc(o.nom||"Client")} · ${esc(o.mode||"")}</h2>${o.bad?`<p class="note" style="color:var(--red)">⚠ ${o.bad} ligne(s) ignorée(s) (quantité ou prix invalide) : vérifie avec le client.</p>`:''}
    <div class="line"><div class="nm">Téléphone<small>${esc(o.tel)}</small></div><div class="amt"><a href="tel:${esc(o.tel.replace(/\s/g,''))}" style="color:var(--green)">Appeler</a></div></div>
    ${liv?`<div class="line"><div class="nm">Adresse<small>${esc(o.adr)}</small></div></div>`:''}
    ${o.rem?`<div class="line"><div class="nm">Remarque<small>${esc(o.rem)}</small></div></div>`:''}
    ${o.lines.map(l=>`<div class="line"><div class="nm">${esc(label(l.c,l.n,l.s))}${l.opt?`<small>${esc(l.opt)}</small>`:''}${l.warn?`<small style="color:var(--red)">⚠ ${esc(l.warn)}</small>`:''}${needS(l.c)&&!/Sauces?\s*:/i.test(l.opt||'')?`<small style="color:var(--red)">⚠ Sauces non précisées : rien ne sera déduit</small>`:''}</div><div class="qty"><span>× ${l.q}</span></div><div class="amt">${fmt(l.p*l.q)}</div></div>`).join('')}
    ${liv?`<div class="line"><div class="nm">Frais de livraison</div><input data-fee="${i}" inputmode="decimal" placeholder="0" value="${esc(o.fee||'')}" style="width:90px;font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);text-align:right"></div>`:''}
    <div class="line"><div class="nm"><b>Total articles</b></div><div class="amt" style="color:var(--pr)">${fmt(tot)}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn go" data-ok="${i}">Confirmer et encaisser</button><button class="btn ghost" data-no="${i}">Refuser</button></div></div>`}).join(''):`<div class="empty">Aucune commande en attente.</div>`;
  m.innerHTML=`<div class="card"><h2>Nouvelle commande WhatsApp</h2><p class="note" style="margin:0 0 8px">Copie le message reçu sur WhatsApp, colle-le ici, puis appelle le client pour confirmer.</p><textarea id="oTxt" rows="5" placeholder="Colle ici le message de commande…" style="width:100%;font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="oRead">Lire la commande</button></div></div>${list}`;
  $("#oRead").onclick=()=>{const o=parseOrder($("#oTxt").value);if(!o){toast("Commande non reconnue");return}state.orders.push(o);save();render();toast("Commande ajoutée")};
  m.querySelectorAll('[data-fee]').forEach(inp=>inp.oninput=()=>{state.orders[+inp.dataset.fee].fee=inp.value;lsSet()});
  m.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>{{const oo=state.orders[+b.dataset.no];if(oo)logAct("Commande refusée",oo.nom||"Client",0)}state.orders.splice(+b.dataset.no,1);save();render();toast("Commande refusée")});
  m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{
    const o=state.orders[+b.dataset.ok];const lines=o.lines.slice();const fee=parseFloat((o.fee||"").toString().replace(",","."));
    lines.forEach((l,i)=>{if(!needF(l.c)||!l.opt)return;const mm=l.opt.match(/Fromage\s*:\s*([^|\]]+)/i);if(!mm)return;const v=mm[1].trim();let list=null;
      if(/4\s*fromages/i.test(v))list=DB4;else{const f=FROM_CH.find(x=>normS(x)===normS(v));if(f)list=[f]}
      if(list){const fr=[];for(let j=0;j<l.q;j++)fr.push(...list);lines[i]=Object.assign({},l,{fr,frq:l.q})}});
    lines.forEach((l,i)=>{if(!needS(l.c)||!l.opt)return;const mm=l.opt.match(/Sauces?\s*:\s*([^|\]]+)/i);if(!mm)return;const ks=[];mm[1].split(/[,+;\/&]|\bet\b/i).forEach(w=>{const x=normS(w).replace(/\s+/g,"");if(!x)return;const k=SAUCES.find(s=>{const y=normS(s).replace(/\s+/g,"");return y===x||y.replace("sauce","")===x})||(/^mayo(nn?aise)?$/.test(x)?"Mayonaisse":null);if(k&&ks.length<3)ks.push(k)});
      if(ks.length){const scl=[];for(let j=0;j<l.q;j++)scl.push(ks.slice());lines[i]=Object.assign({},lines[i],{scl})}});
    if(fee>0)lines.push({c:"Livraison",n:"Frais de livraison",s:"",p:fee,q:1});
    const total=lines.reduce((a,l)=>a+l.p*l.q,0);
    state.sales.push({id:Date.now(),ts:Date.now(),lines,total,client:{nom:o.nom,tel:o.tel,mode:o.mode,adr:o.adr}});
    state.orders.splice(+b.dataset.ok,1);save();render();toast("Commande encaissée : "+fmt(total));});
}

const fmtI=(g,v)=>g.pc?(Math.round(v*10)/10)+" pcs":fmtG(v);
const invCost=(g,d)=>{const p=ingPrice(g);return p!=null?d*p:null};
function invText(iv){
  let t="DEL BOSCO · Inventaire du "+new Date(iv.ts).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+"\n\n";
  iv.rows.forEach(r=>{t+=r.n+" : théorique "+(r.th==null?"—":fmtI({pc:r.pc},r.th))+" · compté "+fmtI({pc:r.pc},r.real)+(r.th==null?"":" · écart "+(r.d>0?"+":"")+fmtI({pc:r.pc},r.d)+(r.c!=null?" ("+(r.c>0?"+":"")+fmt(Math.round(r.c*100)/100)+")":""))+"\n"});
  t+="\nÉCART TOTAL : "+fmt(Math.round(iv.tot*100)/100)+"\n(négatif = manque / perte)";return t;
}
function avgDaily(g){const H=state.history.slice(0,7);if(!H.length)return 0;return H.reduce((a,h)=>a+ingUse(g,h.rows||[]),0)/H.length}
function minStock(g){
  if(g.pc)return 5;
  if(CHEESES.includes(g.name))return 5*portionOf(g);
  const v=Object.values(g.rec||{}).filter(x=>x>0).sort((a,b)=>a-b);if(!v.length)return 0;
  return 5*v[Math.floor(v.length/2)];
}
function lowStock(){
  const out=[];(state.ings||[]).forEach(g=>{const left=ingLeft(g);if(left==null)return;const av=avgDaily(g),thr=g.alert>0?g.alert:Math.max(av,minStock(g));if(!(thr>0)||(!(av>0)&&!(g.alert>0)))return;if(left<=thr)out.push({g,left,thr,days:av>0?left/av:null})});
  return out.sort((a,b)=>(a.days==null?99:a.days)-(b.days==null?99:b.days));
}
function lowHtml(L){return L.map(x=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0"><b>${esc(x.g.name)}</b><span>${x.left<=0?'<b>fini</b>':fmtI(x.g,x.left)+(x.days!=null?' · ≈ '+(Math.round(x.days*10)/10).toString().replace('.',',')+' j':'')}</span></div>`).join('')}
function consoAlerts(){
  const rows=aggregate(state.sales).rows;if(!rows.length)return [];
  return (state.ings||[]).map(g=>{const u=ingUse(g,rows),av=avgDaily(g);return {g,u,av}}).filter(x=>x.av>0&&x.u>=1.3*x.av&&x.u>=(x.g.pc?2:300)).sort((a,b)=>b.u/b.av-a.u/a.av);
}
function injectLow(){
  const L=lowStock(),bd=$("#iBadge");if(bd){bd.hidden=!L.length;bd.textContent=L.length}
  if(typeof LIGHT!=="undefined"&&LIGHT){document.querySelectorAll("#lowBar").forEach(e=>e.remove());return}
  if(!(view==="sale"||view==="svc"))return;
  const m=$("#main"),adds=[];
  const go=()=>{view="inv";render();window.scrollTo(0,0)};
  const C=consoAlerts();
  if(C.length){const d=document.createElement('div');d.className='card';d.style.cssText="border:2px solid var(--gold,#c9a227);cursor:pointer";
    d.innerHTML=`<div style="font-weight:800;margin-bottom:4px">📊 Grosse consommation aujourd'hui</div>${C.slice(0,5).map(x=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0"><b>${esc(x.g.name)}</b><span>${fmtI(x.g,x.u)} · moyenne ${fmtI(x.g,x.av)}</span></div>`).join('')}<small style="color:var(--mut)">Vérifie le stock réel et la fiche technique · touche pour ouvrir l'inventaire</small>`;d.onclick=go;adds.push(d)}
  const li=(state.invs||[])[0],dd=li?(Date.now()-li.ts)/864e5:null;
  if(state.history.length&&(dd==null||dd>=2)){const d=document.createElement('div');d.className='card';d.style.cssText="border:2px solid var(--line);cursor:pointer";
    d.innerHTML=`<div style="font-weight:800">📋 Inventaire à faire</div><small style="color:var(--mut)">${dd==null?'Aucun inventaire fait':'Dernier inventaire il y a '+Math.floor(dd)+' jours'} · compte le stock réel pour corriger les quantités</small>`;d.onclick=go;adds.push(d)}
  if(L.length){const d=document.createElement('div');d.className='card';d.id="lowBar";d.style.cssText="border:2px solid var(--red);cursor:pointer";
    d.innerHTML=`<div style="color:var(--red);font-weight:800;margin-bottom:4px">⚠ Stock bas : à acheter ou préparer (${L.length})</div>${lowHtml(L.slice(0,6))}${L.length>6?`<small style="color:var(--mut)">+ ${L.length-6} autres · touche pour tout voir</small>`:'<small style="color:var(--mut)">Touche pour ouvrir l\'inventaire</small>'}`;d.onclick=go;adds.push(d)}
  adds.reverse().forEach(d=>m.insertBefore(d,m.firstChild));
}