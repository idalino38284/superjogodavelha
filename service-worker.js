/* =========================================================
   Service Worker do Super Jogo da Velha
   Responsável por deixar o jogo funcionando OFFLINE e
   permitir que ele seja INSTALADO (PWA).

   IMPORTANTE: este arquivo fica na RAIZ do projeto (junto do
   index.html). Um service worker só controla as páginas que
   estão na mesma pasta dele ou abaixo. Como o index.html está
   na raiz, o service worker também precisa estar aqui.
   ========================================================= */

const NOME_CACHE = "super-velha-v3";

// Caminhos RELATIVOS (funcionam tanto localmente quanto no GitHub Pages,
// onde o site fica em usuario.github.io/nome-do-repositorio/).
const ARQUIVOS_ESSENCIAIS = [
  "./",
  "./index.html",
  "./css/estilo.css",
  "./js/jogo.js",
  "./SRC/manifest.json",
  "./SRC/icones/icone.svg",
  "./SRC/icones/icone-192.png",
  "./SRC/icones/icone-512.png"
];

// Instalação: guarda os arquivos no cache
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(NOME_CACHE).then((cache) => cache.addAll(ARQUIVOS_ESSENCIAIS))
  );
  self.skipWaiting();
});

// Ativação: limpa caches antigos de versões anteriores
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== NOME_CACHE).map((c) => caches.delete(c)))
    )
  );
  self.clients.claim();
});

// Busca: tenta usar o cache primeiro; se não achar, busca na rede
self.addEventListener("fetch", (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((resposta) => resposta || fetch(evento.request))
  );
});
