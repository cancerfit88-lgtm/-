/* ============================================================
   drena.co.kr 공용 — 카카오톡 안내 배너 · 홈 화면(설치형 앱) 안내
   사용:  <link rel="stylesheet" href="/install-guide.css?v=1" />
         <script src="/install-guide.js?v=1" defer
                 data-banner-mount=".app" data-i18n="1"></script>
   data-banner-mount : 배너를 넣을 요소(기본 body)
   data-i18n="1"     : html[lang] 이 en 이면 영어로 함께 바꿈(림프 앱)
   카드 표시:  <div class="ig-card" data-ig-card> … <button data-ig-install>
   테스트: 주소 뒤에 ?kakaotest=1 을 붙이면 카카오톡 안내 배너가 강제로 뜹니다.
   ============================================================ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var cfg = (scriptEl && scriptEl.dataset) ? scriptEl.dataset : {};
  var i18n = cfg.i18n === '1';
  var ua = navigator.userAgent || '';
  var forced = /(?:^|[?&])kakaotest=1(?:&|$)/.test(location.search || '');

  var isKakao = /KAKAOTALK/i.test(ua) || forced;
  var isOtherInApp = !isKakao && /(NAVER\(inapp|Instagram|FBAN|FBAV|LINE\/)/i.test(ua);
  var inApp = isKakao || isOtherInApp;

  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: minimal-ui)').matches) return false;
      if (navigator.standalone === true) return true;
      if (document.referrer && document.referrer.indexOf('android-app://') === 0) return true;
    } catch (e) {}
    return false;
  }

  var standalone = isStandalone();
  var isIOS = /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- 문구 ---------- */
  var T = {
    ko: {
      kakaoTitle: cfg.kakaoTitleKo || '📱 카카오톡에서는 홈 화면 설치가 안 돼요',
      otherTitle: '📱 앱 안의 브라우저에서는 홈 화면 설치가 안 돼요',
      lead: '아래 순서대로 하면 폰 화면에 앱처럼 아이콘이 생겨요.',
      galaxy: '갤럭시',
      galaxyStep: '오른쪽 아래 <b class="ig-kbd ig-dots" aria-label="세로 점 세 개">⋮</b> → <b>다른 브라우저로 열기</b> → <b>크롬</b> 또는 <b>삼성 인터넷</b>',
      iphone: '아이폰',
      iphoneStep: '오른쪽 아래 <b class="ig-kbd ig-dots-h" aria-label="가로 점 세 개">⋯</b> 메뉴 → <b>Safari로 열기</b>',
      close: '안내 닫기',
      btnInstall: '📲 내 폰 홈 화면에 앱처럼 설치하기',
      btnHelp: '📲 홈 화면에 설치하는 방법',
      helpLink: '설치 방법 자세히 보기',
      modalTitle: '📲 홈 화면에 앱처럼 설치하기',
      modalLead: '한 번만 해 두면, 다음부터는 아이콘을 눌러 바로 열 수 있어요.',
      galaxyName: '갤럭시 (안드로이드)',
      chromeStep: '<b>크롬</b>이라면 — 오른쪽 위 <b class="ig-kbd ig-dots" aria-label="세로 점 세 개">⋮</b> → <b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)',
      samsungStep: '<b>삼성 인터넷</b>이라면 — 오른쪽 아래 <b class="ig-kbd ig-dots" aria-label="세로 점 세 개">⋮</b> → <b>현재 페이지 추가</b> → <b>홈 화면</b> → <b>추가</b>',
      iphoneName: '아이폰 (Safari)',
      iosStep1: '아래 가운데 <b class="ig-kbd">□↑</b> 공유 버튼을 누릅니다.',
      iosStep2: '목록을 내려 <b>홈 화면에 추가</b>를 누르고, 오른쪽 위 <b>추가</b>를 누릅니다.',
      iosNote: '아이폰은 <b>Safari</b> 브라우저에서만 설치할 수 있어요.',
      now: '지금 쓰는 폰',
      ok: '알겠어요',
      cancelled: '설치를 취소하셨어요. 다시 하시려면 버튼을 한 번 더 눌러 주세요.',
      installed: '홈 화면에 설치했어요. 이제 아이콘을 눌러 바로 열 수 있어요.',
      cardTitle: '📲 홈 화면에 두고 쓰세요',
      cardSub: '아이콘 한 번이면 바로 열려요. 한 번만 설치해 두세요.',
      btnCopy: '🔗 링크 복사',
      copyOk: '복사했어요. 카톡·문자에 붙여넣으면 바로 전달돼요.',
      copyFail: '주소창의 주소를 길게 눌러 복사해 주세요.'
    },
    en: {
      kakaoTitle: '📱 You can’t add this to the Home Screen inside KakaoTalk',
      otherTitle: '📱 You can’t add this to the Home Screen inside an in-app browser',
      lead: 'Follow the steps below and an icon will appear on your phone.',
      galaxy: 'Galaxy',
      galaxyStep: 'Bottom right <b class="ig-kbd ig-dots" aria-label="three-dot menu">⋮</b> → <b>Open in browser</b> → <b>Chrome</b> or <b>Samsung Internet</b>',
      iphone: 'iPhone',
      iphoneStep: 'Bottom right <b class="ig-kbd ig-dots-h" aria-label="three-dot menu">⋯</b> menu → <b>Open in Safari</b>',
      close: 'Close',
      btnInstall: '📲 Add this app to my Home Screen',
      btnHelp: '📲 How to add to the Home Screen',
      helpLink: 'See the detailed steps',
      modalTitle: '📲 Add this app to your Home Screen',
      modalLead: 'Do it once and from then on just tap the icon to open it.',
      galaxyName: 'Galaxy (Android)',
      chromeStep: '<b>Chrome</b> — top right <b class="ig-kbd ig-dots" aria-label="three-dot menu">⋮</b> → <b>Add to Home screen</b> (or <b>Install app</b>)',
      samsungStep: '<b>Samsung Internet</b> — bottom right <b class="ig-kbd ig-dots" aria-label="three-dot menu">⋮</b> → <b>Add page</b> → <b>Home screen</b> → <b>Add</b>',
      iphoneName: 'iPhone (Safari)',
      iosStep1: 'Tap the <b class="ig-kbd">□↑</b> Share button at the bottom.',
      iosStep2: 'Scroll down, tap <b>Add to Home Screen</b>, then <b>Add</b> at the top right.',
      iosNote: 'On iPhone you can install only from <b>Safari</b>.',
      now: 'This phone',
      ok: 'Got it',
      cancelled: 'Installation was cancelled. Tap the button again whenever you like.',
      installed: 'Added to your Home Screen. Tap the icon to open it.',
      cardTitle: '📲 Keep this on your Home Screen',
      cardSub: 'One tap on the icon opens it. Set it up just once.',
      btnCopy: '🔗 Copy link',
      copyOk: 'Copied. Paste it into KakaoTalk or a message to send it.',
      copyFail: 'Press and hold the address bar to copy the link.'
    }
  };

  function lang() {
    return (i18n && document.documentElement.lang === 'en') ? 'en' : 'ko';
  }
  /* 페이지마다 문구를 바꿀 수 있습니다 — 스크립트 태그에
     data-t-card-title-ko="…" 처럼 그 문구의 이름 앞에 t를 붙여 씁니다.
     (림프 앱은 「매일 실천하고 나누기」로 카드 문구를 바꿔 씁니다) */
  function override(key) {
    var l = lang();
    var name = 't' + key.charAt(0).toUpperCase() + key.slice(1) + (l === 'en' ? 'En' : 'Ko');
    return (cfg[name] != null) ? cfg[name] : null;
  }
  function t(key) {
    var o = override(key);
    if (o != null) return o;
    var l = lang();
    var v = (T[l] && T[l][key] != null) ? T[l][key] : T.ko[key];
    return v == null ? '' : v;
  }

  /* 이미 홈 화면 앱으로 실행 중이면 아무것도 넣지 않습니다. */
  if (standalone) {
    document.documentElement.classList.add('ig-standalone');
    return;
  }
  if (inApp) document.documentElement.classList.add('ig-inapp');

  /* ---------- 카카오톡(앱 안 브라우저) 안내 배너 ---------- */
  var bannerEl = null;

  function bannerHTML() {
    return '<div class="ig-banner-in">' +
      '<div class="ig-banner-head">' +
        '<strong class="ig-banner-title">' + t(isKakao ? 'kakaoTitle' : 'otherTitle') + '</strong>' +
        '<button type="button" class="ig-banner-close" data-ig-close aria-label="' + t('close') + '">✕</button>' +
      '</div>' +
      '<p class="ig-banner-lead">' + t('lead') + '</p>' +
      '<div class="ig-steps">' +
        '<div class="ig-step"><span class="ig-os">' + t('galaxy') + '</span><span>' + t('galaxyStep') + '</span></div>' +
        '<div class="ig-step"><span class="ig-os">' + t('iphone') + '</span><span>' + t('iphoneStep') + '</span></div>' +
      '</div>' +
    '</div>';
  }

  function dismissed() {
    if (forced) return false;
    try { return sessionStorage.getItem('igBannerDismissed:' + location.pathname) === '1'; }
    catch (e) { return false; }
  }

  function mountBanner() {
    var host = null;
    if (cfg.bannerMount) {
      try { host = document.querySelector(cfg.bannerMount); } catch (e) { host = null; }
    }
    if (!host) host = document.body;
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'ig-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', isKakao ? '카카오톡 안내' : '브라우저 안내');
    el.innerHTML = bannerHTML();
    host.insertBefore(el, host.firstChild);
    bannerEl = el;
  }

  function removeBanner() {
    if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl);
    bannerEl = null;
  }

  if (inApp && !dismissed()) mountBanner();

  /* ---------- 홈 화면 설치 카드 ---------- */
  var deferred = null;
  var installed = false;

  function cards() {
    return Array.prototype.slice.call(document.querySelectorAll('[data-ig-card]'));
  }
  function hideCards() {
    cards().forEach(function (el) { el.style.display = 'none'; });
  }
  function showMsg(key) {
    cards().forEach(function (c) {
      var m = c.querySelector('[data-ig-msg]');
      if (!m) return;
      m.textContent = t(key);
      m.classList.add('on');
    });
  }
  function refreshButtons() {
    document.querySelectorAll('[data-ig-install]').forEach(function (b) {
      b.innerHTML = deferred ? t('btnInstall') : t('btnHelp');
    });
    document.querySelectorAll('[data-ig-help]').forEach(function (b) {
      b.hidden = !deferred;
    });
    document.querySelectorAll('[data-ig-copy]').forEach(function (b) {
      b.innerHTML = t('btnCopy');
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    refreshButtons();
  });
  window.addEventListener('appinstalled', function () {
    installed = true;
    deferred = null;
    hideCards();
    removeBanner();
  });

  function runPrompt() {
    var d = deferred;
    if (!d || typeof d.prompt !== 'function') { openModal(); return; }
    try { d.prompt(); } catch (e) { deferred = null; refreshButtons(); openModal(); return; }
    var choice = d.userChoice;
    deferred = null;              /* 프롬프트는 한 번만 쓸 수 있습니다. */
    refreshButtons();
    if (choice && typeof choice.then === 'function') {
      choice.then(function (res) {
        if (res && res.outcome === 'accepted') { installed = true; hideCards(); }
        else showMsg('cancelled');
      }).catch(function () {});
    }
  }

  /* ---------- 설치 방법 안내 창 ---------- */
  var modalEl = null;
  var scrollLocked = null;

  function platformHTML(os) {
    if (os === 'galaxy') {
      return '<div class="ig-plat" data-os="galaxy">' +
        '<div class="ig-plat-head"><span class="ig-plat-name">' + t('galaxyName') + '</span>' +
        (isIOS ? '' : '<span class="ig-now">' + t('now') + '</span>') + '</div>' +
        '<ol><li>' + t('chromeStep') + '</li><li>' + t('samsungStep') + '</li></ol>' +
      '</div>';
    }
    return '<div class="ig-plat" data-os="iphone">' +
      '<div class="ig-plat-head"><span class="ig-plat-name">' + t('iphoneName') + '</span>' +
      (isIOS ? '<span class="ig-now">' + t('now') + '</span>' : '') + '</div>' +
      '<ol><li>' + t('iosStep1') + '</li><li>' + t('iosStep2') + '</li></ol>' +
      '<p class="ig-note">' + t('iosNote') + '</p>' +
    '</div>';
  }

  function modalHTML() {
    var order = isIOS ? ['iphone', 'galaxy'] : ['galaxy', 'iphone'];
    return '<div class="ig-dialog" role="dialog" aria-modal="true" aria-labelledby="ig-mtitle">' +
      '<button type="button" class="ig-x" data-ig-close-modal aria-label="' + t('close') + '">✕</button>' +
      '<h2 id="ig-mtitle">' + t('modalTitle') + '</h2>' +
      '<p class="ig-lead">' + t('modalLead') + '</p>' +
      platformHTML(order[0]) + platformHTML(order[1]) +
      '<button type="button" class="ig-ok" data-ig-close-modal>' + t('ok') + '</button>' +
    '</div>';
  }

  function openModal() {
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.className = 'ig-modal';
      document.body.appendChild(modalEl);
      modalEl.addEventListener('click', function (e) {
        if (e.target === modalEl || (e.target.closest && e.target.closest('[data-ig-close-modal]'))) closeModal();
      });
    }
    modalEl.innerHTML = modalHTML();
    modalEl.hidden = false;
    scrollLocked = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    var x = modalEl.querySelector('.ig-x');
    if (x) x.focus();
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    modalEl.innerHTML = '';
    document.body.style.overflow = scrollLocked == null ? '' : scrollLocked;
    scrollLocked = null;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalEl && !modalEl.hidden) closeModal();
  });

  /* ---------- 클릭 처리 ---------- */
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    if (target.closest('[data-ig-close]')) {
      try { sessionStorage.setItem('igBannerDismissed:' + location.pathname, '1'); } catch (err) {}
      removeBanner();
      return;
    }
    if (target.closest('[data-ig-install]')) {
      if (installed) return;
      if (deferred) runPrompt(); else openModal();
      return;
    }
    if (target.closest('[data-ig-help]')) {
      openModal();
      return;
    }
    if (target.closest('[data-ig-copy]')) {
      copyLink(target.closest('[data-ig-card]'));
    }
  });

  /* ---------- 링크 복사 ---------- */
  function copyLink(card) {
    var url = location.origin + location.pathname;
    var done = function (ok) {
      var m = card ? card.querySelector('[data-ig-msg]') : null;
      if (m) {
        m.textContent = t(ok ? 'copyOk' : 'copyFail');
        m.classList.add('on');
      }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { legacyCopy(url, done); });
        return;
      }
    } catch (e) {}
    legacyCopy(url, done);
  }
  function legacyCopy(url, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      done(ok);
    } catch (e) { done(false); }
  }

  /* ---------- 언어 전환(림프 앱) ---------- */
  if (i18n) {
    var applyLang = function () {
      document.querySelectorAll('[data-ig-k]').forEach(function (el) {
        var k = el.getAttribute('data-ig-k');
        if (k) el.innerHTML = t(k);
      });
      refreshButtons();
      if (bannerEl) bannerEl.innerHTML = bannerHTML();
      if (modalEl && !modalEl.hidden) modalEl.innerHTML = modalHTML();
    };
    applyLang();
    if (window.MutationObserver) {
      new MutationObserver(applyLang).observe(document.documentElement, {
        attributes: true, attributeFilter: ['lang']
      });
    }
  } else {
    refreshButtons();
  }
})();
