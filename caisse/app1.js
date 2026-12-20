
const MENU=[
 {c:"Pizza",items:[
  {n:"Margherita",s:[["Mini",5],["Moy.",10],["Fam.",14]]},
  {n:"Thon",s:[["Mini",7],["Moy.",12],["Fam.",15]]},
  {n:"Peperoni",s:[["Mini",7.5],["Moy.",13],["Fam.",15]]},
  {n:"Escalope",s:[["Mini",8],["Moy.",13.5],["Fam.",16.5]]},
  {n:"Crunchy",s:[["Mini",8.5],["Moy.",15],["Fam.",17.5]]},
  {n:"Mexicain",d:"piquant, poivron, oignon, viande hachée",s:[["Moy.",15.5],["Fam.",19]]},
  {n:"4 fromages",d:"emmental, gruyère, mozzarella, parmesan",s:[["Moy.",17],["Fam.",20]]}]},
 {c:"Tacos",items:[
  {n:"Poulet",s:[["L",12.5],["XL",15]]},
  {n:"Crunchy",s:[["L",13.5],["XL",16]]},
  {n:"Viande hachée",s:[["L",15],["XL",19]]},
  {n:"Del Bosco",d:"4 fromages + 2 choix",s:[["L",19],["XL",22.5]]}]},
 {c:"Taco/Burger",items:[
  {n:"Poulet",s:[["",12]]},{n:"Crunchy",s:[["",13.5]]},{n:"Viande hachée",s:[["",15]]},
  {n:"Del Bosco",d:"2 choix + 2 fromages",s:[["",19]]}]},
 {c:"Baguette",items:[
  {n:"Thon",s:[["Moy.",10],["Maxi",15]]},{n:"Poulet",s:[["Moy.",12],["Maxi",17]]},
  {n:"Crunchy",s:[["Moy.",13],["Maxi",19]]},{n:"Viande hachée",s:[["Moy.",15],["Maxi",21]]}]},
 {c:"Ciabatta",items:[{n:"Jambon",s:[["",6]]},{n:"Thon",s:[["",7]]},{n:"Poulet grillé",s:[["",7.5]]},{n:"Crunchy",s:[["",8.5]]}]},
 {c:"Makloub",items:[{n:"Thon",s:[["",8]]},{n:"Poulet",s:[["",8.5]]},{n:"Crunchy",s:[["",9.5]]},{n:"Viande hachée",s:[["",11.5]]}]},
 {c:"Suppléments",items:[
  {n:"Mozzarella",s:[["",2]]},{n:"Gruyère",s:[["",2]]},{n:"Emmental",s:[["",2]]},{n:"Cheddar",s:[["",2]]},
  {n:"Parmesan",s:[["",3]]},{n:"Poulet",s:[["",4]]},{n:"Crunchy",s:[["",5]]},{n:"Portion frites",d:"180 g + 4 sauces",s:[["",3]]},{n:"Bordure farcie",d:"pizza Moy. / Fam.",s:[["",3]]}]},
 {c:"Boissons",items:[
  {n:"Eau 0.5 L",s:[["",1]]},{n:"Eau 1.5 L",s:[["",1.5]]},{n:"Soda bouteille verre",s:[["",1.7]]},{n:"Soda canette",s:[["",2.5]]}]}
];
const $=s=>document.querySelector(s);

const DEFC=(()=>{const d={};const add=(c,n,arr)=>{Object.entries(arr).forEach(([sz,v])=>d[c+"|"+n+"|"+sz]=v)};
add("Pizza","Margherita",{"Mini":1.5,"Moy.":3,"Fam.":4.5});add("Pizza","Thon",{"Mini":2.3,"Moy.":4.2,"Fam.":5.5});add("Pizza","Peperoni",{"Mini":2.5,"Moy.":4.5,"Fam.":5.8});
add("Pizza","Escalope",{"Mini":2.8,"Moy.":4.8,"Fam.":6.2});add("Pizza","Crunchy",{"Mini":3,"Moy.":5.5,"Fam.":6.8});add("Pizza","Mexicain",{"Moy.":5.5,"Fam.":7.5});add("Pizza","4 fromages",{"Moy.":6.5,"Fam.":8});
add("Tacos","Poulet",{"L":4,"XL":5});add("Tacos","Crunchy",{"L":4.5,"XL":5.5});add("Tacos","Viande hachée",{"L":5.2,"XL":6.8});add("Tacos","Del Bosco",{"L":7,"XL":8.5});
add("Taco/Burger","Poulet",{"":4});add("Taco/Burger","Crunchy",{"":4.5});add("Taco/Burger","Viande hachée",{"":5.2});add("Taco/Burger","Del Bosco",{"":7});
add("Baguette","Thon",{"Moy.":3.5,"Maxi":5});add("Baguette","Poulet",{"Moy.":4,"Maxi":5.8});add("Baguette","Crunchy",{"Moy.":4.5,"Maxi":6.5});add("Baguette","Viande hachée",{"Moy.":5.2,"Maxi":7.2});
add("Ciabatta","Jambon",{"":2.3});add("Ciabatta","Thon",{"":2.6});add("Ciabatta","Poulet grillé",{"":2.8});add("Ciabatta","Crunchy",{"":3.2});
add("Makloub","Thon",{"":2.8});add("Makloub","Poulet",{"":3});add("Makloub","Crunchy",{"":3.4});add("Makloub","Viande hachée",{"":4.2});
add("Suppléments","Mozzarella",{"":0.9});add("Suppléments","Gruyère",{"":0.8});add("Suppléments","Emmental",{"":0.8});add("Suppléments","Cheddar",{"":0.8});add("Suppléments","Parmesan",{"":1.2});add("Suppléments","Poulet",{"":1.8});add("Suppléments","Crunchy",{"":2.2});
add("Boissons","Eau 0.5 L",{"":0.5});add("Boissons","Eau 1.5 L",{"":0.8});add("Boissons","Soda bouteille verre",{"":1});add("Boissons","Soda canette",{"":1.4});return d})();
const SALAD=0.75,SALCATS=["Baguette","Ciabatta","Makloub"];
const ingCostOf=k=>{let c=0;(state.ings||[]).forEach(g=>{const r=(g.rec||{})[k];if(r){const p=ingPrice(g);if(p!=null)c+=r*p}});return Math.round(c*100)/100};
const costOf=k=>{const v=state.costs&&state.costs[k];return v!=null?v:DEFC[k]==null&&/Portion frites/.test(k)?ingCostOf(k):Math.round(((DEFC[k]!=null?DEFC[k]:0)+(SALCATS.includes(k.split("|")[0])?SALAD:0))*100)/100};
const fmt=n=>(Math.round(n*1000)/1000).toString().replace('.',',')+' DT';
const keyOf=(c,n,s)=>c+'|'+n+'|'+s;
const label=(c,n,s)=>(c==="Suppléments"?"+ ":"")+(c==="Pizza"||c==="Tacos"||c==="Baguette"||c==="Ciabatta"||c==="Makloub"||c==="Taco/Burger"?c+" ":"")+n+(s?" "+s:"");

