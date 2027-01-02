// Cache para o app abrir rápido. Os dados do Firebase (Auth e Firestore) nunca passam por aqui.
const CACHE = 'ide-financeiro-v2';

// Arquivos com versão fixa na URL: podem vir direto do cache
const FIXOS = ['https://www.gstatic.com/firebasejs/', 'https://fonts.gstatic.com/', 'https://cdn.jsdelivr.net/npm/exceljs@'];
// Bibliotecas sem versão fixa: usa o cache e atualiza em segundo plano
const BIBLIOTECAS = ['https://unpkg.com/', 'https://cdn.jsdelivr.net/npm/chart.js', 'https://fonts.googleapis.com/'];

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

async function buscar(request) {
  const resposta = await fetch(request);
  if (resposta.ok || resposta.type === 'opaque') {
    const cache = await caches.open(CACHE);
    await cache.put(request, resposta.clone());
  }
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = request.url;

  if (url.startsWith(self.location.origin + '/')) {
    // Arquivos do app: rede primeiro, para não misturar versões; cache se estiver sem internet
    event.respondWith(buscar(request).catch(async () => (await caches.match(request)) || Response.error()));
  } else if (FIXOS.some((p) => url.startsWith(p))) {
    event.respondWith(caches.match(request).then((salvo) => salvo || buscar(request)));
  } else if (BIBLIOTECAS.some((p) => url.startsWith(p))) {
    const rede = buscar(request);
    event.waitUntil(rede.catch(() => {}));
    event.respondWith(caches.match(request).then((salvo) => salvo || rede));
  }
});
