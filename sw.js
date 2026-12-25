/* drena.co.kr — 서비스 워커 (v6.7 · 2026-12-25 · 근거 4칸(.q4) 1열 전체 폭·한글 문단 정렬 — 화면 모양만 바뀜)
   ---------------------------------------------------------------
   목적 ① 거제훈련원처럼 40명이 한 회선에 몰려도 그림·소리를 다시
        받지 않게 하고 ② 지하·비행기처럼 회선이 끊겨도 앱이 열리게.
   · 화면(HTML):  Network-First — 새 버전이 올라오면 즉시 받고,
                  회선이 없을 때만 폰에 든 캐시로 엽니다.
   · 그림·아이콘:  Cache-First — 한 번 받은 그림은 다시 받지 않습니다.
                  (주소에 붙는 ?v=FIG_V 는 그대로 살립니다. 그래야
                   그림을 새로 올렸을 때 새 그림이 뜹니다.)
   · 소리(audio): 처음 한 번은 회선에서 받아 폰에 저장하고, 그다음부터는
                  폰에 있는 파일에서 요청한 구간만 잘라 보냅니다.
                  안드로이드 크롬은 소리를 늘 `Range: bytes=0-` 로 요청하고
                  서버는 206(부분 응답)으로 답하기 때문에, 0부터 끝까지
                  온 응답만 온전한 파일로 다듬어 저장합니다.
   · CACHE_NAME 에 버전을 넣어, 새 워커가 켜질 때 옛 캐시는 지웁니다.
   --------------------------------------------------------------- */

const CACHE_NAME = "drena-v6.8";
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
    const cache = await caches.open(CACHE_NAME);
    const keys = await caches.keys();
    /* v6.2b — 판이 바뀌어도 소리 파일은 다시 받지 않습니다.
       옛 캐시에 있던 audio/*.mp3 를 그대로 옮겨 와서, 새 판 첫 실행에
       약 19MB를 다시 내려받는 일이 없게 합니다 (그림·화면·아이콘은 새로 받습니다).
       소리 파일 이름에 붙는 ?v= 가 바뀌면 옛 소리는 쓰이지 않고 새로 받습니다.
       v6.3b (2026-12-17) — 화면(첫 화면 문구·명함 링크)만 바뀌었으므로 소리는
       열일곱 트랙 모두 옛 캐시에서 그대로 옮겨 옵니다 (다시 받지 않습니다).
       v6.3c (2026-12-17) — 하단 3곳(연구 근거·안전 3줄·폼 버튼 제목)만 바뀌었고
       소리는 그대로이므로, 역시 열일곱 트랙을 옛 캐시에서 옮겨 옵니다.
       v6.3d (2026-12-17) — 하단 연구 근거의 제목과 순서(기능·효과 먼저 → 근거 뒤)만
       바뀌었고 소리는 그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다.
       v6.3e (2026-12-17) — 홈에 7일 실천 도장판·상단 문구·바탕화면 안내만 바뀌었고
       소리는 그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다.
       v6.4 (2026-12-24) — 첫 화면 껍데기(딥 청록·세이지 민트)·문구·오늘 느낌 한 줄만
       바뀌었고 녹음·호흡·싱잉볼·그림은 그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다.
       v6.5 (2026-12-25) — 하단 크레딧·이번 주 나에게 한 줄·근거 섹션 글만 바뀌었고
       녹음·호흡·싱잉볼·그림은 그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다.
       v6.6 (2026-12-25) — 근거 섹션 4칸 문구만 바뀌었고 녹음·호흡·싱잉볼·그림은
       그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다.
       v6.7 (2026-12-25) — 근거 섹션 4칸(.q4)의 배치·줄바꿈만 바뀌었고 녹음·호흡·싱잉볼·그림은
       그대로이므로, 열일곱 트랙을 그대로 옮겨 옵니다. */
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === CACHE_NAME) continue;
      try {
        const old = await caches.open(k);
        const reqs = await old.keys();
        for (let j = 0; j < reqs.length; j++) {
          const u = reqs[j].url;
          if (!/\/audio\/[^/]+\.mp3(\?|$)/.test(u)) continue;
          if (await cache.match(u)) continue;
          const res = await old.match(reqs[j]);
          if (res) await cache.put(u, res);
        }
      } catch (e) {}
    }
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
  let key = req;
  try {
    const u = new URL(req.url);
    key = u.origin + u.pathname;      /* ?v=·?cb= 꼬리표는 캐시 열쇠에서 뺍니다 */
  } catch (e) {}
  try {
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(key, res.clone()).catch(function () {});
    return res;
  } catch (e) {
    const hit = (await cache.match(key, { ignoreSearch: true })) ||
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
  try {
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(req, res.clone()).catch(function () {});
    return res;
  } catch (e) {
    return new Response("", { status: 504, statusText: "offline" });
  }
}

