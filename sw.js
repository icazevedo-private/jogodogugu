const cacheName='jogodogugu-19';
const arquivos=[
  './','./index.html','./cartas.js','./mesa.js','./mesa.css',
  './partida.css','./partida.js','./trilha.js','./estudio.jpg','./dados.mp3',
  './grao.svg','./fibras.svg','./bevan.woff','./regular.woff','./bold.woff',
  './manifest.webmanifest','./icone.svg','./favicon.ico','./apple-touch-icon.png',
  './icon-192.png','./icon-512.png','./maskable-512.png'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(arquivos.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const id of await caches.keys()) if(id.startsWith('jogodogugu-')&&id!==cacheName) await caches.delete(id);
  await self.clients.claim();
})()));
const urlCartas = new URL('./cartas.js',self.registration.scope).href;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  u.search=''; u.hash='';
  if(e.request.method!=='GET'||!arquivos.some(f=>new URL(f,self.registration.scope).href===u.href))return;
  e.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    if(u.href!==urlCartas)return (await cache.match(u.href)) || fetch(e.request);

    // Mesmo sem trocar o service worker, buscar a edição publicada ao abrir
    // o jogo ou a impressão. Conservar a última versão válida para uso offline.
    try {
      const resposta = await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(6000)});
      if(resposta.ok && /javascript/i.test(resposta.headers.get('content-type')||'')){
        await cache.put(urlCartas,resposta.clone()).catch(()=>{});
        return resposta;
      }
      return (await cache.match(urlCartas)) || resposta;
    } catch(erro) {
      const local = await cache.match(urlCartas);
      if(local)return local;
      throw erro;
    }
  })());
});