const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const bizDay=ts=>{const d=new Date(ts||Date.now());if(d.getHours()<5)d.setDate(d.getDate()-1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function svcDate(ts){const b=bizDay(ts);let m=null;(state.history||[]).forEach(h=>{if(h.date&&(!m||h.date>m))m=h.date});if(!m)return b;const n=new Date(m+"T12:00:00");n.setDate(n.getDate()+1);const s=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");return s>b?s:b}
let state={costs:{},sales:[],history:[],expenses:[],orders:[],date:todayStr(),start:Date.now(),goal:{name:"Objectif",target:2200,deadline:"2026-12-05",entries:[{date:"2026-11-11",amt:80},{date:"2026-11-12",amt:60},{date:"2026-11-13",amt:80}]}};
let openSvc={};let histPer=null,histMode="month";
let cart={};      // key -> {c,n,s,p,q}
let tab=MENU[0].c, view="sale", dbDoc=null, toastT=null, confirming=null;

function lsGet(){try{return JSON.parse(localStorage.getItem("delbosco-pos")||"null")}catch(e){return null}}
function lsSet(){try{localStorage.setItem("delbosco-pos",JSON.stringify(state))}catch(e){}}
let dirtyAt=0;try{dirtyAt=+(localStorage.getItem("delbosco-dirty")||0)}catch(e){}
let syncing=false,attaching=null;
const wait=(ms)=>new Promise(r=>setTimeout(r,ms)),tmo=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
function setDirty(v){dirtyAt=v;try{v?localStorage.setItem("delbosco-dirty",String(v)):localStorage.removeItem("delbosco-dirty")}catch(e){}badge()}
function badge(){let b=document.getElementById("syncBadge");if(!b){b=document.createElement("div");b.id="syncBadge";b.style.cssText="position:fixed;z-index:30;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);font:600 11px/1.3 inherit;padding:5px 10px;border-radius:999px;background:#fff3cd;color:#664d03;border:1px solid #ffda6a;box-shadow:0 1px 4px rgba(0,0,0,.15);pointer-events:none";document.body.appendChild(b)}
  const off=navigator.onLine===false;if(!dirtyAt&&!off){b.hidden=true;return}b.hidden=false;b.textContent=off?(dirtyAt?"📴 Hors ligne · données gardées, envoi dès le retour du réseau":"📴 Hors ligne"):"⏳ Sauvegarde en attente…"}
const API="https://ekdoostkbycgnjojiqni.supabase.co/functions/v1/pos";
function askCode(){return new Promise(res=>{if(document.getElementById("codeBox"))return;const d=document.createElement("div");d.id="codeBox";d.style.cssText="position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:20px";d.innerHTML='<div class="card" style="max-width:340px;width:100%;margin:0"><h2>Code d\'accès</h2><p class="note">Entre le code de la caisse (une seule fois sur ce téléphone).</p><input type="text" id="codeIn" autocapitalize="characters" autocomplete="off" style="width:100%;font:inherit;padding:12px;border-radius:10px;border:1px solid var(--line);margin:8px 0"><button class="btn go" id="codeOk" style="width:100%">Valider</button></div>';document.body.appendChild(d);document.getElementById("codeOk").onclick=()=>{const v=document.getElementById("codeIn").value.trim().toUpperCase();if(!v)return;try{localStorage.setItem("delbosco-code",v)}catch(e){}d.remove();res(v)}})}
async function api(method,k,body){let code="";try{code=localStorage.getItem("delbosco-code")||""}catch(e){}
  const go=async c=>fetch(API+"?k="+k,{method,headers:{"x-code":c,"content-type":"application/json"},body:body?JSON.stringify(body):undefined});
  let r=await go(code);if(r.status===401){code=await askCode();r=await go(code)}
  if(r.status===409)return{conflict:true};if(!r.ok)throw new Error("http "+r.status);return r.json()}
const LIGHT=true;
let SENT=new Set();try{SENT=new Set(JSON.parse(localStorage.getItem("delbosco-sent")||"[]"))}catch(e){}
const expKey=x=>"e"+(x.id||x.label+"|"+x.amt);
function setSent(st){SENT=new Set([...(st.sales||[]).map(x=>"s"+x.id),...(st.expenses||[]).map(expKey)]);try{localStorage.setItem("delbosco-sent",JSON.stringify([...SENT]))}catch(e){}}
function mergeLight(srv,loc){const out=JSON.parse(JSON.stringify(srv));out.sales=out.sales||[];out.expenses=out.expenses||[];const hs=new Set(out.sales.map(x=>"s"+x.id)),he=new Set(out.expenses.map(expKey));let n=0;(loc.sales||[]).forEach(x=>{const k="s"+x.id;if(!hs.has(k)&&!SENT.has(k)){out.sales.push(x);hs.add(k);n++}});(loc.expenses||[]).forEach(x=>{const k=expKey(x);if(!he.has(k)&&!SENT.has(k)){out.expenses.push(x);he.add(k);n++}});out.sales.sort((a,b)=>(a.ts||a.id)-(b.ts||b.id));out.rv=Math.random().toString(36).slice(2)+Date.now().toString(36);return{out,n}}
const dbShim={get:async()=>{const r=await api("GET","state");return{exists:!!r.exists,data:()=>({data:r.value})}},set:async o=>{let rv="";try{rv=JSON.parse(o.data).rv||""}catch(e){}const r=await api("PUT","state",{k:"state",value:o.data,rv,expect:baseRv||undefined});if(r&&r.conflict)throw new Error("cas")}};
async function attachDb(){dbDoc=dbShim;return dbDoc}
let baseRv="";try{baseRv=localStorage.getItem("delbosco-baserv")||""}catch(e){}
const setBase=v=>{baseRv=v||"";try{localStorage.setItem("delbosco-baserv",baseRv)}catch(e){}};
let conflict=null;
function showConflict(){if(!conflict||$("#conf"))return;const d=document.createElement("div");d.id="conf";d.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px";
  d.innerHTML=`<div class="card" style="max-width:380px;width:100%;margin:0"><h2>⚠ Deux versions des données</h2><p class="note" style="font-size:14px;color:var(--tx)">Une autre version a été enregistrée sur le serveur (autre téléphone ou ancienne page). Choisis laquelle garder. L'autre est sauvegardée sur ce téléphone.</p><div class="row"><button class="btn go" id="cfMine">Garder ce téléphone</button><button class="btn ghost" id="cfSrv">Prendre le serveur</button></div></div>`;document.body.appendChild(d);
  $("#cfMine").onclick=()=>{try{localStorage.setItem("delbosco-backup-server",conflict.raw)}catch(e){}setBase(conflict.rv);conflict=null;d.remove();flush()};
  $("#cfSrv").onclick=()=>{try{localStorage.setItem("delbosco-backup-local",JSON.stringify(state))}catch(e){}try{const s=JSON.parse(conflict.raw);state=Object.assign(state,s);setBase(s.rv)}catch(e){}conflict=null;setDirty(0);lsSet();d.remove();render();toast("Version du serveur chargée")}}
async function flush(){if(syncing||!dirtyAt||conflict)return;if(!await attachDb()){badge();return}
  syncing=true;const mark=dirtyAt;let ok=false;
  try{const snap=await tmo(dbDoc.get(),8000);
    if(snap.exists){let rv="";const raw=snap.data().data;try{rv=JSON.parse(raw).rv||""}catch(e){}
      if(rv&&rv!==baseRv&&rv!==state.rv){let srv=null;try{srv=JSON.parse(raw)}catch(e){}if(srv&&(srv.history||[]).length===(state.history||[]).length){const m=mergeLight(srv,state);state=Object.assign({},srv,m.out);setBase(srv.rv);lsSet();render();if(m.n)toast("Données fusionnées")}else{conflict={raw,rv};syncing=false;showConflict();return}}}
    const wrv=state.rv;await tmo(dbDoc.set({data:JSON.stringify(state)}),8000);ok=true;setBase(wrv);setSent(state)}catch(e){}
  syncing=false;if(ok&&dirtyAt===mark){setDirty(0);if(window._wasPending){window._wasPending=false;toast("✓ Données sauvegardées")}}else{if(!ok)window._wasPending=true;badge()}
  if(ok&&dirtyAt&&dirtyAt!==mark)flush()}
async function save(){state.rv=Math.random().toString(36).slice(2)+Date.now().toString(36);lsSet();setDirty(Date.now());return flush()}
setInterval(()=>{if(dirtyAt)flush()},15000);
/* Rupture auto: pousse la liste des articles en rupture vers la plateforme clients (Vercel Edge Config) */
const EC_ID="ecfg_sgcbtucm5vxo9w3zh1dh0bd9dg1k",EC_TEAM="team_WjqAXlt3l9PkDvTctHg36j5z";
let outSt={last:null,err:"",busy:false,on:false,n:0};
try{outSt.last=localStorage.getItem("delbosco-out");outSt.on=localStorage.getItem("delbosco-outon")!=="0"}catch(e){}
function outKeys(){const s=new Set();(state.ings||[]).forEach(g=>{const n=normS(g.name);if(!["pain tacos","pain taco/burger","ciabatta","pain ciabatta","viande hachee","poulet grille","thon","jambon"].includes(n))return;const L=ingLeft(g);if(L==null||L>0)return;const PR={"viande hachee":/^viande hachee/,"poulet grille":/^(poulet|escalope)/,"thon":/^thon/,"jambon":/^jambon/};Object.keys(g.rec||{}).forEach(k=>{if(!(g.rec[k]>0))return;if(PR[n]&&!PR[n].test(normS(k.split("|")[1]||"")))return;s.add(k)})});return[...s].sort()}
function outPill(){let b=document.getElementById("outPill");if(!b){b=document.createElement("button");b.id="outPill";b.style.cssText="position:fixed;z-index:25;left:max(8px,env(safe-area-inset-left,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));font:600 11px/1.3 inherit;padding:6px 10px;border-radius:999px;background:var(--panel);color:var(--tx);border:1px solid var(--line);box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer";b.onclick=()=>syncOut(true);document.body.appendChild(b)}
  const k=outKeys();b.textContent=outSt.err?("⚠ Rupture auto : "+outSt.err):!outSt.on?"⚪ Activer rupture auto (plateforme)":k.length?("🔴 Rupture envoyée · "+k.length+" article"+(k.length>1?"s":"")):"🟢 Rupture auto · tout dispo";closedPill()}
function closedPill(){let b=document.getElementById("closedPill");if(!b){b=document.createElement("button");b.id="closedPill";b.style.cssText="position:fixed;z-index:25;left:max(8px,env(safe-area-inset-left,0px));bottom:calc(120px + env(safe-area-inset-bottom,0px));font:600 11px/1.3 inherit;padding:6px 10px;border-radius:999px;border:1px solid var(--line);box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer";b.onclick=()=>{state.closed=!state.closed;save();closedPill();syncOut(true)};document.body.appendChild(b)}
  b.textContent=state.closed?"🌙 Plateforme fermée · toucher pour rouvrir":"🟢 Plateforme ouverte · toucher pour fermer";b.style.background=state.closed?"#16213e":"var(--panel)";b.style.color=state.closed?"#fff":"var(--tx)"}
async function syncOut(manual){
  if(LIGHT)return;
  if(outSt.busy)return;if(!manual&&!outSt.on)return;
  const keys=outKeys(),pro=Object.assign({},promoOn()),val={out:keys,promos:pro,closed:!!state.closed},js=JSON.stringify(val);if(!manual&&js===outSt.last){outPill();return}
  outSt.busy=true;
  try{await tmo(api("PUT","out",{k:"out",value:js,rv:String(Date.now())}),12000);
    outSt.last=js;outSt.err="";outSt.on=true;try{localStorage.setItem("delbosco-out",js);localStorage.setItem("delbosco-outon","1")}catch(e){}
    if(manual)toast("✓ Plateforme mise à jour")}
  catch(e){if(e){outSt.err=navigator.onLine===false?"hors ligne":"échec, nouvel essai"}}
  outSt.busy=false;outPill()}
setInterval(()=>syncOut(false),20000);setTimeout(()=>{outPill();syncOut(false)},4000);
async function pull(){if(dirtyAt||syncing||conflict||navigator.onLine===false)return;try{const snap=await tmo(dbDoc.get(),10000);if(snap.exists&&!dirtyAt&&!syncing){const d=JSON.parse(snap.data().data);if(d.rv&&d.rv!==baseRv&&d.rv!==state.rv){state=Object.assign(state,d);setBase(d.rv);setSent(state);lsSet();render();toast("Données mises à jour")}}}catch(e){}}
async function syncAll(){await attachDb();if(dirtyAt)await flush();else await pull()}
window.addEventListener("online",()=>{badge();syncAll()});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncAll()});window.addEventListener("pageshow",()=>syncAll());setInterval(()=>{if(document.visibilityState==="visible")syncAll()},30000);window.addEventListener("offline",badge);
async function load(){
  const l=lsGet(); if(l) state=Object.assign(state,l);
  render();badge();
  try{
    if(!await attachDb()) return;
    if(dirtyAt){await flush();return}
    const snap=await tmo(dbDoc.get(),10000);
    if(snap.exists){
      const d=JSON.parse(snap.data().data);
      if(!l || (d.sales.length+d.history.length)>=(l.sales.length+l.history.length)) state=Object.assign(state,d);
      setBase(d.rv);setSent(state);lsSet(); render();
    } else if(l){ await dbDoc.set({data:JSON.stringify(state)}); }
  }catch(e){}
}

function toast(t){const el=$("#toast");el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,1800)}
let discPct=0,discCustom=false;
const promoOn=()=>{const t=bizDay();if(state.promoDate!==t){state.promos={};const P=state.promoPlan;if(P&&t>=P.from&&t<=P.to)state.promos=Object.assign({},P.promos);state.promoDate=t}return state.promos||(state.promos={})};
const promoP=(c,n,s,p)=>{const d=promoOn()[keyOf(c,n,s)];return d>0?Math.round(p*(100-d)/5)/20:p};const cartGross=()=>Object.values(cart).reduce((a,l)=>a+l.p*l.q,0);const cartTotal=()=>Math.round(cartGross()*(100-discPct))/100;
const cartCount=()=>Object.values(cart).reduce((a,l)=>a+l.q,0);

