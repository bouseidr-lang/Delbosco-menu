
function el(h){const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

function renderSale(){
  const m=$("#main");
  const tabs=MENU.map(x=>`<button data-tab="${esc(x.c)}" aria-pressed="${x.c===tab}">${esc(x.c)}</button>`).join('');
  const cat=MENU.find(x=>x.c===tab);
  const items=cat.items.map(it=>{
    const btns=it.s.map(([sz,p])=>{
      const q=(cart[keyOf(cat.c,it.n,sz)]||{}).q||0;
      const pp=promoP(cat.c,it.n,sz,p);
      return `<button data-add="${esc(it.n)}" data-sz="${esc(sz)}" data-p="${pp}">${q?`<i class="q">${q}</i>`:''}<span class="l">${esc(sz||'Prix')}</span><span class="p">${pp<p?`<s style="font-size:11px;font-weight:400;color:var(--mut)">${fmt(p).replace(' DT','')}</s> `:''}${fmt(pp).replace(' DT','')}</span></button>`}).join('');
    return `<div class="item"><h3>${esc(it.n)}</h3>${it.d?`<small>${esc(it.d)}</small>`:''}${cat.c==="Pizza"&&it.s.some(x=>x[0]==="Moy."||x[0]==="Fam.")?`<label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600"><input type="checkbox" data-pbf="${esc(it.n)}" ${pizBF.has(it.n)?"checked":""} style="width:18px;height:18px;accent-color:var(--green)">Bordure farcie +3 DT</label>`:''}<div class="sz">${btns}</div></div>`}).join('');
  let cartHtml='';
  const lines=Object.entries(cart);
  if(lines.length){
    cartHtml=`<div class="card"><h2>Panier</h2>`+`<div class="line" style="flex-wrap:wrap"><div class="nm"><b>Source</b></div><div class="tabs" style="position:static;flex-wrap:wrap;padding:0;background:none">${SRCS.map(x=>`<button data-src="${x}" aria-pressed="${x===saleSrc}">${x}</button>`).join('')}</div></div>`+lines.map(([k,l])=>`<div class="line"><div class="nm">${esc(label(l.c,l.n,l.s))}<small>${fmt(l.p)} l'unité${l.frl&&l.frl.length?' · '+Object.entries(l.frl.flat().reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{})).map(([k,v])=>k+(v>1?' ×'+v:'')).join(', '):''}${l.scl&&l.scl.flat().length?' · '+Object.entries(l.scl.flat().reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{})).map(([k,v])=>sauceLbl(k)+(v>1?' ×'+v:'')).join(', '):''}</small></div><div class="qty"><button data-m="${esc(k)}" aria-label="Retirer">−</button><span>${l.q}</span><button data-p="${esc(k)}" aria-label="Ajouter">+</button></div><div class="amt">${fmt(l.p*l.q)}</div></div>`).join('')+`<div class="line" style="flex-wrap:wrap"><div class="nm"><b>Remise</b>${discPct>0?`<small>−${fmt(cartGross()-cartTotal())} (${discPct}%)</small>`:''}</div><div class="tabs" style="position:static;flex-wrap:wrap;padding:0;background:none">${[0,5,10,15,20,25,50].map(d=>`<button data-disc="${d}" aria-pressed="${d===discPct}">${d?d+'%':'Aucune'}</button>`).join('')}<button data-disc="x" aria-pressed="false">Autre %</button></div></div></div>`;
  }else discPct=0;
  const pfHtml=pickF?`<div class="card" style="border-color:var(--green)"><h2>Fromage : ${esc(label(pickF.c,pickF.n,pickF.s))}</h2><div class="tabs" style="flex-wrap:wrap">${FROM_CH.map(f=>`<button data-pf="${esc(f)}" aria-pressed="false">${esc(f)}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn ghost" id="pfNo">Annuler</button></div></div>`:'';
  const psHtml=pickS?`<div class="card" style="border-color:var(--green)"><h2>Sauces (3 max) : ${esc(label(pickS.c,pickS.n,pickS.s))}</h2><div class="tabs" style="flex-wrap:wrap">${SAUCES.map(f=>`<button data-ps2="${esc(f)}" aria-pressed="${pickS.sel.includes(f)}">${esc(sauceLbl(f))}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn" id="psOk">Valider (${pickS.sel.length}/3)</button><button class="btn ghost" id="psNo">Annuler</button></div></div>`:'';
  const pbHtml=pickB?`<div class="card" style="border-color:var(--green)"><h2>Bordure farcie ? ${esc(label(pickB.c,pickB.n,pickB.s))}</h2><div class="row"><button class="btn" id="pbYes">Oui +3 DT</button><button class="btn ghost" id="pbNo">Non</button><button class="btn ghost" id="pbCx">Annuler</button></div></div>`:'';
  m.innerHTML=`<div class="tabs" role="group" aria-label="Catégories">${tabs}</div>${pbHtml}${pfHtml}${psHtml}${cartHtml}<div class="grid">${items}</div>`;
  m.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{const p=pickF;pickF=null;askS(p.c,p.n,p.s,p.p,[b.dataset.pf])});
  if(pickB){$("#pbYes").onclick=()=>{const p=pickB;pickB=null;add(p.c,p.n,p.s,p.p);add("Suppléments","Bordure farcie","",BFP3)};$("#pbNo").onclick=()=>{const p=pickB;pickB=null;add(p.c,p.n,p.s,p.p)};$("#pbCx").onclick=()=>{pickB=null;render()}}
  if(pickF)$("#pfNo").onclick=()=>{pickF=null;render()};
  m.querySelectorAll('[data-ps2]').forEach(b=>b.onclick=()=>{const f=b.dataset.ps2,i=pickS.sel.indexOf(f);if(i>=0)pickS.sel.splice(i,1);else if(pickS.sel.length<3)pickS.sel.push(f);render()});
  if(pickS){$("#psOk").onclick=()=>{const p=pickS;pickS=null;add(p.c,p.n,p.s,p.p,p.fr,p.sel.slice())};$("#psNo").onclick=()=>{pickS=null;render()}}
  m.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
  m.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{saleSrc=b.dataset.src;render()});
  m.querySelectorAll('[data-pbf]').forEach(c=>c.onchange=()=>{const n=c.dataset.pbf;if(c.checked){pizBF.add(n);const np=Object.values(cart).filter(l=>l.c==="Pizza"&&l.n===n&&(l.s==="Moy."||l.s==="Fam.")).reduce((a,l)=>a+l.q,0),nb=(cart[keyOf("Suppléments","Bordure farcie","")]||{q:0}).q;if(np>nb){for(let i=nb;i<np;i++){const k=keyOf("Suppléments","Bordure farcie","");cart[k]=cart[k]||{c:"Suppléments",n:"Bordure farcie",s:"",p:BFP3,q:0,frl:[],scl:[]};cart[k].q++}}}else pizBF.delete(n);render()});
  m.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addF(cat.c,b.dataset.add,b.dataset.sz,parseFloat(b.dataset.p)));
  m.querySelectorAll('[data-disc]').forEach(b=>b.onclick=()=>{let v=b.dataset.disc;if(v==='x'){const r=prompt?null:null;discCustom=true;render();return}discPct=+v;render()});
  if(discCustom){const d=document.createElement('div');d.className='card';d.innerHTML='<h2>Remise personnalisée</h2><div class="row"><input id="dcIn" type="number" inputmode="decimal" min="0" max="100" placeholder="% (ex: 12)" style="font:inherit;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);flex:1"><button class="btn go" id="dcOk">OK</button></div>';m.insertBefore(d,m.querySelector('.grid'));$('#dcOk').onclick=()=>{const v=parseFloat(($('#dcIn').value||'').replace(',','.'));if(v>=0&&v<=100){discPct=v;discCustom=false;render()}else toast('Pourcentage entre 0 et 100')}}
  m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>change(b.dataset.m,-1));
  m.querySelectorAll('[data-p]').forEach(b=>{if(b.dataset.p&&cart[b.dataset.p])b.onclick=()=>{const l=cart[b.dataset.p];if(needS(l.c))addF(l.c,l.n,l.s,l.p);else change(b.dataset.p,1)}});
  const t=m.querySelector('.tabs');const act=t.querySelector('[aria-pressed="true"]');if(act&&act.scrollIntoView)try{act.scrollIntoView({inline:'center',block:'nearest'})}catch(e){}
}