/* 폰에 담긴 소리에서 요청한 구간만 잘라 206으로 답합니다 */
async function sliceFrom(cached, rangeHeader) {
  const buf = await cached.arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader || "");
  let start = 0, end = size - 1;
  if (m) {
    if (m[1] === "" && m[2] !== "") {
      start = Math.max(0, size - parseInt(m[2], 10));      /* bytes=-500 : 끝에서 500바이트 */
    } else {
      if (m[1] !== "") start = parseInt(m[1], 10);
      if (m[2] !== "") end = Math.min(size - 1, parseInt(m[2], 10));
    }
  }
  if (!isFinite(start) || start < 0) start = 0;
  if (!isFinite(end) || end > size - 1) end = size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  }
  const chunk = buf.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Content-Length": String(chunk.byteLength),
      "Accept-Ranges": "bytes"
    }
  });
}

/* 처음 받은 소리를 온전한 파일로 다듬어 저장 (0부터 끝까지 온 응답만) */
async function storeFullFile(cache, url, res) {
  if (!res) return;
  if (res.status === 200) {
    await cache.put(url, res);
    return;
  }
  if (res.status !== 206) return;
  const m = /bytes (\d+)-(\d+)\/(\d+|\*)/.exec(res.headers.get("content-range") || "");
  if (!m) return;
  const start = parseInt(m[1], 10);
  const end = parseInt(m[2], 10);
  const total = (m[3] === "*") ? 0 : parseInt(m[3], 10);
  if (start !== 0 || !total || end + 1 !== total) return;   /* 일부만 온 응답은 담지 않습니다 */
  const buf = await res.arrayBuffer();
  if (buf.byteLength !== total) return;
  await cache.put(url, new Response(buf, {
    status: 200,
    statusText: "OK",
    headers: {
      "Content-Type": res.headers.get("content-type") || "audio/mpeg",
      "Content-Length": String(total),
      "Accept-Ranges": "bytes"
    }
  }));
}

async function audioHandler(req) {
  const cache = await caches.open(CACHE_NAME);
  let hit = null;
  try{ hit = await cache.match(req.url); }catch(e){ hit = null; }
  if (hit) {
    try{
      return req.headers.get("range") ? await sliceFrom(hit, req.headers.get("range")) : hit;
    }catch(e){
      /* 잘라 보내지 못하면 통째로 보냅니다 (소리가 끊기느니 통째로) */
      return hit;
    }
  }
  const res = await fetch(req);
  try{ storeFullFile(cache, req.url, res.clone()).catch(function () {}); }catch(e){}
  return res;
}

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (!sameOrigin(url)) return;               /* 다른 서버 자원은 건드리지 않습니다 */

  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(networkFirst(req));
    return;
  }
  if (req.destination === "image" || req.destination === "manifest") {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (req.destination === "audio" || req.destination === "video" || /\.mp3$/i.test(url.pathname)) {
    event.respondWith(audioHandler(req));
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