const FROM_CH=["Mozzarella","Gruyère","Emmental","Cheddar","Camembert"],DB4=["Mozzarella","Gruyère","Emmental","Cheddar"];
const needF=c=>c==="Tacos"||c==="Taco/Burger",needS=c=>needF(c)||c==="Makloub"||c==="Baguette"||c==="Ciabatta",autoF=(c,n)=>c==="Taco/Burger"&&n==="Del Bosco";
let pickF=null,pickS=null;
const SAUCES=["Sauce Delbosco","Sauce Spicy","Sauce Pesto","Sauce Burger","Sauce Moutarde","Mayonaisse","Barbecue","Ketchup"],OLDS=SAUCES.slice(0,5),sauceG=()=>state.sauceG>0?state.sauceG:20,sauceKey=n=>n==="Mayonnaise mfawe7"?"Mayonaisse":n,sauceLbl=f=>f==="Mayonaisse"?"Mayonnaise":f.replace("Sauce ","");
const sauceCost=()=>{const ps=(state.ings||[]).filter(g=>SAUCES.includes(sauceKey(g.name))).map(g=>ingPrice(g)).filter(p=>p!=null);return ps.length?3*sauceG()*ps.reduce((a,b)=>a+b,0)/ps.length:0};
function askS(c,n,s,p,fr){pickS={c,n,s,p,fr,sel:[]};render()}
const SRCS=["Emporter","Livraison","Sur place","Plateforme"];let saleSrc="Emporter";
let pickB=null;const BFP3=3,pizBF=new Set();
function addF(c,n,s,p){if(c==="Pizza"&&(s==="Moy."||s==="Fam.")&&pizBF.has(n)){add(c,n,s,p);add("Suppléments","Bordure farcie","",BFP3);return}if(!needF(c)){if(needS(c))askS(c,n,s,p);else add(c,n,s,p);return}if(autoF(c,n))askS(c,n,s,p,DB4.slice());else{pickF={c,n,s,p};render()}}
function add(c,n,s,p,fr,sc){const k=keyOf(c,n,s);cart[k]=cart[k]||{c,n,s,p,q:0,frl:[],scl:[]};cart[k].q++;if(fr){cart[k].frl=cart[k].frl||[];cart[k].frl.push(fr)}if(sc){cart[k].scl=cart[k].scl||[];cart[k].scl.push(sc)}render()}
function change(k,d){const l=cart[k];l.q+=d;if(d<0&&l.frl&&l.frl.length)l.frl.pop();if(d<0&&l.scl&&l.scl.length)l.scl.pop();if(l.q<=0)delete cart[k];render()}

