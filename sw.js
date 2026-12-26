const cacheName='jogodogugu-6';
const arquivos=[
  './','./index.html','./cartas.js','./mesa.js','./mesa.css',
  './grao.svg','./fibras.svg','./bevan.woff','./regular.woff','./bold.woff',
  './manifest.webmanifest','./icone.svg','./favicon.ico','./apple-touch-icon.png',
  './icon-192.png','./icon-512.png','./maskable-512.png'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(arquivos.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const id of await caches.keys()) if(id.startsWith('jogodogugu-')&&id!==cacheName) await caches.delete(id);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); u.search=''; u.hash='';
  if(e.request.method==='GET'&&arquivos.some(f=>new URL(f,self.registration.scope).href===u.href))
    e.respondWith(caches.open(cacheName).then(async c=>await c.match(u.href)||fetch(e.request)));
});
