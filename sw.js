/* drena.co.kr — 서비스 워커 (v6.0 · 2026-12-15)
   ---------------------------------------------------------------
   목적 ① 거제훈련원처럼 40명이 한 회선에 몰려도 그림·소리를 다시
        받지 않게 하고 ② 지하·비행기처럼 회선이 끊겨도 앱이 열리게.
   · 화면(HTML):  Network-First — 새 버전이 올라오면 즉시 받고,
                  회선이 없을 때만 폰에 든 캐시로 엽니다.
   · 그림·아이콘:  Cache-First — 한 번 받은 그림은 다시 받지 않습니다.
                  (주소에 붙는 ?v=FIG_V 는 그대로 살립니다. 그래야
                   그림을 새로 올렸을 때 새 그림이 뜹니다.)
   · 소리(audio): Stale-While-Revalidate — 폰에 든 소리로 곧바로 틀고,
                  뒤에서 조용히 새 파일을 받아 둡니다.
   · CACHE_NAME 에 버전을 넣어, 새 워커가 켜질 때 옛 캐시는 지웁니다.
   ---------------------------------------------------------------
   ※ 소리 요청에 Range 헤더가 붙으면(안드로이드 크롬이 흔히 그럽니다)
     캐시에 넣지 않고 그대로 회선으로 보냅니다. 잘린 조각을 캐시에
     담으면 다음 재생이 그 조각에서 끊기기 때문입니다.               */

const CACHE_NAME = "drena-v6.0";
const SHELL = [
  "/lymph/",
  "/lymph/manifest.webmanifest",
  "/icon-192-lymph.png",
  "/icon-512-lymph.png",
  "/icon-180-lymph.png",
  "/favicon-64-lymph.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    /* 하나가 실패해도 설치는 끝냅니다 — 회선이 느린 현장에서 멈추지 않게 */
    await Promise.all(SHELL.map(function (url) {
      return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; })
                         .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function sameOrigin(url) {
  return url.origin === self.location.origin;
}

/* 화면 열기 — 새 버전 먼저, 없으면 캐시 */
async function networkFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(req, res.clone()).catch(function () {});
    return res;
  } catch (e) {
    /* ?v= 같은 꼬리표가 달려도 같은 화면을 찾도록 ignoreSearch */
    const hit = (await cache.match(req, { ignoreSearch: true })) ||
                (await cache.match("/lymph/")) ||
                (await cache.match("/lymph/index.html"));
    if (hit) return hit;
    return new Response(
      "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>" +
      "<body style='font-family:system-ui;background:#F5EBD9;color:#3A342B;padding:32px;line-height:1.7'>" +
      "<h2 style='margin:0 0 12px'>아직 인터넷이 연결되지 않았어요</h2>" +
      "<p>한 번 열어 둔 뒤에는 회선 없이도 앱이 열립니다. 잠시 뒤 다시 열어 주세요.</p></body>",
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }
}

/* 그림·아이콘 — 폰에 있으면 그대로, 없으면 받아서 저장 */
async function cacheFirst(req) {
  const cache = await caches.open(CACHE_NAME);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.status === 200) cache.put(req, res.clone()).catch(function () {});
  return res;
}

/* 소리 — 폰에 있으면 바로 틀고, 뒤에서 새 파일로 조용히 갈아 둡니다 */
async function staleWhileRevalidate(req) {
  const cache = await caches.open(CACHE_NAME);
  const hit = await cache.match(req);
  const network = fetch(req).then(function (res) {
    if (res && res.status === 200) cache.put(req, res.clone()).catch(function () {});
    return res;
  }).catch(function () { return null; });
  if (hit) return hit;
  const res = await network;
  if (res) return res;
  return new Response("", { status: 504, statusText: "offline" });
}

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (!sameOrigin(url)) return;               /* 다른 서버 자원은 건드리지 않습니다 */

  /* 잘린 조각(Range) 요청은 캐시에 담지 않고 회선으로 그대로 */
  if (req.headers.get("range")) return;

  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(networkFirst(req));
    return;
  }
  if (req.destination === "image" || req.destination === "manifest") {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (req.destination === "audio" || req.destination === "video") {
    event.respondWith(staleWhileRevalidate(req));
    return;
  }
  /* 그 밖의 같은 서버 자원(스타일·스크립트·폰트 등)은 회선 우선 */
  event.respondWith((async function () {
    try {
      return await fetch(req);
    } catch (e) {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(req);
      if (hit) return hit;
      return new Response("", { status: 504, statusText: "offline" });
    }
  })());
});
