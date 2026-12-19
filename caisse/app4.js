
function renderPrep(){
  ensureIngs();
  const P=(state.ings||[]).filter(g=>g.prep),R=x=>Math.round(x*100)/100;
  const sty="font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)";
  const hm=ts=>new Date(ts).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const cards=P.map(g=>{const left=ingLeft(g),pp=ingPrice(g);
    const rec=g.prepRec?Object.entries(g.prepRec).map(([id,q])=>({r:state.ings.find(x=>x.id===id),q})).filter(x=>x.r):[];
    const batch=rec.reduce((a,x)=>a+x.q,0)||g.batch||0;
    return `<div class="card"><h2>${esc(g.name)}</h2>
    <div class="line"><div class="nm">Stock</div><b style="color:${left!=null&&left<0?'var(--red)':'inherit'}">${left==null?'?':fmtQ(g,left)}</b></div>
    ${pp!=null?`<small style="display:block;color:var(--mut);margin:4px 0">Coût : ${fmt(R(pp*1000))} / kg</small>`:''}
    ${(rec.length||batch>0)?`<p class="note" style="margin:8px 0 4px">1 préparation = ${batch} g${rec.length?' :':''}</p>${rec.map(x=>`<small style="display:block;color:var(--mut)">${x.q} g ${esc(x.r.name)} · reste ${ingLeft(x.r)==null?'?':fmtQ(x.r,ingLeft(x.r))}</small>`).join('')}
    <div class="row" style="margin-top:8px"><input data-pn="${g.id}" inputmode="decimal" value="1" style="${sty};width:70px;text-align:center"><button class="btn" data-pg="${g.id}">Préparer</button></div>`:''}
    <div class="row" style="margin-top:8px"><input data-ps="${g.id}" inputmode="decimal" placeholder="Stock en g (ex: 1500)" style="${sty};flex:1 1 120px"><button class="btn ghost" data-pst="${g.id}">Définir le stock</button></div></div>`}).join('');
  const lg=(state.preps||[]).slice(0,6);
  $("#main").innerHTML=`<div class="card"><h2>Préparation</h2><p class="note" style="margin:0">Pâte et sauces. Les fiches techniques consomment ces préparations directement. "Préparer" retire les ingrédients de base du stock et ajoute la sauce au stock.</p></div>`+cards+(lg.length?`<div class="card"><h2>Dernières préparations</h2>${lg.map(x=>{const g=state.ings.find(y=>y.id===x.id);return `<small style="display:block;color:var(--mut)">${hm(x.ts)} · ${g?esc(g.name):'?'} · ${x.n} × (${x.grams/x.n} g)</small>`}).join('')}</div>`:'');
  document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{const g=state.ings.find(x=>x.id===b.dataset.pg),n=parseFloat((document.querySelector('[data-pn="'+g.id+'"]').value||"").replace(",","."));if(!(n>0)){toast("Écris le nombre");return}
    const rec=Object.entries(g.prepRec||{}).map(([id,q])=>({r:state.ings.find(x=>x.id===id),q})).filter(x=>x.r),batch=rec.reduce((a,x)=>a+x.q,0)||g.batch||0;
    rec.forEach(x=>{if(ingLeft(x.r)!=null)x.r.bought=(x.r.bought||0)-x.q*n});
    if(g.stock==null&&!g.bought){g.stock=0;g.base=ingTotal(g);g.bought=0}
    g.bought=(g.bought||0)+batch*n;state.preps=[{ts:Date.now(),id:g.id,n,grams:batch*n}].concat(state.preps||[]).slice(0,100);save();render();toast(g.name+" préparée")});
  document.querySelectorAll('[data-pst]').forEach(b=>b.onclick=()=>{const g=state.ings.find(x=>x.id===b.dataset.pst),v=parseFloat((document.querySelector('[data-ps="'+g.id+'"]').value||"").replace(",","."));if(!(v>=0)){toast("Écris la quantité");return}g.stock=v;g.base=ingTotal(g);g.bought=0;save();render();toast("Stock enregistré")});
}
let ficOpen={};
function renderFic(){
  ensureIngs();const ings=state.ings||[];
  const inp="font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);width:84px;text-align:right";
  const priceCard=`<div class="card"><h2>Prix d'achat</h2><p class="note" style="margin:0 0 6px">Modifie le prix, tous les coûts se recalculent.</p>${ings.map(g=>`<div class="line"><div class="nm">${esc(g.name)}<small style="display:block;color:var(--mut)">DT ${g.pc?'par pièce':'par kg'}</small></div><input data-fp="${g.id}" inputmode="decimal" value="${g.price>0?g.price:(ingPrice(g)!=null?Math.round(ingPrice(g)*(g.pc?1:1000)*(g.pc?1:(g.yield||100)/100)*100)/100:'')}" placeholder="?" style="${inp}"></div>`).join('')}</div>`;
  const R=x=>Math.round(x*100)/100,pct=x=>Math.round(x*100)+"%";
  const cards=MENU.map(m=>`<div class="card"><h2>${esc(m.c)}</h2>${m.items.map(it=>it.s.map(([sz,pr])=>{
    const k=keyOf(m.c,it.n,sz),lab=label(m.c,it.n,sz);
    const parts=ings.filter(g=>g.rec&&g.rec[k]>0).map(g=>{const q=g.rec[k],p=ingPrice(g);return {g,q,c:p!=null?q*p:0}});
    const sx=needF(m.c)?sauceCost():0,cost=parts.reduce((a,x)=>a+x.c,0)+sx,r=pr>0?cost/pr:0,col=r>.5?'var(--red)':r>.4?'#c77d00':'inherit';
    const free=ings.filter(g=>!(g.rec&&g.rec[k]>0));
    return `<details data-fx="${esc(k)}" ${ficOpen[k]?"open":""} style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;display:flex;justify-content:space-between;gap:8px"><b>${esc(lab)}</b><span style="color:${col}">${fmt(pr)} · coût ${fmt(R(cost))} · ${pct(r)}</span></summary>
    ${sx>0?`<div class="line"><div class="nm">3 sauces au choix<small style="display:block;color:var(--mut)">${fmt(R(sx))} (moyenne, ${sauceG()} g chacune)</small></div></div>`:''}${parts.map(x=>`<div class="line"><div class="nm">${esc(x.g.name)}<small style="display:block;color:var(--mut)">${fmt(R(x.c))}</small></div><input data-fq="${x.g.id}" data-k="${esc(k)}" inputmode="decimal" value="${Math.round(x.q*100)/100}" style="${inp}"><span>${x.g.pc?'pcs':'g'}</span></div>`).join('')||'<small style="color:var(--mut)">Aucun ingrédient</small>'}
    <div class="row" style="margin-top:8px"><select data-fa="${esc(k)}" style="flex:2 1 120px;font:inherit;padding:9px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)">${[['Préparations',free.filter(g=>g.prep)],['Ingrédients',free.filter(g=>!g.prep)]].map(([l,a])=>a.length?`<optgroup label="${l}">${a.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</optgroup>`:'').join('')}</select><input data-fn="${esc(k)}" inputmode="decimal" placeholder="g / pcs" style="${inp}"><button class="btn ghost" data-fg="${esc(k)}">Ajouter</button></div></details>`}).join('')).join('')}</div>`).join('');
  const sty="font:inherit;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)";
  const addCard=`<div class="card"><h2>➕ Nouvel ingrédient</h2><p class="note" style="margin:0 0 8px">Crée-le ici (ex: Pâte à pizza, Olives tranchées, Piment de cayenne), puis ajoute-le aux articles dans les fiches ci-dessous.</p><div style="display:grid;gap:8px"><input id="fnN" list="fnL" placeholder="Nom" style="${sty}"><datalist id="fnL"><option value="Pâte à pizza"><option value="Olives tranchées"><option value="Piment de cayenne"></datalist><select id="fnU" style="${sty}"><option value="g">Au poids (g)</option><option value="p">À la pièce</option></select><input id="fnP" inputmode="decimal" placeholder="Prix d'achat DT (par kg ou par pièce), peut rester vide" style="${sty}"><button class="btn" id="fnGo">Créer l'ingrédient</button></div></div>`;
  $("#main").innerHTML=`<div class="card"><h2>Fiches techniques</h2><p class="note" style="margin:0">Pour chaque article : les ingrédients, les quantités, le coût et la marge. Rouge = coût au-dessus de 50% du prix. Vide une quantité pour retirer l'ingrédient.</p></div>`+addCard+priceCard+cards;
  $("#fnGo").onclick=()=>{const n=$("#fnN").value.trim();if(!n){toast("Écris le nom");return}if(ings.some(x=>normS(x.name)===normS(n))){toast("Existe déjà");return}const pc=$("#fnU").value==="p",pr=parseFloat(($("#fnP").value||"").replace(",","."));const g={id:"i"+Date.now(),name:n,stock:null,base:0,rec:{},yield:100,unit:pc?1:1000};if(pc)g.pc=true;if(pr>0)g.price=pr;state.ings.push(g);save();render();toast(n+" créé")};
  document.querySelectorAll('[data-fx]').forEach(d=>d.ontoggle=()=>{ficOpen[d.dataset.fx]=d.open});
  document.querySelectorAll('[data-fp]').forEach(i=>i.onchange=()=>{const g=ings.find(x=>x.id===i.dataset.fp),v=parseFloat((i.value||"").replace(",","."));if(v>=0){g.price=v;save();render();toast("Prix enregistré")}});
  document.querySelectorAll('[data-fq]').forEach(i=>i.onchange=()=>{const g=ings.find(x=>x.id===i.dataset.fq),k=i.dataset.k,v=parseFloat((i.value||"").replace(",","."));const before=ingLeft(g);if(i.value.trim()===""||v===0)delete g.rec[k];else if(v>0)g.rec[k]=v;else return;if(before!=null)g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-before);save();render()});
  document.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>{const k=b.dataset.fg,id=document.querySelector('[data-fa="'+k+'"]').value,v=parseFloat((document.querySelector('[data-fn="'+k+'"]').value||"").replace(",","."));const g=ings.find(x=>x.id===id);if(!g||!(v>0)){toast("Écris la quantité");return}const before=ingLeft(g);g.rec[k]=v;if(before!=null)g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-before);ficOpen[k]=true;save();render()});
}
function invDetail(g){
  const pr=ingPrice(g),cs=u=>pr!=null?' · '+fmt(Math.round(u*pr*100)/100):'',R2=x=>Math.round(x*100)/100,artCost=r=>state.ings.reduce((a,h)=>{const p=ingPrice(h);return a+(p!=null?ingUse(h,[r])*p:0)},0),shOf=(r,u)=>{const c=artCost(r);return pr!=null&&c>0?(r.amt||0)*(u*pr)/c:0},sd=(s,u)=>pr!=null&&s>0?' · part vendue '+fmt(R2(s))+' · <b style="color:'+(s-u*pr>=0?'var(--grn,#1a7f37)':'var(--red)')+'">bénéfice '+fmt(R2(s-u*pr))+'</b>':'';
  const fd=d=>new Date(d+"T12:00:00"),dl=d=>fd(d).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
  const mon=d=>{const x=fd(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  const srcs=[];const cur=aggregate(state.sales).rows;if(cur.length)srcs.push({d:state.date||bizDay(),lab:"Service en cours",rows:cur});
  state.history.forEach(h=>{const d=h.date||new Date(h.start).toISOString().slice(0,10);srcs.push({d,lab:dl(d),rows:h.rows||[]})});
  const weeks={};srcs.forEach(sv=>{const items=sv.rows.map(r=>{const u=ingUse(g,[r]);return {r,u,sh:u>0?shOf(r,u):0}}).filter(x=>x.u>0).sort((a,b)=>b.u-a.u);if(!items.length)return;sv.items=items;sv.tot=items.reduce((a,x)=>a+x.u,0);sv.sold=items.reduce((a,x)=>a+x.sh,0);(weeks[mon(sv.d)]=weeks[mon(sv.d)]||[]).push(sv)});
  const ks=Object.keys(weeks).sort().reverse().slice(0,6);if(!ks.length)return '<small style="color:var(--mut)">Aucune consommation enregistrée.</small>';
  const g2=x=>fd(x).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  let all=0,allS=0;srcs.forEach(sv=>{if(sv.tot){all+=sv.tot;allS+=sv.sold}});
  return ks.map(k=>{const L=weeks[k].sort((a,b)=>a.d<b.d?1:-1),wt=L.reduce((a,x)=>a+x.tot,0),ws=L.reduce((a,x)=>a+x.sold,0),e=fd(k);e.setDate(e.getDate()+6);
    return `<div style="margin:10px 0;padding:8px;border-radius:10px;background:var(--chip)"><b>Semaine ${g2(k)} → ${e.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} · total ${fmtI(g,wt)}${cs(wt)}${sd(ws,wt)}</b>${L.map(sv=>`<div style="margin:8px 0"><b>${esc(sv.lab)} · ${fmtI(g,sv.tot)}${cs(sv.tot)}${sd(sv.sold,sv.tot)}</b>${sv.items.map(x=>`<small style="display:block;color:var(--mut)">${x.r.q} × ${esc(label(x.r.c,x.r.n,x.r.s))} → ${fmtI(g,x.u)}${cs(x.u)}${sd(x.sh,x.u)}</small>`).join('')}</div>`).join('')}</div>`}).join('')+`<div style="margin-top:6px"><b>Total depuis le début : ${fmtI(g,all)}${cs(all)}${sd(allS,all)}</b></div><small style="display:block;color:var(--mut);margin-top:6px">Part vendue = prix de l'article partagé entre ses ingrédients, en proportion de leur prix d'achat. Bénéfice = part vendue − prix d'achat de l'ingrédient (avant charges, emballage et livraison).</small>`;
}
function otherCard(){
  const fd=d=>new Date(d+"T12:00:00"),g2=x=>fd(x).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  const mon=d=>{const x=fd(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
  const names=(state.ings||[]).flatMap(g=>[g.name].concat(g.alias||[]).map(sqz)).filter(n=>n.length>=4);
  const inIng=e=>!!e.ing||(!/\+/.test(e.label||"")&&names.some(n=>sqz(e.label||"").includes(n)));
  const srcs=state.history.map(h=>({d:h.date||new Date(h.start).toISOString().slice(0,10),rows:h.rows||[],ex:h.expenses||[]}));
  if(state.sales.length||state.expenses.length)srcs.push({d:state.date||bizDay(),rows:aggregate(state.sales).rows,ex:state.expenses});
  const W={};srcs.forEach(s=>{const k=mon(s.d),w=W[k]=W[k]||{rows:{},q:0,oth:[],ing:[]};
    s.rows.forEach(r=>{const n=label(r.c,r.n,r.s);w.rows[n]=(w.rows[n]||0)+r.q;w.q+=r.q});
    othList(s.ex).forEach(e=>(inIng(e)?w.ing:w.oth).push(e))});
  const ks=Object.keys(W).sort().reverse().slice(0,6);if(!ks.length)return '';
  const R=x=>Math.round(x*100)/100;
  const body=ks.map(k=>{const w=W[k],tot=sumExp(w.oth),per=w.q>0?tot/w.q:0,e=fd(k);e.setDate(e.getDate()+6);
    const items=Object.entries(w.rows).sort((a,b)=>b[1]-a[1]);
    return `<details style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;font-weight:600">Semaine ${g2(k)} → ${e.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} · ${fmt(R(tot))} ÷ ${w.q} articles = ${fmt(R(per))} / article</summary>
    <div style="margin:8px 0"><b>Dépenses hors fiche technique</b>${w.oth.map(x=>`<small style="display:block;color:var(--mut)">${esc(x.label)} : ${fmt(x.amt)}</small>`).join('')||'<small style="display:block;color:var(--mut)">Aucune</small>'}</div>
    <div style="margin:8px 0"><b>Part par article</b>${items.map(([n,q])=>`<small style="display:block;color:var(--mut)">${q} × ${esc(n)} → ${fmt(R(q*per))}</small>`).join('')}</div>
    ${w.ing.length?`<small style="display:block;color:var(--mut)">Déjà comptées dans les ingrédients (non incluses) : ${w.ing.map(x=>esc(x.label)+" "+fmt(x.amt)).join(' · ')}</small>`:''}</details>`}).join('');
  return `<div class="card"><h2>Autres dépenses ÷ articles</h2><p class="note" style="margin:0 0 6px">Dépenses qui ne sont pas dans les fiches techniques (emballage, livraison, gaz, huile…), additionnées par semaine et divisées à parts égales sur tous les articles vendus. Les avances (Nour/Ramzi) et les achats d'ingrédients ne sont pas comptés.</p>${body}</div>`;
}
function renderInv(){
  state.invs=state.invs||[];
  const ings=(state.ings||[]);
  const inp="font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx);width:90px;text-align:right";
  const list=ings.map(g=>{const th=ingLeft(g);return `<div class="line" style="flex-wrap:wrap;gap:6px;align-items:center" data-ivr="${g.id}"><div class="nm" style="flex:1 1 130px"><b>${esc(g.name)}</b><small style="display:block;color:var(--mut);font-size:12px">Théorique : ${th==null?'non défini':fmtI(g,th)}</small>${th==null?'':`<small style="display:block;color:var(--mut);font-size:11px">dernier comptage ${fmtI(g,g.stock||0)} + achats ${fmtI(g,g.bought||0)} − consommation ${fmtI(g,ingTotal(g)-(g.base||0))}</small>`}</div><input data-ivi="${g.id}" inputmode="decimal" placeholder="${g.pc?'pcs':'g'}" style="${inp}"><div data-ive="${g.id}" style="flex:1 1 100%;text-align:right;font-size:13px;color:var(--mut)"></div><details style="flex:1 1 100%"><summary style="cursor:pointer;font-size:13px;color:var(--mut)">Détail de la consommation (par jour et par article)</summary>${invDetail(g)}</details></div>`}).join('');
  const past=state.invs.slice(0,8).map((iv,i)=>`<details style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;font-weight:600">${new Date(iv.ts).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})} · écart <span style="color:${iv.tot<-0.005?'var(--red)':'inherit'}">${fmt(Math.round(iv.tot*100)/100)}</span></summary><pre style="white-space:pre-wrap;font:13px/1.5 inherit;margin:8px 0">${esc(invText(iv))}</pre><button class="btn ghost" data-ivc="${i}">Copier</button></details>`).join('');
  const LW=lowStock();$("#main").innerHTML=(LW.length?`<div class="card" style="border:2px solid var(--red)"><h2 style="color:var(--red)">⚠ Stock bas : à acheter ou préparer</h2>${lowHtml(LW)}</div>`:'')+`<div class="card"><h2>Inventaire</h2><p class="note">Compte ce qui reste vraiment, écris la quantité (g, ou pièces) à côté de chaque ingrédient. Laisse vide ce que tu ne comptes pas. L'écart = compté − théorique (négatif = manque).</p>${list}<div class="confirm" id="ivTot" style="margin-top:10px">Écart total : 0 DT</div><button class="btn" id="ivGo" style="margin-top:10px;width:100%">Valider l'inventaire</button><p class="note" id="ivMsg" hidden></p></div>${otherCard()}${past?`<div class="card"><h2>Inventaires précédents</h2>${past}</div>`:''}`;
  const calc=()=>{let tot=0;ings.forEach(g=>{const i=document.querySelector('[data-ivi="'+g.id+'"]'),e=document.querySelector('[data-ive="'+g.id+'"]');const v=parseFloat((i.value||"").replace(",","."));const th=ingLeft(g);if(!(v>=0)){e.textContent="";return}if(th==null){e.textContent="Pas de stock théorique : sera enregistré tel quel";return}const d=v-th,c=invCost(g,d);if(c!=null)tot+=c;const used=ingTotal(g)-(g.base||0),f=used>0?(used+(th-v))/used:1;const sug=(used>0&&f>0&&Math.abs(f-1)>0.03)?'<div style="margin-top:4px">Consommation réelle ≈ '+fmtI(g,used+(th-v))+' au lieu de '+fmtI(g,used)+' (×'+(Math.round(f*100)/100).toString().replace('.',',')+') : la fiche technique est '+(f>1?'trop basse':'trop haute')+' ou il y a eu de la perte. <button class="btn ghost" data-ivfix="'+g.id+'" data-f="'+f+'" data-v="'+v+'" style="padding:6px 10px">Corriger les gramages</button></div>':'';e.innerHTML='Écart : <b style="color:'+(d<-0.5?'var(--red)':'inherit')+'">'+(d>0?'+':'')+fmtI(g,d)+(c!=null?' · '+(c>0?'+':'')+fmt(Math.round(c*100)/100):' · prix ?')+'</b>'+sug});
    document.querySelectorAll('[data-ivfix]').forEach(b=>{let ar=false;b.onclick=()=>{const g=ings.find(x=>x.id===b.dataset.ivfix),f=parseFloat(b.dataset.f);if(!ar){ar=true;b.textContent="Confirmer : gramages × "+(Math.round(f*100)/100);return}const v0=parseFloat(b.dataset.v);Object.keys(g.rec).forEach(k=>{g.rec[k]=Math.round(g.rec[k]*f*10)/10});g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-v0);save();render();toast("Gramages corrigés")}});$("#ivTot").textContent="Écart total : "+fmt(Math.round(tot*100)/100)};
  document.querySelectorAll('[data-ivi]').forEach(i=>i.oninput=calc);
  document.querySelectorAll('[data-ivc]').forEach(b=>b.onclick=async()=>{const t=invText(state.invs[+b.dataset.ivc]);try{await navigator.clipboard.writeText(t);toast("Copié")}catch(e){toast("Copie impossible")}});
  let armed=false;$("#ivGo").onclick=()=>{const rows=[];let tot=0;ings.forEach(g=>{const v=parseFloat((document.querySelector('[data-ivi="'+g.id+'"]').value||"").replace(",","."));if(!(v>=0))return;const th=ingLeft(g),d=th==null?0:v-th,c=th==null?null:invCost(g,d);if(c!=null)tot+=c;rows.push({id:g.id,n:g.name,pc:!!g.pc,th,real:v,d,c})});
    const m=$("#ivMsg");m.hidden=false;if(!rows.length){m.textContent="Écris au moins une quantité.";return}
    if(!armed){armed=true;m.textContent="Cela remplace le stock de "+rows.length+" ingrédient(s) par les quantités comptées. Appuie encore sur Valider pour confirmer.";return}
    rows.forEach(r=>{const g=ings.find(x=>x.id===r.id);g.stock=r.real;g.base=ingTotal(g);g.bought=0});
    state.invs.unshift({ts:Date.now(),rows:rows.map(({id,...r})=>r),tot});state.invs=state.invs.slice(0,60);save();render();toast("Inventaire enregistré")};
  calc();
}
let buyDays=3;
function buyList(){
  return (state.ings||[]).map(g=>{const av=avgDaily(g);if(!(av>0))return null;const left=ingLeft(g),have=left==null?0:Math.max(0,left),need=Math.max(av*buyDays,minStock(g)),y=(g.yield||100)/100;
    let toBuy=Math.max(0,need-have);if(!(toBuy>0))return {g,av,left,toBuy:0,raw:0,cost:0,days:have/av};
    let raw=toBuy/y;raw=g.pc?Math.ceil(raw):Math.ceil(raw/100)*100;const cost=ingPrice(g)!=null?raw*y*ingPrice(g):null;
    return {g,av,left,toBuy,raw,cost,days:have/av}}).filter(Boolean).sort((a,b)=>a.days-b.days);
}
function buyText(L){let t="DEL BOSCO · Liste d'achat ("+buyDays+" jour"+(buyDays>1?"s":"")+")\n\n";let tot=0;
  L.filter(x=>x.raw>0).forEach(x=>{t+=x.g.name+" : "+fmtI(x.g,x.raw)+(x.g.yield&&x.g.yield<100?" (cru)":"")+(x.cost!=null?" · ≈ "+fmt(Math.round(x.cost*100)/100):"")+"\n";if(x.cost!=null)tot+=x.cost});
  return t+"\nTOTAL ≈ "+fmt(Math.round(tot*100)/100)}
function renderBuy(){
  const L=buyList(),B=L.filter(x=>x.raw>0),OK=L.filter(x=>!(x.raw>0));let tot=0;B.forEach(x=>{if(x.cost!=null)tot+=x.cost});
  const row=x=>`<div class="line" style="align-items:flex-start;gap:8px"><div class="nm" style="flex:1"><b>${esc(x.g.name)}</b><small style="display:block;color:var(--mut);font-size:12px">Conso ≈ ${fmtI(x.g,x.av)}/jour · stock ${x.left==null?'?':fmtI(x.g,x.left)} (${x.left==null?'?':(Math.round(x.days*10)/10).toString().replace('.',',')+' j'})</small></div><div style="text-align:right"><b>${x.raw>0?fmtI(x.g,x.raw)+(x.g.yield&&x.g.yield<100?' <small>(cru)</small>':''):'OK'}</b>${x.cost!=null&&x.raw>0?`<small style="display:block;color:var(--mut)">≈ ${fmt(Math.round(x.cost*100)/100)}</small>`:''}</div></div>`;
  $("#main").innerHTML=`<div class="card"><h2>Achat</h2><p class="note">Liste calculée avec la consommation moyenne par jour (7 derniers services) et le stock actuel. Pour combien de jours veux-tu acheter ?</p><div class="tabs" style="margin-bottom:10px">${[1,2,3,5,7].map(d=>`<button data-bd="${d}" aria-pressed="${d===buyDays}">${d} j</button>`).join('')}</div>${B.length?B.map(row).join(''):'<div class="empty">Rien à acheter : le stock suffit.</div>'}<div class="confirm" style="margin-top:10px"><b>Total estimé : ${fmt(Math.round(tot*100)/100)}</b></div><button class="btn" id="buyCp" style="margin-top:10px;width:100%">Copier la liste</button></div>${OK.length?`<div class="card"><details><summary style="cursor:pointer;font-weight:700">Stock suffisant (${OK.length})</summary>${OK.map(row).join('')}</details></div>`:''}`;
  document.querySelectorAll('[data-bd]').forEach(b=>b.onclick=()=>{buyDays=+b.dataset.bd;render()});
  $("#buyCp").onclick=async()=>{try{await navigator.clipboard.writeText(buyText(L));toast("Liste copiée")}catch(e){toast("Copie impossible")}};
}
const PCTS=[0,5,10,15,20,25,30,40,50];
function setPromo(k,d){const o=promoOn();if(d>0)o[k]=d;else delete o[k];state.promoDate=bizDay()}
function renderPromo(){
  const o=promoOn(),m=$("#main");
  const cats=MENU.filter(c=>c.c!=="Suppléments"&&c.c!=="Boissons").map(c=>{
    const rows=[];c.items.forEach(it=>it.s.forEach(([sz,p])=>{const k=keyOf(c.c,it.n,sz),d=o[k]||0,pp=promoP(c.c,it.n,sz,p);
      rows.push(`<div class="line"><div class="nm">${esc(label(c.c,it.n,sz))}<small>${d?`<s>${fmt(p)}</s> → <b>${fmt(pp)}</b>`:fmt(p)}</small></div><select data-pk="${esc(k)}" style="font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)">${PCTS.map(x=>`<option value="${x}" ${x===d?'selected':''}>${x?'−'+x+'%':'Aucune'}</option>`).join('')}</select></div>`)}));
    return `<div class="card"><h2>${esc(c.c)}</h2><div class="row" style="margin-bottom:6px;align-items:center"><span class="note" style="margin:0">Toute la catégorie :</span><select data-pc="${esc(c.c)}" style="font:inherit;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><option value="">—</option>${PCTS.map(x=>`<option value="${x}">${x?'−'+x+'%':'Aucune'}</option>`).join('')}</select></div>${rows.join('')}</div>`}).join('');
  m.innerHTML=`<div class="card"><h2>Promos du jour</h2><p class="note">Choisis le pourcentage par produit. Le client voit l'ancien prix barré et le nouveau prix sur la plateforme, et la caisse calcule automatiquement. Les promos s'effacent toute seules le jour suivant.</p><p class="note">${outSt.on?'Plateforme : synchronisation active.':'⚠ Active d\'abord « rupture auto » (bouton en bas à gauche) pour envoyer les promos à la plateforme.'}</p><div class="row"><button class="btn ghost" id="prClr">Effacer toutes les promos</button></div></div>${cats}`;
  m.querySelectorAll('[data-pk]').forEach(s=>s.onchange=()=>{setPromo(s.dataset.pk,+s.value);save();render();syncOut(false)});
  m.querySelectorAll('[data-pc]').forEach(s=>s.onchange=()=>{if(s.value==="")return;const c=MENU.find(x=>x.c===s.dataset.pc);c.items.forEach(it=>it.s.forEach(([sz])=>setPromo(keyOf(c.c,it.n,sz),+s.value)));save();render();syncOut(false)});
  $("#prClr").onclick=()=>{state.promos={};state.promoDate=bizDay();save();render();syncOut(false);toast("Promos effacées")};
}
const pad2=n=>String(n).padStart(2,"0"),isoD=x=>x.getFullYear()+"-"+pad2(x.getMonth()+1)+"-"+pad2(x.getDate());
function ensurePlan(){if(!state.plan||state.plan.v!==3){state.plan={v:3,start:"2026-12-05",items:[{id:"r1",n:"Dhmad",a:450,d:10,due:"2026-12-10"},{id:"r2",n:"3ers Rayen",a:300,d:28,due:"2026-12-28"},{id:"r3",n:"Crédit Naima",a:300,d:29,due:"2026-12-29"},{id:"r4",n:"Crédit Kamel",a:300,d:1,due:"2027-01-01"},{id:"r5",n:"Louer studio",a:350,d:6,due:"2027-01-06"},{id:"r6",n:"Louer Del Bosco",a:900,d:5,due:"2027-01-05"}]};save()}return state.plan}
function planDue(S,d){const s=new Date(S+"T12:00:00");const mk=mm=>{const t=new Date(s.getFullYear(),mm,1,12);const dim=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();return new Date(t.getFullYear(),t.getMonth(),Math.min(d,dim),12)};let x=mk(s.getMonth());if(x<=s)x=mk(s.getMonth()+1);return isoD(x)}
function renderPlan(){
  const P=ensurePlan(),g=state.goal,today=todayStr(),toD=x=>new Date(x+"T12:00:00"),dd=(x,y)=>Math.round((toD(y)-toD(x))/86400000);
  const base=today>P.start?today:P.start;
  const saved=g.entries.filter(e=>e.date>=P.start).reduce((a,e)=>a+e.amt,0);
  let pool=Math.max(0,saved);
  const its=P.items.map(it=>{const due=it.due||planDue(P.start,it.d),cov=Math.min(it.a,pool);pool-=cov;return{it,due,cov,rest:it.a-cov}});
  const tot=P.items.reduce((a,i)=>a+i.a,0),restT=its.reduce((a,x)=>a+x.rest,0);
  const byDue=its.slice().sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0);let cum=0,need=0;
  byDue.forEach(x=>{cum+=x.rest;if(cum>0)need=Math.max(need,cum/Math.max(1,dd(base,x.due)))});
  const sh=x=>toD(x).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),f=n=>fmt(Math.round(n*10)/10);
  const inp="font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);min-width:0";
  const rows=its.map((x,i)=>`<div class="line"><div class="nm"><b>${i+1}. ${esc(x.it.n)}</b><small>${sh(x.due)} · ${Math.max(0,dd(today,x.due))} j · ${x.rest<=0?'✅ couvert':'reste '+f(x.rest)}</small></div><div class="amt">${fmt(x.it.a)}</div><div class="qty"><button data-pu="${i}" aria-label="Monter">↑</button><button data-px="${i}" aria-label="Supprimer">×</button></div></div>`).join('');
  $("#main").insertAdjacentHTML("afterbegin",`<div class="card" style="border:2px solid var(--green)"><h2>Plan du mois</h2><p class="note" style="margin:0 0 8px">Priorité 1 = payé en premier. L'argent mis de côté depuis la date de début remplit les priorités dans l'ordre.</p>
  <div class="stats" style="margin-bottom:10px"><div class="stat"><span>Total à payer</span><b style="font-size:20px">${fmt(tot)}</b></div><div class="stat"><span>Mis de côté</span><b style="font-size:20px;color:var(--green)">${fmt(Math.max(0,saved))}</b></div><div class="stat"><span>Reste</span><b style="font-size:20px;color:var(--red)">${fmt(restT)}</b></div><div class="stat m"><span>À mettre de côté par jour</span><b style="font-size:20px">${need>0?fmt(Math.ceil(need*10)/10):'0 DT'}</b></div></div>
  <p class="note" style="margin:0 0 6px">Début ${esc(dayLabel(P.start))} · dernière échéance ${esc(sh(byDue.length?byDue[byDue.length-1].due:P.start))}</p>${rows}
  <div class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="plN" placeholder="Nom" style="flex:2;${inp}"><input id="plA" inputmode="decimal" placeholder="DT" style="flex:1;${inp}"><input id="plD" inputmode="numeric" placeholder="Jour" style="flex:1;${inp}"><button class="btn go" id="plAdd" style="flex:none">+</button></div>
  <label class="note" for="plS" style="display:block;margin-top:10px">Date de début</label><input type="date" id="plS" value="${P.start}" style="width:100%;${inp}">
  <div class="row" style="margin-top:10px"><button class="btn ghost" id="plNew">Nouveau mois (début demain)</button></div></div>`);
  document.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pu;if(i>0){const t=P.items[i];P.items[i]=P.items[i-1];P.items[i-1]=t;save();render()}});
  document.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{P.items.splice(+b.dataset.px,1);save();render()});
  $("#plAdd").onclick=()=>{const n=($("#plN").value||"").trim(),a=parseFloat(($("#plA").value||"").replace(",",".")),d=parseInt($("#plD").value,10);if(!n||!(a>0)||!(d>=1&&d<=31)){toast("Nom, montant et jour (1-31)");return}P.items.push({id:"p"+Date.now(),n,a,d});save();render()};
  $("#plS").onchange=e=>{if(e.target.value){P.start=e.target.value;save();render()}};
  $("#plNew").onclick=()=>{const t=new Date();t.setDate(t.getDate()+1);P.start=isoD(t);P.items.forEach(i=>delete i.due);save();render();toast("Nouveau plan : début "+dayLabel(P.start))};
}
function renderGoal(){
  const g=state.goal;const today=todayStr();
  const toD=x=>new Date(x+"T12:00:00");
  const daysLeft=Math.max(1,Math.round((toD(g.deadline)-toD(today))/86400000));
  const saved=g.entries.reduce((a,e)=>a+e.amt,0);
  const before=g.entries.filter(e=>e.date<today).reduce((a,e)=>a+e.amt,0);
  const savedToday=g.entries.filter(e=>e.date===today).reduce((a,e)=>a+e.amt,0);
  const rest=Math.max(0,g.target-saved);
  const perDay=Math.max(0,(g.target-before)/daysLeft);
  const todayRest=Math.max(0,perDay-savedToday);
  const pct=Math.min(100,Math.round(saved/g.target*100));
  const f=n=>fmt(Math.round(n*10)/10);
  const st0=g.start||g.entries.map(e=>e.date).sort()[0]||today,dd=(x,y)=>Math.round((toD(y)-toD(x))/86400000);
  const totD=Math.max(1,dd(st0,g.deadline)),elapsed=Math.max(0,dd(st0,today)),baseD=g.target/totD,late=Math.max(0,baseD*elapsed-before);
  const lateHtml=`<div class="confirm" style="margin:0 0 8px;${late>0.5?'border-color:var(--red)':''}"><b>${late>0.5?'⚠ Retard à rattraper : '+f(late):'✅ Dans les temps'}</b><small style="display:block;color:var(--mut)">Normal par jour : ${f(baseD)}${late>0.5?' · le retard est ajouté automatiquement : obligatoire par jour maintenant = <b>'+f(perDay)+'</b> jusqu\'au '+esc(dayLabel(g.deadline)):''}</small></div>`;
  const ents=g.entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(e=>`<div class="line"><div class="nm">${esc(dayLabel(e.date))}${e.note?`<small style="display:block;color:var(--mut)">${esc(e.note)}</small>`:''}</div><div class="amt" style="${e.amt<0?'color:var(--red)':''}">${e.amt<0?'− '+fmt(-e.amt):fmt(e.amt)}</div><div class="qty"><button data-ge="${g.entries.indexOf(e)}" aria-label="Supprimer">×</button></div></div>`).join('')||'<div class="empty">Rien mis de côté pour le moment.</div>';
  $("#main").innerHTML=`<div class="card" hidden><h2>${esc(g.name)}</h2>
    <div style="height:16px;border-radius:999px;background:var(--chip);overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--green)"></div></div>
    <p class="note" style="margin:6px 0 12px">${pct}% atteint · échéance ${esc(dayLabel(g.deadline))} · ${daysLeft} jour${daysLeft>1?'s':''} restants</p>
    <div class="stats" style="margin-bottom:10px"><div class="stat"><span>Objectif</span><b style="font-size:20px">${fmt(g.target)}</b></div><div class="stat"><span>Déjà mis de côté</span><b style="font-size:20px;color:var(--green)">${fmt(saved)}</b></div><div class="stat"><span>Reste à trouver</span><b style="font-size:20px;color:var(--red)">${fmt(rest)}</b></div><div class="stat m"><span>À mettre de côté par jour</span><b style="font-size:20px">${f(perDay)}</b></div></div>
    ${lateHtml}<div class="confirm" style="margin-top:0"><b>Aujourd'hui :</b> ${todayRest>0?'il te reste <b>'+f(todayRest)+'</b> à mettre de côté.':'objectif du jour atteint ✅'}</div></div>
  <div class="card"><h2>Mettre de côté</h2><div class="row" style="flex-wrap:nowrap"><input type="date" id="geD" value="${today}" style="flex:1.3;min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><input id="geA" inputmode="decimal" placeholder="Montant" style="flex:1;min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"><button class="btn go" id="geAdd" style="flex:none">+</button></div>
    <div class="row" hidden style="margin-top:10px"><button class="btn ghost" id="geToday">Ajouter ${f(todayRest)} (reste du jour)</button></div></div>
  <div class="card"><h2>Retirer de la mise de côté</h2><p class="note" style="margin:0 0 8px">Si tu prends de l'argent mis de côté (achat, urgence…), note-le ici : le montant est enlevé de l'objectif et le retard augmente.</p><div class="row" style="flex-wrap:wrap"><input id="grA" inputmode="decimal" placeholder="Montant retiré" style="min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)" style="flex:1 1 110px"><input id="grN" placeholder="Pour quoi ? (ex: achat stock)" style="min-width:0;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)" style="flex:2 1 160px"><button class="btn" id="grGo">Retirer</button></div></div>
  <div class="card"><h2>Historique des montants</h2>${ents}</div>
  <div class="card" hidden><h2>Modifier l'objectif</h2>
    <label class="note" for="gN">Nom</label><input id="gN" value="${esc(g.name)}" style="width:100%;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);margin-bottom:8px">
    <label class="note" for="gT">Montant à payer (DT)</label><input id="gT" inputmode="decimal" value="${g.target}" style="width:100%;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);margin-bottom:8px">
    <label class="note" for="gD">Date limite</label><input type="date" id="gD" value="${g.deadline}" style="width:100%;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx)"></div>`;
  $("#geAdd").onclick=()=>{const a=parseFloat(($("#geA").value||"").replace(",","."));const d=$("#geD").value;if(!(a>0)||!d){toast("Écris le montant");return}g.entries.push({date:d,amt:a});save();render();toast("Montant ajouté")};
  $("#grGo").onclick=()=>{const a=parseFloat(($("#grA").value||"").replace(",","."));if(!(a>0)){toast("Écris le montant retiré");return}g.entries.push({date:today,amt:-a,note:($("#grN").value||"").trim()||"Retrait"});save();render();toast("Retrait enregistré")};
  $("#geToday").onclick=()=>{if(todayRest<=0){toast("Déjà atteint");return}g.entries.push({date:today,amt:Math.round(todayRest*10)/10});save();render()};
  document.querySelectorAll('[data-ge]').forEach(b=>b.onclick=()=>{g.entries.splice(+b.dataset.ge,1);save();render()});
  $("#gN").onchange=e=>{g.name=e.target.value||"Objectif";save();render()};
  $("#gT").onchange=e=>{const v=parseFloat(e.target.value.replace(",","."));if(v>0){g.target=v;save();render()}};
  $("#gD").onchange=e=>{if(e.target.value){g.deadline=e.target.value;save();render()}};
  renderPlan();
}