function pay(){
  const lines=Object.values(cart).map(l=>{const o={c:l.c,n:l.n,s:l.s,p:l.p,q:l.q};if(l.frl&&l.frl.length){o.fr=l.frl.flat();o.frq=l.frl.length}if(l.scl&&l.scl.length)o.scl=l.scl.map(x=>x.slice());return o});
  if(!lines.length)return;
  if(!state.sales.length){state.start=Date.now();if(!state.dateSet)state.date=svcDate()}
  const sl={id:Date.now(),ts:Date.now(),lines,total:cartTotal(),src:saleSrc};if(discPct>0){sl.disc=discPct;sl.gross=cartGross()}state.sales.push(sl);if(state.closed&&state.sales.length===1){state.closed=false;setTimeout(()=>{closedPill();syncOut(true)},300)}
  toast("Vente enregistrée : "+fmt(cartTotal()));
  cart={};discPct=0;saleSrc="Emporter";save();render();showTicket(sl);
}

function ticketText(sl){
  const d=new Date(sl.ts),pad=x=>String(x).padStart(2,"0"),L=[];
  L.push("PIZZERIA DEL BOSCO","Taco/Burger","Corniche Kayas Jdid, Bizerte","Tél : 55 334 560",pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()+" "+pad(d.getHours())+":"+pad(d.getMinutes()),"------------------------------");
  sl.lines.forEach(l=>{L.push(l.q+" × "+label(l.c,l.n,l.s)+" = "+fmt(l.p*l.q));if(l.fr&&l.fr.length)L.push("   "+[...new Set(l.fr)].join(", "));if(l.scl&&l.scl.length)L.push("   Sauces : "+[...new Set(l.scl.flat())].map(sauceLbl).join(", "))});
  L.push("------------------------------");
  if(sl.disc>0)L.push("Sous-total : "+fmt(sl.gross),"Remise "+sl.disc+"% : -"+fmt(sl.gross-sl.total));
  L.push("TOTAL : "+fmt(sl.total),"","Merci et à bientôt !");
  return L.join("\n");
}
function showTicket(sl){
  const old=document.getElementById("tkt");if(old)old.remove();
  const t=ticketText(sl),d=document.createElement("div");d.id="tkt";
  d.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px";
  d.innerHTML=`<div style="background:var(--panel);color:var(--tx);border-radius:16px;max-width:380px;width:100%;max-height:92vh;overflow:auto;padding:16px"><h2 style="margin:0 0 8px;font-size:17px">Ticket</h2><pre id="tktTxt" style="background:#fff;color:#000;border-radius:10px;padding:12px;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;margin:0 0 10px"></pre><input id="tktTel" type="tel" inputmode="tel" placeholder="Téléphone du client (optionnel)" style="width:100%;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line);background:var(--chip);color:var(--tx);margin-bottom:10px"><div style="display:flex;gap:8px;flex-wrap:wrap"><a id="tktWa" class="btn" target="_blank" rel="noopener" style="flex:1 1 100%;background:#1a7f3c;color:#fff;text-align:center;text-decoration:none">Envoyer sur WhatsApp</a><button class="btn ghost" id="tktCp" style="flex:1">Copier</button><button class="btn ghost" id="tktX" style="flex:1">Fermer</button></div><p class="note" style="margin:8px 0 0">Imprimante : copie le ticket puis colle-le dans l'application de ton imprimante.</p></div>`;
  document.body.appendChild(d);document.getElementById("tktTxt").textContent=t;
  const wa=()=>{const n=document.getElementById("tktTel").value.replace(/\D/g,"").replace(/^216/,"");document.getElementById("tktWa").href="https://wa.me/"+(n.length===8?"216"+n:"")+"?text="+encodeURIComponent(t)};
  wa();document.getElementById("tktTel").oninput=wa;
  document.getElementById("tktX").onclick=()=>d.remove();
  document.getElementById("tktCp").onclick=async()=>{try{await navigator.clipboard.writeText(t);toast("Ticket copié")}catch(e){const r=document.createRange();r.selectNodeContents(document.getElementById("tktTxt"));const g=getSelection();g.removeAllRanges();g.addRange(r);toast("Sélectionné : copie-le")}};
}
function logAct(a,x,m){state.log=state.log||[];state.log.unshift({ts:Date.now(),a,t:x,m:m||0});state.log=state.log.slice(0,200)}
function undoLast(){const s=state.sales[state.sales.length-1];if(s)logAct("Vente annulée",s.lines.map(l=>l.q+"× "+label(l.c,l.n,l.s)).join(", "),s.total);state.sales.pop();save();render();toast("Dernière vente annulée")}

