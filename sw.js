// Service Worker — deixa o site instalável e funcional offline (PWA).
// Só ativa em HTTPS ou localhost.
//
// Ao adicionar/renomear arquivos, atualize ASSETS e aumente a versão do CACHE.
// Se UM arquivo da lista não existir, a instalação inteira falha.
const CACHE = "carlostt-v7";

const ASSETS = [
  "./",
  "index.html",
  "sobre.html",
  "portfolio.html",
  "duvidas.html",
  "contato.html",
  "agendar.html",
  "privacidade.html",
  "assets/css/style.css",
  "assets/js/config.js",
  "assets/js/main.js",
  "assets/img/icon.svg",
  "assets/img/carlos-tatuador.jpeg",
  "assets/img/tatuador-carlos.jpeg",
  "assets/img/blackwork.jpeg",
  "assets/img/fine-line.jpeg",
  "assets/img/dark-tattoo.jpeg",
  "assets/img/dark-tattoo1.jpeg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(
        chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Só trata GET do próprio site (fontes e mapa passam direto).
  // Vídeo fica de fora: usa requisições parciais (Range), que o cache não suporta.
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.endsWith(".mp4")) {
    return;
  }

  // Network-first: online usa sempre a versão mais nova; offline cai no cache.
  event.respondWith(
    fetch(req)
      .then((resp) => {
        const copia = resp.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copia));
        return resp;
      })
      .catch(() => caches.match(req).then((c) => c || caches.match("index.html")))
  );
});
