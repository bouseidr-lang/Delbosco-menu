const C="caisse-v3";const SHELL=["./","index.html","app1.js","app2.js","app3.js","app4.js","app5.js","manifest.webmanifest","icon-192.png","icon-512.png"];
const put=async(c,u)=>{try{const r=await fetch(u,{cache:"reload"});if(r&&r.ok&&!r.redirected)await c.put(u,r)}catch(e){}};
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>put(c,u)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname.endsWith("supabase.co"))return;
 const nav=r.mode==="navigate";
 e.respondWith((async()=>{const c=await caches.open(C);
  const hit=await c.match(nav?"./":r,{ignoreSearch:true})||(nav?await c.match("index.html"):null);
  const net=fetch(r).then(res=>{if(res&&res.ok&&!res.redirected&&u.origin===location.origin)c.put(nav?"./":r,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||Response.error()})())});