function aggregate(sales){
  const m={};let total=0,count=0;
  sales.forEach(s=>{total+=s.total;s.lines.forEach(l=>{const k=keyOf(l.c,l.n,l.s);m[k]=m[k]||{c:l.c,n:l.n,s:l.s,q:0,amt:0};m[k].q+=l.q;m[k].amt+=l.q*l.p;count+=l.q;if(l.frq){m[k].frq=(m[k].frq||0)+l.frq;m[k].fr=m[k].fr||{};(l.fr||[]).forEach(x=>m[k].fr[x]=(m[k].fr[x]||0)+1)}if(l.scl&&l.scl.length){m[k].scq=(m[k].scq||0)+l.scl.length;m[k].sc=m[k].sc||{};l.scl.flat().forEach(x=>m[k].sc[x]=(m[k].sc[x]||0)+1)}})});
  const order=MENU.map(x=>x.c);
  const rows=Object.values(m).sort((a,b)=>(order.indexOf(a.c)+100)%100-(order.indexOf(b.c)+100)%100||b.q-a.q);
  return{rows,total,count};
}
const sumExp=l=>(l||[]).reduce((a,e)=>a+e.amt,0);
const advWho=e=>{const m=(e.label||"").match(/^\s*(?:avance\s*)?(nour|ramzi)\b/i);return m?m[1][0].toUpperCase()+m[1].slice(1).toLowerCase():null};
const advList=l=>(l||[]).filter(advWho);const othList=l=>(l||[]).filter(e=>!advWho(e));
const advBy=l=>{const o={};advList(l).forEach(e=>{const w=advWho(e);o[w]=(o[w]||0)+e.amt});return o};
const advTxt=l=>{const o=advBy(l);return Object.keys(o).map(k=>k+" "+fmt(o[k])).join(" · ")};
const expLabel=e=>advWho(e)?"Avance · "+advWho(e):e.label+(e.grams?" (+"+fmtQ((state.ings||[]).find(x=>x.id===e.ing),e.grams)+" stock)":"");
const dayLabel=s=>{try{return new Date(s+"T12:00:00").toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return s}};
const hhmm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
function reportText(a,date,start,end,exps){
  const ex=sumExp(exps);
  let t="DEL BOSCO · Rapport de service\n"+dayLabel(date)+" · "+hhmm(start)+" → "+hhmm(end)+"\n\n";
  a.rows.forEach(r=>t+=r.q+" × "+label(r.c,r.n,r.s)+" = "+fmt(r.amt)+"\n");
  t+="\nArticles vendus : "+a.count+"\nRECETTE : "+fmt(a.total);
  if(exps&&exps.length){const ot=othList(exps),ad=advList(exps);if(ot.length){t+="\n\nDépenses (masrouf) :\n";ot.forEach(e=>t+="- "+e.label+" : "+fmt(e.amt)+"\n");t+="Total dépenses : "+fmt(sumExp(ot))}if(ad.length){t+="\n\nAvances :\n";ad.forEach(e=>t+="- "+advWho(e)+" : "+fmt(e.amt)+"\n");t+="Total avances : "+fmt(sumExp(ad))}}
  return t+"\n\nNET : "+fmt(a.total-ex);
}
function mergeRows(list){const m={};list.forEach(h=>h.rows.forEach(r=>{const k=keyOf(r.c,r.n,r.s);m[k]=m[k]||{c:r.c,n:r.n,s:r.s,q:0,amt:0};m[k].q+=r.q;m[k].amt+=r.amt}));const order=MENU.map(x=>x.c);return Object.values(m).sort((a,b)=>(order.indexOf(a.c)+100)%100-(order.indexOf(b.c)+100)%100||b.q-a.q)}
function dayReportText(date,list){
  const rows=mergeRows(list);const rec=list.reduce((a,h)=>a+h.total,0);const exps=list.flatMap(h=>h.expenses||[]);const ex=sumExp(exps);
  let t="DEL BOSCO · Rapport du jour\n"+dayLabel(date)+" · "+list.length+" service"+(list.length>1?"s":"")+"\n\n";
  rows.forEach(r=>t+=r.q+" × "+label(r.c,r.n,r.s)+" = "+fmt(r.amt)+"\n");
  t+="\nRECETTE : "+fmt(rec);
  if(exps.length){const ot=othList(exps),ad=advList(exps);if(ot.length){t+="\n\nDépenses (masrouf) :\n";ot.forEach(e=>t+="- "+e.label+" : "+fmt(e.amt)+"\n");t+="Total dépenses : "+fmt(sumExp(ot))}if(ad.length){t+="\n\nAvances :\n";ad.forEach(e=>t+="- "+advWho(e)+" : "+fmt(e.amt)+"\n");t+="Total avances : "+fmt(sumExp(ad))}}
  return t+"\n\nNET : "+fmt(rec-ex);
}
function ensureCharges(){
  if(!Array.isArray(state.charges))state.charges=[{id:"c1",name:"Loyer",amt:1000},{id:"c2",name:"Électricité, eau, internet, gaz",amt:200}];
  if(!state.chv2){state.chv2=1;const l=state.charges.find(c=>c.name==="Loyer");if(l&&l.amt===1200)l.amt=1000;
    const sm=["Électricité","Eau","Internet","Gaz"],ss=state.charges.filter(c=>sm.includes(c.name));
    if(ss.length&&ss.every(c=>!c.amt)){state.charges=state.charges.filter(c=>!sm.includes(c.name));state.charges.push({id:"c2",name:"Électricité, eau, internet, gaz",amt:200})}}
}
const chargesDay=()=>Math.round((state.charges||[]).reduce((a,c)=>a+(c.amt||0),0)/30*100)/100;
function ingPrice(g){
  if(g.price>0)return g.pc?g.price:g.price/1000/((g.yield||100)/100);
  if(g.prepRec){let c=0,q=0;Object.entries(g.prepRec).forEach(([id,gr])=>{const r=state.ings.find(x=>x.id===id);if(!r||r===g)return;const p=ingPrice(r);q+=gr;if(p!=null)c+=gr*p});if(q>0&&c>0)return c/q}
  let a=0,q=0;const f=e=>{if(e.ing===g.id&&e.grams>0){a+=e.amt;q+=e.grams}};state.history.forEach(h=>(h.expenses||[]).forEach(f));(state.expenses||[]).forEach(f);return q>0?a/q:null}
