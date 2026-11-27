// غيّر رقم الإصدار عند تعديل أي ملف غير history.csv
const VERSION="history12-v1", DATA="history12-data", CSV="history.csv";
const FILES=["fonts/AppArabic-400.woff", "fonts/AppLatin-400.woff", "fonts/AppLatin-700.woff", "./", "index.html", "manifest.webmanifest", "assets/history.png", "assets/exit.png", "assets/home.png", "assets/speaker.png", "assets/mute.png", "assets/about.png", "assets/facebook.png", "assets/next.png", "assets/prev.png", "assets/result.png", "assets/exceed.png", "assets/review.png", "assets/new.png", "assets/return.png", "assets/timer.png", "assets/n1.png", "assets/n2.png", "assets/n3.png", "assets/n4.png", "assets/t.png", "assets/f.png", "assets/pass.png", "assets/fail.png", "assets/passlogo.png", "assets/timeless.png", "assets/hiscover.jpg", "assets/click.mp3", "assets/pass.mp3", "assets/fail.mp3", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const fresh=url=>fetch(url,{cache:"reload"}).then(r=>{if(!r.ok)throw new Error(url);return r});
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const shell=await caches.open(VERSION);
 await Promise.all(FILES.map(async f=>shell.put(f,await fresh(f))));
 await(await caches.open(DATA)).put(CSV,await fresh(CSV));
 await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("history12-")&&k!==VERSION&&k!==DATA)await caches.delete(k);
 await self.clients.claim()})()));
// الأسئلة: من الخادم أولاً، ومن النسخة المحفوظة عند انقطاع الاتصال أو بطئه
async function data(request){const cache=await caches.open(DATA);
 try{const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
  const res=await fetch(request.url,{cache:"no-store",signal:ctl.signal}),body=await res.arrayBuffer();clearTimeout(timer);
  const head=new TextDecoder().decode(body.slice(0,200));
  if(!res.ok||!/Ch[^;,]*[;,]\s*Lrn/.test(head))throw new Error("bad data");
  const make=()=>new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8"}});
  await cache.put(CSV,make());return make()}
 catch(e){return(await cache.match(CSV))||Response.error()}}
// باقي الملفات: من النسخة المحفوظة (مع دعم طلبات الصوت المجزأة في Safari)
async function asset(request){const cache=await caches.open(VERSION);
 const hit=await cache.match(request,{ignoreSearch:true});if(!hit)return fetch(request);
 const m=/bytes=(\d+)-(\d*)/.exec(request.headers.get("range")||"");if(!m)return hit;
 const buf=await hit.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(start,end+1),{status:206,headers:{"Content-Type":hit.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${start}-${end}/${buf.byteLength}`,"Content-Length":String(end-start+1)}})}
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/"+CSV)){if(!url.searchParams.has("fresh"))e.respondWith(data(e.request));return}
 e.respondWith(asset(e.request))});