const fmtG=g=>{g=Math.round(g);return Math.abs(g)>=1000?(g/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+" kg":g+" g"};
const fmtQ=(g,v)=>g&&g.pc?Math.round(v*10)/10+" pcs":fmtG(v);
function ingDefs(){
  const all=[];MENU.forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>all.push([m.c,it.n,sz]))));
  const rc=(fn)=>{const r={};all.forEach(([c,n,sz])=>{if(fn(c,n,sz))r[keyOf(c,n,sz)]=1});return r};
  const oil=rc((c)=>c==="Pizza"||c==="Baguette");Object.keys(oil).forEach(k=>oil[k]=7);
  const sf=rc((c,n)=>c==="Tacos"||c==="Taco/Burger"||c==="Ciabatta"||(c==="Pizza"&&n==="4 fromages"));Object.keys(sf).forEach(k=>sf[k]=15);
  const st=rc(c=>c==="Pizza");Object.keys(st).forEach(k=>st[k]={"Mini":20,"Moy.":30,"Fam.":45}[k.split('|')[2]]||0);
  const W=[{name:"Huile d'olive",pc:false,unit:1000,yield:100,rec:oil},{name:"Sauce fromagère",pc:false,unit:1000,yield:100,rec:sf},{name:"Sauce tomate",pc:false,unit:1000,yield:100,rec:st}].concat(["Gruyère","Emmental","Cheddar","Parmesan","Peperoni","Poulet crunchy"].map(n=>({name:n,pc:false,unit:1000,yield:100,rec:{}})));
  const P=[["Pain tacos",c=>c==="Tacos"||c==="Taco/Burger"],["Ciabatta",c=>c==="Ciabatta"],
    ["Eau 0,5 L",(c,n)=>n==="Eau 0.5 L"],["Eau 1,5 L",(c,n)=>n==="Eau 1.5 L"],["Soda bouteille",(c,n)=>n==="Soda bouteille verre"],["Soda canette",(c,n)=>n==="Soda canette"]].map(([n,f])=>({name:n,pc:true,unit:1,yield:100,rec:rc(f)}));
  return W.concat(P);
}
function ensureIngs(){
  if(Array.isArray(state.ings)&&!state.igv13){state.igv13=1;
    const d=ingDefs().find(x=>x.name==="Sauce fromagère");let g=state.ings.find(x=>normS(x.name)==="sauce fromagere");
    if(!g){state.ings.push(Object.assign({id:"i"+Date.now()+"sf",stock:null,base:0},d))}else{g.rec=Object.assign({},g.rec,d.rec)}save()}
  if(Array.isArray(state.ings)&&!state.igv5){state.igv5=1;
    state.ings.forEach(g=>{if(!g.unit)g.unit=/thon/i.test(g.name)?1600:1000});
    [["Poulet",1000],["Viande hachée",1000],["Frites",1000],["Jambon",1000],["Camembert",1000]].forEach(([n,u])=>{if(!state.ings.some(x=>normS(x.name)===normS(n)))state.ings.push({id:"i"+Date.now()+n.length+Math.floor(Math.random()*1000),name:n,stock:null,base:0,rec:{},unit:u,alias:n==="Poulet"?["escalope"]:undefined})});
    save()}
  if(Array.isArray(state.ings)&&!state.igv12){state.igv12=1;
    const fix=e=>{if(!e.ing||!e.grams)return;const m=ingFromLabel(e.label);if(m&&m.g.id===e.ing&&m.grams!==e.grams){const g=m.g;g.bought=Math.max(0,(g.bought||0)-e.grams+m.grams);e.grams=m.grams}};
    state.history.forEach(h=>(h.expenses||[]).forEach(fix));(state.expenses||[]).forEach(fix);save()}
  if(Array.isArray(state.ings)&&!state.igv11){state.igv11=1;
    if(!state.ings.some(x=>normS(x.name)==="huile d'olive")){const d=ingDefs().find(x=>x.name==="Huile d'olive");state.ings.push(Object.assign({id:"i"+Date.now()+"oil",stock:null,base:0},d))}save()}
  if(Array.isArray(state.ings)&&!state.igv10){state.igv10=1;
    let pt=state.ings.find(x=>normS(x.name)==="pain tacos");const tb=state.ings.find(x=>normS(x.name)==="pain taco/burger");
    if(pt){const before=ingLeft(pt);MENU.forEach(m=>{if(m.c==="Taco/Burger")m.items.forEach(it=>it.s.forEach(([sz])=>{pt.rec[keyOf(m.c,it.n,sz)]=1}))});
      if(tb){pt.bought=(pt.bought||0)+(tb.bought||0);if(pt.stock==null&&tb.stock!=null){pt.stock=tb.stock;pt.base=tb.base}}
      if(before!=null)pt.base=ingTotal(pt)-((pt.stock||0)+(pt.bought||0)-before)}
    state.ings=state.ings.filter(x=>x!==tb);save()}
  if(Array.isArray(state.ings)&&!state.igv9){state.igv9=1;state.ings=state.ings.filter(x=>!["pate pizza","baguette","makloub"].includes(normS(x.name)));save()}
  if(Array.isArray(state.ings)&&!state.igv8){state.igv8=1;
    const po=state.ings.find(x=>normS(x.name)==="poulet"),es=state.ings.find(x=>normS(x.name)==="escalope");
    if(po){po.alias=["escalope"];if(es){po.bought=(po.bought||0)+(es.bought||0);if(po.stock==null&&es.stock!=null){po.stock=es.stock;po.base=es.base}state.ings=state.ings.filter(x=>x!==es)}}
    state.ings.forEach(x=>{if(x.name==="Escalope")x.name="Escalope"});save()}
  if(Array.isArray(state.ings)&&!state.igv7){state.igv7=1;
    ingDefs().forEach((d,i)=>{if(!state.ings.some(x=>normS(x.name)===normS(d.name)))state.ings.push(Object.assign({id:"i"+Date.now()+"x"+i,stock:null,base:0},d))});save()}
  if(Array.isArray(state.ings)&&!state.igv6){state.igv6=1;state.ings.forEach(g=>{if(g.yield==null)g.yield=/poulet/i.test(g.name)?70:100});save()}
  if(Array.isArray(state.ings)){
    if(!state.igv2){state.igv2=1;const g=state.ings.find(x=>/mozzarella/i.test(x.name));
      if(g){const before=g.stock==null?null:g.stock-(ingTotal(g)-g.base);
        MENU.forEach(m=>{if(m.c==="Tacos"||m.c==="Taco/Burger")m.items.forEach(it=>it.s.forEach(([sz])=>{const k=keyOf(m.c,it.n,sz);if(!g.rec[k])g.rec[k]=60}))});
        if(before!=null)g.base=ingTotal(g)-(g.stock-before)}
      save()}
    if(!state.igv3){state.igv3=1;const g=state.ings.find(x=>/mozzarella/i.test(x.name));
      if(g){const before=g.stock==null?null:g.stock-(ingTotal(g)-g.base);
        MENU.forEach(m=>{if(m.c==="Taco/Burger")m.items.forEach(it=>it.s.forEach(([sz])=>{g.rec[keyOf(m.c,it.n,sz)]=0}))});
        if(before!=null)g.base=ingTotal(g)-(g.stock-before)}
      save()}
    if(!state.igv4){state.igv4=1;const g=state.ings.find(x=>/mozzarella/i.test(x.name));
      if(g){const before=g.stock==null?null:g.stock-(ingTotal(g)-g.base);
        MENU.forEach(m=>{if(m.c==="Taco/Burger")m.items.forEach(it=>it.s.forEach(([sz])=>{const k=keyOf(m.c,it.n,sz);if(!g.rec[k])g.rec[k]=60}))});
        if(before!=null)g.base=ingTotal(g)-(g.stock-before)}
      save()}
  if(Array.isArray(state.ings)&&!state.igv14){state.igv14=1;
    const T={"Mini":{"Sauce fromagère":15,"Cheddar":20,"Gruyère":20,"Emmental":20,"Camembert":10,"Mozzarella":30},"Moy.":{"Sauce fromagère":15,"Cheddar":20,"Gruyère":20,"Emmental":20,"Camembert":10,"Mozzarella":50},"Fam.":{"Sauce fromagère":20,"Cheddar":40,"Gruyère":40,"Emmental":40,"Camembert":15,"Mozzarella":60}};
    Object.keys(T).forEach(sz=>Object.keys(T[sz]).forEach(nm=>{const g=state.ings.find(x=>normS(x.name)===normS(nm));if(g){g.rec=g.rec||{};g.rec[keyOf("Pizza","4 fromages",sz)]=T[sz][nm]}}));save()}
    if(!state.igv15){state.igv15=1;const d=ingDefs().find(x=>x.name==="Sauce tomate");let g=state.ings.find(x=>normS(x.name)==="sauce tomate");
      if(!g)state.ings.push(Object.assign({id:"i"+Date.now()+"st",stock:null,base:0},d));else g.rec=Object.assign({},g.rec,d.rec);save()}
    if(!state.igv16){state.igv16=1;const g=state.ings.find(x=>normS(x.name)==="sauce tomate");if(g&&!(g.price>0)){g.price=3.5;save()}}
    if(!state.igv17){state.igv17=1;const g=state.ings.find(x=>normS(x.name)==="frites");if(g&&!g.buy){g.buy={amt:16,qty:2500};save()}}
    if(!state.igv18){state.igv18=1;const g=state.ings.find(x=>normS(x.name)==="poulet");if(g){g.name="Poulet grillé";g.alias=["poulet","escalope","poulet grille"];save()}}
    if(!state.igv19){state.igv19=1;const g=state.ings.find(x=>normS(x.name)==="camembert");if(g){g.alert=30;save()}}
    if(!state.igv20){state.igv20=1;[["peperoni",100],["gruyere",50]].forEach(([n,v])=>{const g=state.ings.find(x=>normS(x.name)===n);if(g)g.alert=v});save()}
    if(!state.igv21){state.igv21=1;const g=state.ings.find(x=>normS(x.name)==="thon");if(g){g.unit=1600;if(!g.buy)g.buy={amt:47,qty:1600};save()}}
    if(!state.igv22){state.igv22=1;const g=state.ings.find(x=>normS(x.name)==="thon");if(g){g.unit=1300;g.buy={amt:47,qty:1300};g.price=Math.round(47/1.3*100)/100;save()}}
    if(!state.igv38){state.igv38=1;
      const F=n=>state.ings.find(x=>sqz(x.name)===sqz(n)||(x.alias||[]).some(a=>sqz(a)===sqz(n)));
      const mk=(n,al)=>{let g=F(n);if(!g&&al)g=al.map(F).find(Boolean);if(!g){g={id:"i"+Date.now()+Math.floor(Math.random()*1e4),name:n,stock:null,base:0,rec:{},yield:100,unit:1000};if(al)g.alias=al;state.ings.push(g)}return g};
      ["Pate","Sauce tomate","Sauce fromagère"].forEach(n=>{const g=F(n);if(g)g.prep=true});
      const may=mk("Mayonnaise",["Mayonaisse"]),har=mk("Harissa arbi",["Harissa"]),cay=mk("Piment de cayenne"),oli=mk("Olives tranchées"),cap=mk("Câpres"),cor=mk("Cornichon"),pes=mk("Pesto"),ket=mk("Ketchup"),bar=mk("Barbecue"),mou=mk("Moutarde");
      const P=(n,r)=>{let g=F(n);if(!g){g={id:"i"+Date.now()+Math.floor(Math.random()*1e4),name:n,stock:null,base:0,rec:{},yield:100,unit:1000};state.ings.push(g)}g.prep=true;g.prepRec={};r.forEach(([x,q])=>g.prepRec[x.id]=q)};
      P("Sauce Delbosco",[[may,700],[cap,50],[cor,50],[oli,50]]);
      P("Sauce Spicy",[[may,700],[har,60],[cay,70]]);
      P("Sauce Pesto",[[may,700],[pes,100]]);
      P("Sauce Burger",[[may,700],[ket,100],[bar,70],[mou,30]]);
      save()}
    if(!state.igv43){state.igv43=1;const fx=e=>{if(e.ing||!/huile d.olive/i.test(String(e.label)))return;const m=ingFromLabel(e.label);if(m&&/huile/.test(normS(m.g.name))){e.ing=m.g.id;e.grams=m.grams;m.g.bought=(m.g.bought||0)+m.grams}};(state.expenses||[]).forEach(fx);state.history.slice(0,5).forEach(h=>(h.expenses||[]).forEach(fx));save()}
    if(!state.igv44){state.igv44=1;const S=(n,pr,b)=>{const g=state.ings.find(x=>normS(x.name)===n);if(g){g.price=pr;if(b)g.buy=b}};S("harissa arbi",42);S("capres",40);S("cornichon",50);S("pesto",70);S("ketchup",3.2,{amt:16,qty:5000});S("barbecue",3.2,{amt:16,qty:5000});S("moutarde",16,{amt:12,qty:750});const m=state.ings.find(x=>normS(x.name)==="mayonaisse"||normS(x.name)==="mayonnaise");if(m){const L=ingLeft(m);m.base=(m.base||0)+(1500-(L==null?0:L))}save()}
    if(!state.igv45){state.igv45=1;const m=state.ings.find(x=>normS(x.name)==="mayonaisse");if(m){const before=ingTotal(m);m.rec=m.rec||{};const ks=new Set();state.ings.forEach(g=>Object.keys(g.rec||{}).forEach(k=>ks.add(k)));ks.forEach(k=>{if(/^(Makloub|Baguette)\|/.test(k))m.rec[k]=(m.rec[k]||0)+40});m.base=(m.base||0)+ingTotal(m)-before;save()}}
    if(!state.igv46){state.igv46=1;const m=state.ings.find(x=>normS(x.name)==="mayonaisse");if(m&&m.rec&&Object.keys(m.rec).length){const keys=Object.keys(m.rec).filter(k=>/^(Makloub|Baguette)\|/.test(k));const before=ingTotal(m);const ep=state.ings.find(x=>normS(x.name)==="mayonnaise epicerie")||(()=>{const g={id:"i"+Date.now()+"me",name:"Mayonnaise épicerie",stock:null,base:0,rec:{},yield:100,unit:1000};state.ings.push(g);return g})();keys.forEach(k=>{ep.rec[k]=m.rec[k];delete m.rec[k]});m.base=(m.base||0)+ingTotal(m)-before}const sm=state.ings.find(x=>normS(x.name)==="sauce moutarde");if(sm){const L=ingLeft(sm);sm.base=(sm.base||0)+(120-(L==null?0:L))}save()}
    if(!state.igv47){state.igv47=1;const e=state.ings.find(x=>normS(x.name)==="mayonnaise epicerie");if(e){e.price=4;e.buy={amt:20,qty:5000};save()}}
    if(!state.igv48){state.igv48=1;const e=state.ings.find(x=>normS(x.name)==="mayonnaise epicerie");if(e){const before=ingTotal(e);const ks=new Set();state.ings.forEach(g=>Object.keys(g.rec||{}).forEach(k=>ks.add(k)));MENU.forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>ks.add(keyOf(m.c,it.n,sz)))));e.rec=e.rec||{};ks.forEach(k=>{if(/^(Ciabatta|Tacos|Taco\/Burger)\|/.test(k)&&!e.rec[k])e.rec[k]=20});e.base=(e.base||0)+ingTotal(e)-before}const h=state.ings.find(x=>/huile.*olive/.test(normS(x.name)));if(h){const L=ingLeft(h);h.base=(h.base||0)+(180-(L==null?0:L))}save()}
    if(!state.igv50){state.igv50=1;const gen=state.ings.find(x=>normS(x.name)==="emballage"),bt=state.ings.find(x=>/bageutte|baguette/.test(normS(x.name))&&/tacos/.test(normS(x.name))&&/emball/.test(normS(x.name)));
      if(gen&&bt){const keys=Object.keys(gen.rec||{}).filter(k=>/^Tacos\|[^|]*\|(L|XL)$/.test(k)||/^Baguette\|[^|]*\|(Moy\.|Maxi)$/.test(k));
        const b1=ingTotal(gen),b2=ingTotal(bt);bt.rec=bt.rec||{};keys.forEach(k=>{bt.rec[k]=gen.rec[k];delete gen.rec[k]});
        gen.base=(gen.base||0)+ingTotal(gen)-b1;bt.base=(bt.base||0)+ingTotal(bt)-b2;bt.pc=true;bt.price=0.4}
      save()}
    if(!state.igv51){state.igv51=1;const gen=state.ings.find(x=>normS(x.name)==="emballage"),bt=state.ings.find(x=>/bageutte|baguette/.test(normS(x.name))&&/tacos/.test(normS(x.name))&&/emball/.test(normS(x.name)));
      if(gen&&bt){const keys=Object.keys(gen.rec||{}).filter(k=>/^Taco\/Burger\|/.test(k));
        const b1=ingTotal(gen),b2=ingTotal(bt);bt.rec=bt.rec||{};keys.forEach(k=>{bt.rec[k]=gen.rec[k];delete gen.rec[k]});
        gen.base=(gen.base||0)+ingTotal(gen)-b1;bt.base=(bt.base||0)+ingTotal(bt)-b2}
      save()}
    if(!state.igv52){state.igv52=1;const bt=state.ings.find(x=>/bageutte/.test(normS(x.name))&&/emball/.test(normS(x.name))),pm=state.ings.find(x=>normS(x.name)==="emballage pizza moyenne");
      if(bt&&pm){const keys=Object.keys(bt.rec||{}).filter(k=>/^Baguette\|[^|]*\|Maxi$/.test(k));
        const b1=ingTotal(bt),b2=ingTotal(pm);pm.rec=pm.rec||{};keys.forEach(k=>{pm.rec[k]=bt.rec[k];delete bt.rec[k]});
        bt.base=(bt.base||0)+ingTotal(bt)-b1;pm.base=(pm.base||0)+ingTotal(pm)-b2;pm.pc=true;if(!(pm.buy&&pm.buy.amt))pm.buy={amt:16,qty:50};pm.price=0.32}
      save()}
    if(!state.igv53){state.igv53=1;const F=n=>state.ings.find(x=>normS(x.name)===n),gen=F("emballage"),pm=F("emballage pizza moyenne"),pn=F("emballage pizza mini"),bt=state.ings.find(x=>/bageutte/.test(normS(x.name))&&/emball/.test(normS(x.name)));
      if(gen&&pm&&pn&&bt){const mv=(to,re)=>{const keys=Object.keys(gen.rec||{}).filter(k=>re.test(k));const b1=ingTotal(gen),b2=ingTotal(to);to.rec=to.rec||{};keys.forEach(k=>{to.rec[k]=gen.rec[k];delete gen.rec[k]});gen.base=(gen.base||0)+ingTotal(gen)-b1;to.base=(to.base||0)+ingTotal(to)-b2;to.pc=true};
        mv(pm,/^Pizza\|[^|]*\|Moy\.$/);mv(pn,/^Pizza\|[^|]*\|Mini$/);
        const today=aggregate(state.sales).rows;[bt,pm,pn].forEach(g=>{g.base=(g.base||0)-ingUse(g,today)})}
      save()}
    if(!state.igv54){state.igv54=1;const g=state.ings.find(x=>normS(x.name)==="emballage");
      if(g){const b1=ingTotal(g);g.rec=g.rec||{};
        MENU.filter(m=>["Tacos","Taco/Burger","Ciabatta","Makloub"].includes(m.c)).forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{g.rec[keyOf(m.c,it.n,sz)]=1})));
        g.base=(g.base||0)+ingTotal(g)-b1-ingUse(g,aggregate(state.sales).rows)}
      save()}
    if(!state.igv55){state.igv55=1;const g=state.ings.find(x=>normS(x.name)==="emballage");if(g)g.name="Pochette";save()}
    if(!state.igv56){state.igv56=1;const pn=state.ings.find(x=>normS(x.name)==="emballage pizza mini");if(pn){pn.pc=true;pn.buy={amt:16,qty:50};pn.price=0.32}
      state.history.forEach(h=>{if(h.rows&&h.rows.length&&h.det&&(h.det.use||[]).some(u=>/emball|pochette/i.test(u.n)&&u.g>0&&u.c/u.g>3))h.det=buildDetail(h.rows,h.total)});save()}
    if(!state.igv57){state.igv57=1;const pn=state.ings.find(x=>normS(x.name)==="emballage pizza mini");if(pn){pn.pc=true;pn.buy={amt:14,qty:50};pn.price=0.28}save()}
    if(!state.igv58){state.igv58=1;const ar=state.ings.find(x=>normS(x.name)==="harissa arbi");if(ar&&ar.alias)ar.alias=ar.alias.filter(a=>normS(a)!=="harissa");
      let h=state.ings.find(x=>normS(x.name)==="harissa");if(!h){h={id:"i"+Date.now()+"har",name:"Harissa",stock:null,base:0,rec:{},yield:100,unit:1000};state.ings.push(h)}
      h.buy={amt:12,qty:2000};h.price=6;h.rec=h.rec||{};MENU.filter(m=>["Ciabatta","Makloub","Baguette"].includes(m.c)).forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{h.rec[keyOf(m.c,it.n,sz)]=10})));save()}
    if(!state.igv59){state.igv59=1;const h=state.ings.find(x=>normS(x.name)==="harissa");if(h){if(h.stock==null)h.stock=0;const L=ingLeft(h);h.base=(h.base||0)+(2000-(L==null?0:L))}save()}
    if(!state.igv60){state.igv60=1;const j=state.ings.find(x=>normS(x.name)==="jambon");
      if(j&&j.rec){const before=ingLeft(j);Object.keys(j.rec).forEach(k=>{if(/^Baguette\|/.test(k))delete j.rec[k]});if(before!=null)j.base=ingTotal(j)-((j.stock||0)+(j.bought||0)-before)}
      const m=state.ings.find(x=>normS(x.name)==="mayonaisse");if(m){m.name="Mayonnaise mfawe7";m.alias=["Mayonaisse","Mayonnaise","mayonnaise mfawe7"];m.prep=true;m.batch=5000}save()}
    if(!state.igv61){state.igv61=1;const may=state.ings.find(x=>normS(x.name)==="mayonnaisemfawe7"||normS(x.name)==="mayonaisse"),ep=state.ings.find(x=>x.id==="i1795884360000me")||state.ings.find(x=>/mayo/.test(normS(x.name))&&/epicerie/.test(normS(x.name)));
      if(may&&ep&&may!==ep){may.name="Mayonnaise mfawe7";may.prep=true;may.batch=800;may.prepRec={};may.prepRec[ep.id]=800;
        state.ings.forEach(g=>{if(g.prep&&g.prepRec&&g.prepRec[may.id]!=null&&g!==may)g.prepRec[may.id]=800})}save()}
    if(!state.igv62){state.igv62=1;const m=state.ings.find(x=>x.prep&&["mayonnaise mfawe7","mayonaisse"].includes(normS(x.name)));
      if(m){m.name="Mayonnaise";m.alias=["Mayonaisse","Mayonnaise mfawe7"]}save()}
    if(!state.igv63){state.igv63=1;const may=state.ings.find(x=>x.id==="i1795312534405"),raw=state.ings.find(x=>x.id==="i1795884360000me");
      if(may&&raw){may.name="Mayonnaise mfawe7";may.alias=["Mayonaisse","Mayonnaise"];may.prep=true;may.batch=800;may.prepRec={};may.prepRec[raw.id]=800;
        raw.name="Mayonnaise épicerie";
        state.ings.forEach(g=>{if(g!==may&&g.prep&&g.prepRec&&g.prepRec[may.id]!=null){delete g.prepRec[may.id];g.prepRec[raw.id]=800}})}save()}
    if(!state.igv64){state.igv64=1;const raw=state.ings.find(x=>x.id==="i1795884360000me");if(raw){raw.name="Mayonnaise";raw.alias=["Mayonnaise épicerie"]}save()}
    if(!state.igv65){state.igv65=1;const may=state.ings.find(x=>x.id==="i1795312534405"),fr=state.ings.find(x=>normS(x.name)==="frites");
      if(may&&fr&&fr.rec){const before=ingLeft(may);may.rec=may.rec||{};Object.keys(fr.rec).forEach(k=>{may.rec[k]=20});if(before!=null)may.base=ingTotal(may)-((may.stock||0)+(may.bought||0)-before)}save()}
    if(!state.igv66){state.igv66=1;const K="Suppléments|Bordure farcie|";
      ["mozzarella","sauce fromagere"].forEach(n=>{const g=state.ings.find(x=>normS(x.name)===n);if(!g)return;const before=ingLeft(g);g.rec=g.rec||{};g.rec[K]=30;if(before!=null)g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-before)});save()}
    if(!state.igv67){state.igv67=1;const fx=(e,re,id,gr)=>{if(e.ing||!re.test(String(e.label)))return;const g=state.ings.find(x=>x.id===id);if(!g)return;e.ing=id;e.grams=gr;g.bought=(g.bought||0)+gr};
      state.history.forEach(h=>(h.expenses||[]).forEach(e=>{fx(e,/emballage\s*bag/i,"i1795699075589",50);fx(e,/olives?\s*tranch/i,"i1795050858741o0",600)}));
      (state.expenses||[]).forEach(e=>{fx(e,/emballage\s*bag/i,"i1795699075589",50);fx(e,/olives?\s*tranch/i,"i1795050858741o0",600)});
      const al=(id,a)=>{const g=state.ings.find(x=>x.id===id);if(g){g.alias=g.alias||[];a.forEach(x=>{if(!g.alias.includes(x))g.alias.push(x)})}};al("i1795699075589",["Emballage bageutte","Emballage baguette"]);al("i1795050858741o0",["Olive tranchées","Olive tranchee"]);save()}
    if(!state.igv68){state.igv68=1;const g=state.ings.find(x=>x.id==="i1794753247341x5");if(g){g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-1300);save()}}
    if(!state.igv69){state.igv69=1;[["i1795884360000me",1500],["i1795312534405",500]].forEach(([id,t])=>{const g=state.ings.find(x=>x.id===id);if(g)g.base=ingTotal(g)-((g.stock||0)+(g.bought||0)-t)});save()}
    if(!state.igv71){state.igv71=1;try{const pr={};MENU.filter(c=>c.c==="Tacos"||c.c==="Taco/Burger").forEach(c=>c.items.forEach(it=>it.s.forEach(([sz])=>{pr[keyOf(c.c,it.n,sz)]=20})));state.promoPlan={from:"2026-12-17",to:"2026-12-19",promos:pr};save()}catch(e){}}
    if(!state.igv72){state.igv72=1;try{const P=state.promoPlan;if(P){P.from="2026-12-14";P.to="2026-12-20";if(bizDay()>=P.from&&bizDay()<=P.to){state.promos=Object.assign({},P.promos);state.promoDate=bizDay()}save()}}catch(e){}}
    if(!state.igv73){state.igv73=1;state.closed=false;save();setTimeout(()=>{try{syncOut(true)}catch(e){}},1500)}
    if(!state.igv70){state.igv70=1;(state.sales||[]).forEach(x=>{if(x.id==1797012072760){x.src="Sur place"}else if(!x.src||x.src==="Sur place")x.src="Emporter"});save()}
    if(!state.igv49){state.igv49=1;const K="Suppléments|Portion frites|";const S=(n,g)=>{const x=state.ings.find(y=>normS(y.name)===n);if(x){x.rec=x.rec||{};x.rec[K]=g}};S("frites",180);S("sauce delbosco",20);S("sauce spicy",20);S("ketchup",20);S("barbecue",20);save()}
    if(!state.igv42){state.igv42=1;const gs=state.ings.filter(x=>SAUCES.includes(sauceKey(x.name)));const o=state.sauceG;state.sauceG=12.5;const before=gs.map(g=>ingTotal(g));if(o>0)state.sauceG=o;else delete state.sauceG;gs.forEach((g,i)=>{g.base=(g.base||0)+ingTotal(g)-before[i]});save()}
    if(!state.igv41){state.igv41=1;const g=state.ings.find(x=>normS(x.name)==="mozzarella");if(g){g.stock=800;g.bought=0;g.base=ingTotal(g);save()}}
    if(!state.igv40){state.igv40=1;const g=state.ings.find(x=>normS(x.name)==="mozzarella");if(g&&g.bought===2000){g.bought=1000;save()}}
    if(!state.igv39){state.igv39=1;
      const F=n=>state.ings.find(x=>sqz(x.name)===sqz(n)),may=state.ings.find(x=>/^mayo/.test(sqz(x.name))),mou=F("Moutarde");
      if(may&&mou){let g=F("Sauce Moutarde");if(!g){g={id:"i"+Date.now()+"sm",name:"Sauce Moutarde",stock:null,base:0,rec:{},yield:100,unit:1000};state.ings.push(g)}g.prep=true;g.prepRec={};g.prepRec[may.id]=700;g.prepRec[mou.id]=100}
      save()}
    if(!state.igv37){state.igv37=1;const y=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),lim=new Date(2026,10,17).getTime();
      state.history.forEach(h=>{if(h.start&&h.start>=lim&&h.end&&h.end-h.start<36*36e5)h.date=y(new Date(h.start))});save()}
    if(!state.igv36){state.igv36=1;const A={"poulet grille":500,"cheddar":80,"emmental":80,"gruyere":80};
      state.ings.forEach(g=>{const v=A[normS(g.name)];if(v)g.alert=v});save()}
    if(!state.igv35){state.igv35=1;let g=state.ings.find(x=>normS(x.name)==="emballage ciabatta");
      if(!g){g={id:"i"+Date.now()+"embc",name:"Emballage ciabatta",stock:null,base:0,rec:{},yield:100,unit:1,pc:true};state.ings.push(g)}
      g.pc=true;g.price=0.25;
      MENU.filter(m=>m.c==="Ciabatta").forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{g.rec[keyOf(m.c,it.n,sz)]=1})));
      save()}
    if(!state.igv34){state.igv34=1;let g=state.ings.find(x=>normS(x.name)==="emballage pizza familiale");
      if(!g){g={id:"i"+Date.now()+"embf",name:"Emballage pizza familiale",stock:null,base:0,rec:{},yield:100,unit:1,pc:true};state.ings.push(g)}
      g.pc=true;g.price=0.42;g.buy={amt:21,qty:50};
      MENU.filter(m=>m.c==="Pizza").forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{if(sz==="Fam.")g.rec[keyOf(m.c,it.n,sz)]=1})));
      save()}
    if(!state.igv33){state.igv33=1;let g=state.ings.find(x=>normS(x.name)==="emballage");
      if(!g){g={id:"i"+Date.now()+"emb",name:"Emballage",stock:null,base:0,rec:{},yield:100,unit:1,pc:true};state.ings.push(g)}
      g.pc=true;g.price=0.38;g.buy={amt:19,qty:50};
      MENU.forEach(m=>{const f=m.c==="Pizza"?["Mini","Moy."]:m.c==="Baguette"?["Moy.","Maxi"]:(m.c==="Tacos"||m.c==="Taco/Burger")?null:undefined;if(f===undefined)return;
        m.items.forEach(it=>it.s.forEach(([sz])=>{if(f===null||f.includes(sz))g.rec[keyOf(m.c,it.n,sz)]=1}))});
      save()}
    if(!state.igv32){state.igv32=1;const hist=state.history.flatMap(h=>h.rows||[]);
      const ch=(g,fn)=>{if(!g)return;const old=Object.assign({},g,{rec:Object.assign({},g.rec)});fn(g);g.base=(g.base||0)+ingUse(g,hist)-ingUse(old,hist)};
      ch(state.ings.find(x=>normS(x.name)==="mozzarella"),g=>{Object.keys(g.rec).forEach(k=>{if(/^Pizza\|(?!4 fromages)[^|]*\|Mini$/.test(k))g.rec[k]=50})});
      ch(state.ings.find(x=>normS(x.name)==="thon"),g=>{g.rec["Pizza|Thon|Mini"]=30});
      save()}
    if(!state.igv31){state.igv31=1;const C={"poulet crunchy":1135,"poulet grille":1050,"thon":900,"mozzarella":1700,"viande hachee":3};
      const hist=state.history.flatMap(h=>h.rows||[]);
      state.ings.forEach(g=>{const v=C[normS(g.name)];if(v==null)return;g.stock=v;g.bought=0;g.base=ingUse(g,hist)});
      save()}
    if(!state.igv30){state.igv30=1;const OLD={"Thon":{"Pizza|Thon|Mini":79.6,"Pizza|Thon|Moy.":132.7,"Pizza|Thon|Fam.":212.3,"Baguette|Thon|Moy.":132.7,"Baguette|Thon|Maxi":212.3,"Ciabatta|Thon|":79.6,"Makloub|Thon|":106.1},"Poulet grillé":{"Pizza|Escalope|Mini":30,"Pizza|Escalope|Moy.":60,"Pizza|Escalope|Fam.":100,"Tacos|Poulet|L":80,"Tacos|Poulet|XL":120,"Taco/Burger|Poulet|":80,"Baguette|Poulet|Moy.":80,"Baguette|Poulet|Maxi":120,"Ciabatta|Poulet grillé|":70,"Makloub|Poulet|":80,"Suppléments|Poulet|":80},"Viande hachée":{"Pizza|Mexicain|Moy.":2,"Pizza|Mexicain|Fam.":3,"Tacos|Viande hachée|L":2,"Tacos|Viande hachée|XL":3,"Taco/Burger|Viande hachée|":2,"Baguette|Viande hachée|Moy.":2,"Baguette|Viande hachée|Maxi":3},"Frites":{"Tacos|Poulet|L":145.3,"Tacos|Poulet|XL":145.3,"Tacos|Crunchy|L":145.3,"Tacos|Crunchy|XL":145.3,"Tacos|Viande hachée|L":145.3,"Tacos|Viande hachée|XL":145.3,"Tacos|Del Bosco|L":145.3,"Tacos|Del Bosco|XL":145.3,"Taco/Burger|Poulet|":145.3,"Taco/Burger|Crunchy|":145.3,"Taco/Burger|Viande hachée|":145.3,"Taco/Burger|Del Bosco|":145.3,"Baguette|Thon|Moy.":145.3,"Baguette|Thon|Maxi":145.3,"Baguette|Poulet|Moy.":145.3,"Baguette|Poulet|Maxi":145.3,"Baguette|Crunchy|Moy.":145.3,"Baguette|Crunchy|Maxi":145.3,"Baguette|Viande hachée|Moy.":145.3,"Baguette|Viande hachée|Maxi":145.3,"Ciabatta|Jambon|":145.3,"Ciabatta|Thon|":145.3,"Ciabatta|Poulet grillé|":145.3,"Ciabatta|Crunchy|":145.3,"Makloub|Thon|":145.3,"Makloub|Poulet|":145.3,"Makloub|Crunchy|":145.3,"Makloub|Viande hachée|":145.3},"Camembert":{"Pizza|4 fromages|Moy.":10,"Pizza|4 fromages|Fam.":15,"Tacos|Del Bosco|L":10,"Tacos|Del Bosco|XL":20,"Taco/Burger|Del Bosco|":10,"Suppléments|Parmesan|":20,"Pizza|4 fromages|Mini":10},"Gruyère":{"Pizza|4 fromages|Mini":43.3,"Pizza|4 fromages|Moy.":43.3,"Pizza|4 fromages|Fam.":86.7},"Emmental":{"Pizza|4 fromages|Mini":20,"Pizza|4 fromages|Moy.":20,"Pizza|4 fromages|Fam.":40},"Cheddar":{"Pizza|4 fromages|Mini":20,"Pizza|4 fromages|Moy.":20,"Pizza|4 fromages|Fam.":40},"Peperoni":{"Pizza|Peperoni|Mini":62.5,"Pizza|Peperoni|Moy.":87.5,"Pizza|Peperoni|Fam.":112.5},"Poulet crunchy":{"Pizza|Crunchy|Mini":46.9,"Pizza|Crunchy|Moy.":78.1,"Pizza|Crunchy|Fam.":125,"Tacos|Crunchy|XL":187.5,"Tacos|Crunchy|L":125,"Taco/Burger|Crunchy|":125,"Baguette|Crunchy|Moy.":125,"Baguette|Crunchy|Maxi":156.3,"Ciabatta|Crunchy|":125,"Makloub|Crunchy|":125,"Suppléments|Crunchy|":125},"Sauce tomate":{"Pizza|Margherita|Mini":20,"Pizza|Margherita|Moy.":30,"Pizza|Margherita|Fam.":45,"Pizza|Thon|Mini":20,"Pizza|Thon|Moy.":30,"Pizza|Thon|Fam.":45,"Pizza|Peperoni|Mini":20,"Pizza|Peperoni|Moy.":30,"Pizza|Peperoni|Fam.":45,"Pizza|Escalope|Mini":20,"Pizza|Escalope|Moy.":30,"Pizza|Escalope|Fam.":45,"Pizza|Crunchy|Mini":20,"Pizza|Crunchy|Moy.":30,"Pizza|Crunchy|Fam.":45,"Pizza|Mexicain|Moy.":30,"Pizza|Mexicain|Fam.":45,"Pizza|4 fromages|Moy.":30,"Pizza|4 fromages|Fam.":45}};
      const rowsAll=state.history.flatMap(h=>h.rows||[]).concat(aggregate(state.sales).rows);
      Object.keys(OLD).forEach(n=>{const g=state.ings.find(x=>x.name===n);if(!g||g.stock==null&&!g.bought)return;
        const tOld=ingUse(Object.assign({},g,{rec:OLD[n]}),rowsAll),tNew=ingUse(g,rowsAll);g.base=(g.base||0)+tNew-tOld});
      save()}
    if(!state.igv29){state.igv29=1;const g=state.ings.find(x=>normS(x.name)==="mozzarella");if(g){g.stock=1700;g.base=ingTotal(g);g.bought=0;save()}}
    if(!state.igv27){state.igv27=1;const g=state.ings.find(x=>normS(x.name)==="frites");
      if(g)Object.keys(g.rec).forEach(k=>{if(/^(Tacos|Taco\/Burger|Baguette|Ciabatta|Makloub)\|/.test(k)&&Math.abs(g.rec[k]-145.3)<1)g.rec[k]=/\|(XL|Maxi)$/.test(k)?120:100});
      save()}
    if(!state.igv28){state.igv28=1;const g=state.ings.find(x=>normS(x.name)==="frites");
      if(g)Object.keys(g.rec).forEach(k=>{if(/^(Tacos|Taco\/Burger|Baguette|Ciabatta|Makloub)\|/.test(k)&&(g.rec[k]===100||g.rec[k]===120))g.rec[k]=110});
      save()}
    if(!state.igv26){state.igv26=1;
      [["Olives tranchées",/^olive.*tranch/,"o"],["Piment de cayenne",/^piment/,"p"]].forEach(([n,re,sx],i)=>{let g=state.ings.find(x=>re.test(normS(x.name)));
        if(!g){g={id:"i"+Date.now()+sx+i,name:n,stock:null,base:0,rec:{},yield:100,unit:1000};state.ings.push(g)}
        g.price=3;g.buy={amt:15,qty:5000};
        MENU.filter(m=>m.c==="Pizza").forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{g.rec[keyOf(m.c,it.n,sz)]=15})))});
      save()}
    if(!state.igv25){const g=state.ings.find(x=>/^pate/.test(normS(x.name)));if(g){state.igv25=1;g.yield=160;
      const D={"Pizza":{"Mini":100,"Moy.":140,"Fam.":200},"Makloub":{"":100},"Baguette":{"Moy.":120,"Maxi":180}};
      MENU.forEach(m=>{if(!D[m.c])return;m.items.forEach(it=>it.s.forEach(([sz])=>{if(D[m.c][sz]>0)g.rec[keyOf(m.c,it.n,sz)]=D[m.c][sz]}))});save()}}
    if(!state.igv24){state.igv24=1;const F=n=>state.ings.find(x=>normS(x.name)===n);
      const th=F("thon"),vh=F("viande hachee"),mz=F("mozzarella");
      if(th){const S={"Pizza|Thon|Mini":60,"Pizza|Thon|Moy.":100,"Pizza|Thon|Fam.":160,"Makloub|Thon|":80,"Baguette|Thon|Moy.":100,"Baguette|Thon|Maxi":160,"Ciabatta|Thon|":60};Object.keys(S).forEach(k=>{if(th.rec[k]>0)th.rec[k]=S[k]})}
      if(vh&&vh.pc){["Tacos|Viande hachée|L","Taco/Burger|Viande hachée|","Baguette|Viande hachée|Moy.","Makloub|Viande hachée|"].forEach(k=>{if(vh.rec[k]>1)vh.rec[k]=1});if(vh.rec["Pizza|Mexicain|Fam."]>2)vh.rec["Pizza|Mexicain|Fam."]=2;if(vh.rec["Baguette|Viande hachée|Maxi"]>2)vh.rec["Baguette|Viande hachée|Maxi"]=2;if(vh.rec["Tacos|Viande hachée|XL"]>2)vh.rec["Tacos|Viande hachée|XL"]=2}
      if(mz){Object.keys(mz.rec).forEach(k=>{if(/^(Makloub|Baguette)\|/.test(k)&&Math.abs(mz.rec[k]-94.7)<1)mz.rec[k]=70})}
      save()}
    if(!state.igv23){state.igv23=1;const g=state.ings.find(x=>normS(x.name)==="viande hachee");
      if(g&&!g.pc){const W=80;g.pc=true;g.pcw=W;g.unit=1;
        Object.keys(g.rec).forEach(k=>g.rec[k]=Math.round(g.rec[k]/W*100)/100);
        if(g.stock!=null)g.stock=Math.round(g.stock/W*100)/100;g.base=Math.round((g.base||0)/W*100)/100;g.bought=Math.round((g.bought||0)/W*100)/100;
        if(g.price>0)g.price=Math.round(g.price*W/1000*100)/100;
        const fx=e=>{if(e.ing===g.id&&e.grams)e.grams=Math.round(e.grams/W*100)/100};state.history.forEach(h=>(h.expenses||[]).forEach(fx));(state.expenses||[]).forEach(fx);
        g.alert=3;delete g.buy}
      save()}
    return}
  const rec={};
  MENU.forEach(m=>m.items.forEach(it=>it.s.forEach(([sz])=>{
    if(m.c==="Pizza")rec[keyOf(m.c,it.n,sz)]={"Mini":60,"Moy.":90,"Fam.":120}[sz]||0;
    else if(m.c==="Baguette"||m.c==="Makloub")rec[keyOf(m.c,it.n,sz)]=80;
    else if(m.c==="Tacos"||m.c==="Taco/Burger")rec[keyOf(m.c,it.n,sz)]=60;
    else if(m.c==="Suppléments"&&it.n==="Mozzarella")rec[keyOf(m.c,it.n,sz)]=30;
  })));
  state.ings=[{id:"i"+Date.now(),name:"Mozzarella",stock:null,base:0,rec}];
  ensureIngs();
}