function buildDetail(rows,total){
  const use=[];let mat=0;
  (state.ings||[]).forEach(g=>{const u=ingUse(g,rows);if(u<=0)return;const p=ingPrice(g),c=p!=null?u*p:null;if(c!=null)mat+=c;use.push({n:g.name,pc:!!g.pc,g:u,c})});
  const sal=rows.filter(r=>SALCATS.includes(r.c)).reduce((a,r)=>a+r.q,0);
  if(sal>0){const c=Math.round(sal*SALAD*100)/100;mat+=c;use.push({n:"Salades ("+fmt(SALAD)+" par article)",pc:true,g:sal,c})}
  use.sort((x,y)=>(y.c||0)-(x.c||0));
  const chg=chargesDay();
  return{use,mat:Math.round(mat*100)/100,chg,benef:Math.round((total-mat-chg)*100)/100};
}
function detailText(h){
  const d=(h.rows&&h.rows.length)?buildDetail(h.rows,h.total):(h.det||buildDetail([],h.total)),ex=sumExp(h.expenses||[]);
  let t="DEL BOSCO · Rapport détaillé\n"+dayLabel(h.date)+" · "+hhmm(h.start)+" → "+hhmm(h.end)+"\n\n";
  (h.rows||[]).forEach(r=>t+=r.q+" × "+label(r.c,r.n,r.s)+" = "+fmt(r.amt)+"\n");
  t+="\nRECETTE : "+fmt(h.total)+" ("+h.count+" articles)\n\nINGRÉDIENTS CONSOMMÉS\n";
  if(!d.use.length)t+="(aucun suivi)\n";
  d.use.forEach(u=>t+=u.n+" : "+fmtQ({pc:u.pc},u.g)+(u.c!=null?" · "+fmt(u.c):" · prix ?")+"\n");
  t+="Coût des matières : "+fmt(d.mat)+"\n\nCHARGES DU JOUR (mois ÷ 30)\n";
  (state.charges||[]).filter(c=>c.amt>0).forEach(c=>t+=c.name+" : "+fmt(Math.round(c.amt/30*100)/100)+"\n");
  t+="Total charges : "+fmt(d.chg)+"\n\nBÉNÉFICE RÉEL : "+fmt(d.benef)+"\n(recette − matières − charges)\n";
  t+="\nNet caisse (recette − dépenses) : "+fmt(h.total-ex)+(advList(h.expenses||[]).length?"\nAvances : "+advTxt(h.expenses):"");
  return t;
}
let wkSel=null;
function weekText(k,L){
  const dOf=h=>h.date||new Date(h.start).toISOString().slice(0,10);
  const f=x=>x.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
  const e=new Date(k+"T12:00:00");e.setDate(e.getDate()+6);
  const days=L.slice().sort((x,y)=>dOf(x)<dOf(y)?-1:1);
  const all=days.flatMap(h=>h.rows||[]),tot=days.reduce((a,h)=>a+h.total,0),cnt=days.reduce((a,h)=>a+(h.count||0),0);
  const d=buildDetail(all,tot),chg=Math.round(chargesDay()*days.length*100)/100,benef=Math.round((tot-d.mat-chg)*100)/100;
  const ex=days.flatMap(h=>h.expenses||[]),dp=sumExp(othList(ex)),av=sumExp(advList(ex));
  let t="DEL BOSCO · Rapport de la semaine\n"+f(new Date(k+"T12:00:00"))+" → "+f(e)+"\n\nPAR JOUR\n";
  days.forEach(h=>{const x=buildDetail(h.rows||[],h.total);t+=f(new Date(dOf(h)+"T12:00:00"))+" : recette "+fmt(h.total)+" · matières "+fmt(x.mat)+" · charges "+fmt(x.chg)+" · bénéfice "+fmt(x.benef)+"\n"});
  t+="\nTOTAL SEMAINE ("+days.length+" services, "+cnt+" articles)\nRecette : "+fmt(tot)+"\n\nINGRÉDIENTS CONSOMMÉS\n";
  d.use.forEach(u=>t+=u.n+" : "+fmtQ({pc:u.pc},u.g)+(u.c!=null?" · "+fmt(u.c):" · prix ?")+"\n");
  t+="Coût des matières : "+fmt(d.mat)+"\nCharges ("+days.length+" j × "+fmt(chargesDay())+") : "+fmt(chg)+"\n\nBÉNÉFICE RÉEL SEMAINE : "+fmt(benef)+"\n(recette − matières − charges)\n\nDépenses (achats…) : "+fmt(dp)+"\nAvances : "+fmt(av);
  return t;
}
function closeService(){
  if(LIGHT){toast("La clôture se fait depuis la caisse principale");return}
  const a=aggregate(state.sales);const ex=sumExp(state.expenses);
  const first=state.sales.length?Math.min(...state.sales.map(x=>x.ts||x.id)):Date.now();
  const hh={date:state.dateSet?state.date:svcDate(first),start:state.start,end:Date.now(),total:a.total,count:a.count,sales:state.sales.length,rows:a.rows,expenses:state.expenses,expTotal:ex,net:a.total-ex};
  {const H={},S={};state.sales.forEach(x=>{const h=new Date(x.ts||x.id).getHours(),k=x.src||"Emporter";H[h]=H[h]||{n:0,amt:0};H[h].n++;H[h].amt+=x.total;S[k]=S[k]||{n:0,amt:0};S[k].n++;S[k].amt+=x.total});hh.hours=H;hh.src=S}
  hh.det=buildDetail(a.rows,a.total);logAct("Service clôturé","Recette "+fmt(a.total)+" · "+a.count+" articles",a.total);state.history.unshift(hh);state.lastRep=detailText(hh);try{navigator.clipboard.writeText(state.lastRep).catch(()=>{})}catch(e){}
  state.history=state.history.slice(0,200);
  state.sales=[];state.expenses=[];state.dateSet=false;state.date=svcDate();state.start=Date.now();confirming=null;save();render();toast("Service clôturé");
}
function addExpense(){
  const l=$("#exL").value.trim(),v=parseFloat(($("#exA").value||"").replace(",","."));
  if(!l||!(v>0)){toast("Écris le nom et le prix");return}
  const e={id:Date.now()+Math.random().toString(36).slice(2,6),label:l,amt:v},m=LIGHT?null:(ingFromLabel(l)||ingAuto(l,v));if(m){e.ing=m.g.id;e.grams=m.grams;m.g.bought=(m.g.bought||0)+m.grams}
  state.expenses.push(e);save();render();toast(m?"Ajouté au stock : +"+fmtQ(m.g,m.grams):"Dépense ajoutée");
}
async function copyTxt(t){try{await navigator.clipboard.writeText(t);toast("Rapport copié")}catch(e){toast("Copie impossible")}}