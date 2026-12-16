/* ============================================================
   drena.co.kr 공용 — 카카오톡 안내 배너 · 홈 화면(설치형 앱) 안내
   사용:  <link rel="stylesheet" href="/install-guide.css?v=1" />
         <script src="/install-guide.js?v=1" defer
                 data-banner-mount=".app" data-i18n="1"></script>
   data-banner-mount : 배너를 넣을 요소(기본 body)
   data-i18n="1"     : html[lang] 이 en 이면 영어로 함께 바꿈(림프 앱)
   카드 표시:  <div class="ig-card" data-ig-card> … <button data-ig-install>
   테스트: 주소 뒤에 ?kakaotest=1 을 붙이면 카카오톡 안내 배너가 강제로 뜹니다.

   v6(2026-12-15) — 75세 시니어 눈높이로 다시 씀
   · 설치 창은「지금 이 폰」의 안내 딱 하나만 크게 보여 줍니다.
     다른 기종은 「다른 기종 설명 보기」 접힘 안으로 숨겼습니다.
   · 설치가 가능한 순간(beforeinstallprompt)에는 창 맨 위에
     「📲 지금 바로 내 폰에 설치하기」 큰 버튼을 먼저 띄웁니다.
   · 카톡 안이면 「⋮ → 다른 브라우저로 열기」를 맨 위에 띄웁니다.
   · 선물하기 버튼은 링크를 복사해 두는 동시에 기기 공유 창도 엽니다.
   v7(2026-12-16) — 시니어 현장에서 ‘다른 분께 주니 열기가 어렵다’는 말을 듣고
   · 첫 줄을 바꿨습니다. “설치하지 않아도 지금 이 화면에서 바로 시작할 수 있어요”를
     가장 앞에 두고, 설치는 ‘아이콘을 두고 싶을 때만’ 하는 일로 뒤로 보냈습니다.
   · 카톡 안내도 “카톡에서는 안 돼요”가 아니라 “그대로 들으셔도 됩니다”로 시작합니다.
   · 삼성 인터넷은 「현재 페이지 추가」가 회색으로 보이는 경우(이미 홈 화면에 있는 경우)를
     바로 알 수 있게 설명하고, 주소창 ⬇ 아이콘·즐겨찾기도 함께 안내합니다.
   v8(2026-12-16) — 65세 박사님이 실제 폰 화면에 펜으로 짚은 두 가지
   · 점 세 개(⋮)·줄 세 개(≡)를 글꼴에 기대지 않고 밝은 카드 안에 크게 그렸습니다.
     안내 카드마다 작은 폰 그림으로 그 버튼이 화면 어디(맨 위 오른쪽 / 맨 아래 오른쪽 /
     맨 아래 가운데)에 있는지 보여 주고, 문구에도 위치와 모양을 함께 적었습니다.
   · 맨 아래 큰 황금색 「알겠어요」가 설치 버튼처럼 보여 헷갈린다는 말을 듣고
     차분한 「닫기」로 바꿨습니다. 원클릭 설치가 가능한 순간에만 금색
     「📲 바로 설치하기」가 맨 위에 뜨고, 그 아래에 조용한 「닫기」가 있습니다.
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
  var isSamsung = /SamsungBrowser/i.test(ua);
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isMobile = isAndroid || isIOS;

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

  /* 지금 이 폰의 브라우저: chrome · samsung · ios · desktop */
  function device() {
    if (isIOS) return 'ios';
    if (isAndroid) return isSamsung ? 'samsung' : 'chrome';
    return 'desktop';
  }
  var DEV = device();

  /* ---------- 문구 ---------- */
  /* 버튼 모양은 글꼴에 기대지 않고 직접 그립니다 — 폰마다 ⋮·⋯ 이 깨지거나
     점이 붙어 보이던 문제를 없애고, 밝은 카드 안에 크게 또렷하게 보여 줍니다.
     바로 옆 문구가 「점 세 개(⋮)」라고 읽어 주므로 그림은 화면 읽기에서 감춥니다. */
  function keyIcon(kind) {
    return '<b class="ig-key ig-' + kind + '" aria-hidden="true"><i></i><i></i><i></i></b>';
  }
  var DOTS = keyIcon('v');          /* 세로 점 세 개 ⋮ */
  var HDOTS = keyIcon('h');         /* 가로 점 세 개 ⋯ */
  var LINES = keyIcon('line');      /* 줄 세 개 ≡ */
  var SHARE = '<b class="ig-key ig-share" aria-hidden="true">□↑</b>';

  var T = {
    ko: {
      kakaoTitle: cfg.kakaoTitleKo || '📱 카톡에서 여셨네요 — 그대로 보셔도 됩니다',
      otherTitle: '📱 앱 안 브라우저에서 여셨네요 — 그대로 보셔도 됩니다',
      lead: '지금 이 화면을 그대로 쓰셔도 됩니다. 홈 화면에 아이콘을 두고 싶으실 때만 아래 순서를 해 보세요.',
      galaxy: '갤럭시',
      galaxyStep: '오른쪽 위 <b>점 세 개</b> ' + DOTS + ' → <b>다른 브라우저로 열기</b> → <b>크롬</b> 또는 <b>삼성 인터넷</b>',
      iphone: '아이폰',
      iphoneStep: '오른쪽 아래 <b>점 세 개</b> ' + HDOTS + ' 메뉴 → <b>Safari로 열기</b>',
      close: '안내 닫기',
      btnInstall: '📲 지금 바로 내 폰에 설치하기',
      btnHelp: '📱 홈 화면에 두고 쓰는 방법',
      helpLink: '설치 방법 자세히 보기',
      modalTitle: '📲 홈 화면에 아이콘 두기 (안 하셔도 됩니다)',
      modalLead: '설치하지 않아도 이 화면에서 그대로 쓰실 수 있어요. 내일도 아이콘 한 번으로 열고 싶으실 때만 해 두시면 됩니다.',
      ok: '닫기',
      nowLabel: '지금 쓰는 폰',
      goBtn: '📲 바로 설치하기',
      goLead: '버튼을 누르고, 화면에 뜨는 <b>설치</b>를 한 번 더 눌러 주세요.',
      goDone: '설치를 마쳤어요. 이제 홈 화면 아이콘으로 열립니다.',
      kakaoHead: '카톡에서 여셨다면 — 우선 그대로 들으셔도 됩니다',
      kakaoSteps: '카톡 안에서 소리가 잘 나오면 그대로 쓰시면 됩니다 (화면의 초록 버튼).',
      kakaoSteps2: '소리가 안 나오거나 아이콘을 두고 싶으면 오른쪽 위 <b>점 세 개</b> ' + DOTS + ' → <b>다른 브라우저로 열기</b> → <b>삼성 인터넷</b> 또는 <b>크롬</b>.',
      kakaoNote: '카톡 안에서는 홈 화면 아이콘을 만들 수 없어서, 아이콘을 원하실 때만 브라우저로 옮기시면 됩니다.',
      nmChrome: '갤럭시 · 크롬',
      nmSamsung: '갤럭시 · 삼성 인터넷',
      nmIOS: '아이폰 · Safari',
      nmDesktop: '컴퓨터',
      whereChrome: '화면 맨 위 · 오른쪽',
      whereChrome2: '점 세 개(⋮)가 여기 있어요',
      whereSamsung: '화면 맨 아래 · 오른쪽',
      whereSamsung2: '줄 세 개(≡)가 여기 있어요',
      whereIOS: '화면 맨 아래 · 가운데',
      whereIOS2: '공유 버튼(□↑)이 여기 있어요',
      stChrome1: '화면 맨 위 오른쪽의 <b>점 세 개</b> ' + DOTS + ' 를 누릅니다.',
      stChrome2: '<b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 누릅니다.',
      stChrome3: '<b>추가</b>를 누르면 끝 — 홈 화면에 아이콘이 생깁니다.',
      stSamsung1: '화면 맨 아래 오른쪽의 <b>줄 세 개</b> ' + LINES + ' 를 누릅니다. (기종에 따라 맨 위 오른쪽 ' + DOTS + ' 일 수도 있어요)',
      stSamsung2: '<b>현재 페이지 추가</b> → <b>홈 화면</b>을 누릅니다.',
      stSamsung3: '<b>추가</b>를 누르면 끝 — 홈 화면에 「림프」 아이콘이 생깁니다.',
      samsungNote: '<b>「현재 페이지 추가」가 회색으로 보이면</b> 이미 홈 화면에 들어 있다는 뜻이에요. 홈 화면으로 나가 「림프」 아이콘을 찾아 누르시면 됩니다. 주소창의 <b>⬇</b> 아이콘을 눌러도 홈 화면에 둘 수 있어요.',
      stIOS1: '화면 맨 아래 가운데 <b>공유 버튼</b> ' + SHARE + ' 을 누릅니다.',
      stIOS2: '목록을 내려 <b>홈 화면에 추가</b>를 누릅니다.',
      stIOS3: '오른쪽 위 <b>추가</b>를 누르면 끝 — 홈 화면에 아이콘이 생깁니다.',
      iosNote: '아이폰은 <b>Safari</b> 브라우저에서만 설치할 수 있어요.',
      desktopNote: '이 순서는 휴대폰 화면 기준이에요. 폰에서 열어 주세요.',
      fallbackNote: '설치가 잘 안 되면 그냥 이 링크를 즐겨찾기(☆)에 두고 여셔도 똑같이 쓰실 수 있어요.',
      moreLabel: '다른 기종 설명 보기',
      cancelled: '설치를 취소하셨어요. 다시 하시려면 버튼을 한 번 더 눌러 주세요.',
      installed: '홈 화면에 설치했어요. 이제 아이콘을 눌러 바로 열 수 있어요.',
      cardTitle: '📲 홈 화면에 두고 쓰세요',
      cardSub: '아이콘 한 번이면 바로 열려요. 한 번만 설치해 두세요.',
      btnCopy: '💛 소중한 분께 선물하기 <span class="ig-nw">(공유 · 링크 복사)</span>',
      copyOk: '링크를 복사했어요. 카톡에 붙여넣어 보내시면 됩니다.',
      copyOkShare: '링크를 복사했어요. 공유 창에서 카톡을 고르시면 바로 보낼 수 있어요.',
      copyFail: '주소창의 주소를 길게 눌러 복사한 뒤, 소중한 분께 보내 주세요.',
      shareTitle: '림프 · 선(禪) 리셋 — 하루 15분',
      shareText: '붓기와 피로를 비우고 마음에 고요를 채우는 15분, 함께 해요.'
    },
    en: {
      kakaoTitle: '📱 Opened in KakaoTalk — you can use it right here',
      otherTitle: '📱 Opened in an in-app browser — you can use it right here',
      lead: 'You can use this screen just as it is. The steps below are only for putting an icon on your Home Screen.',
      galaxy: 'Galaxy',
      galaxyStep: 'Top right <b>three dots</b> ' + DOTS + ' → <b>Open in browser</b> → <b>Chrome</b> or <b>Samsung Internet</b>',
      iphone: 'iPhone',
      iphoneStep: 'Bottom right <b>three dots</b> ' + HDOTS + ' menu → <b>Open in Safari</b>',
      close: 'Close',
      btnInstall: '📲 Install on my phone now',
      btnHelp: '📱 How to keep it on the Home Screen',
      helpLink: 'See the detailed steps',
      modalTitle: '📲 Put an icon on your Home Screen (optional)',
      modalLead: 'You can use this page just as it is — no installation needed. Do this only if you would like to open it from an icon tomorrow.',
      ok: 'Close',
      nowLabel: 'This phone',
      goBtn: '📲 Install now',
      goLead: 'Tap the button, then tap <b>Install</b> on the screen that appears.',
      goDone: 'Installed. From now on open it from the Home Screen icon.',
      kakaoHead: 'Opened in KakaoTalk? You can just listen here',
      kakaoSteps: 'If the sound works inside KakaoTalk, use it as it is (the green button on screen).',
      kakaoSteps2: 'If there is no sound, or you want an icon: tap the <b>three dots</b> ' + DOTS + ' at the top right → <b>Open in browser</b> → <b>Samsung Internet</b> or <b>Chrome</b>.',
      kakaoNote: 'KakaoTalk cannot create a Home Screen icon — move to a browser only if you want the icon.',
      nmChrome: 'Galaxy · Chrome',
      nmSamsung: 'Galaxy · Samsung Internet',
      nmIOS: 'iPhone · Safari',
      nmDesktop: 'Computer',
      whereChrome: 'Top of the screen · right',
      whereChrome2: 'The three dots (⋮) are here',
      whereSamsung: 'Bottom of the screen · right',
      whereSamsung2: 'The three lines (≡) are here',
      whereIOS: 'Bottom of the screen · center',
      whereIOS2: 'The Share button (□↑) is here',
      stChrome1: 'Tap the <b>three dots</b> ' + DOTS + ' at the top right of the screen.',
      stChrome2: 'Tap <b>Add to Home screen</b> (or <b>Install app</b>).',
      stChrome3: 'Tap <b>Add</b> — the icon appears on your Home Screen.',
      stSamsung1: 'Tap the <b>three lines</b> ' + LINES + ' at the bottom right of the screen. (On some models: ' + DOTS + ' at the top right.)',
      stSamsung2: 'Tap <b>Add page</b> → <b>Home screen</b>.',
      stSamsung3: 'Tap <b>Add</b> — the icon appears on your Home Screen.',
      samsungNote: 'If <b>Add page</b> is greyed out, the page is already on your Home Screen — go to the Home Screen and tap the icon. The <b>⬇</b> icon in the address bar also adds it.',
      stIOS1: 'Tap the <b>Share</b> button ' + SHARE + ' at the bottom center.',
      stIOS2: 'Scroll down and tap <b>Add to Home Screen</b>.',
      stIOS3: 'Tap <b>Add</b> at the top right — the icon appears on your Home Screen.',
      iosNote: 'On iPhone you can install only from <b>Safari</b>.',
      desktopNote: 'These steps are for a phone. Please open this page on your phone.',
      fallbackNote: 'If installing does not work, just keep this link in your bookmarks (☆) — it works exactly the same.',
      moreLabel: 'Steps for other devices',
      cancelled: 'Installation was cancelled. Tap the button again whenever you like.',
      installed: 'Added to your Home Screen. Tap the icon to open it.',
      cardTitle: '📲 Keep this on your Home Screen',
      cardSub: 'One tap on the icon opens it. Set it up just once.',
      btnCopy: '💛 Gift to a loved one <span class="ig-nw">(Share · Copy link)</span>',
      copyOk: 'Link copied. Paste it into KakaoTalk to send it.',
      copyOkShare: 'Link copied. Choose KakaoTalk in the share sheet to send it right away.',
      copyFail: 'Press and hold the address bar to copy the link, then send it on.',
      shareTitle: 'Lymph · Seon Reset — fifteen minutes a day',
      shareText: 'Fifteen minutes to clear the swelling and fatigue and fill the mind with quiet.'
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
    var text = t(key);
    cards().forEach(function (c) {
      var m = c.querySelector('[data-ig-msg]');
      if (!m) return;
      m.textContent = text;
      m.classList.add('on');
    });
    if (modalEl && !modalEl.hidden) {
      var mm = modalEl.querySelector('[data-ig-modal-msg]');
      if (mm) { mm.textContent = text; mm.className = 'ig-modal-msg on'; }
    }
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
    /* 창이 열려 있는데 설치가 가능해지면 창도 큰 설치 버튼으로 다시 그립니다 */
    if (modalEl && !modalEl.hidden) modalEl.innerHTML = modalHTML();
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
    closeModal();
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
        if (res && res.outcome === 'accepted') { installed = true; hideCards(); showMsg('goDone'); closeModal(); }
        else showMsg('cancelled');
      }).catch(function () {});
    }
  }

  /* ---------- 설치 방법 안내 창 ---------- */
  var modalEl = null;
  var scrollLocked = null;

  function platName(os) {
    if (os === 'ios') return t('nmIOS');
    if (os === 'samsung') return t('nmSamsung');
    if (os === 'desktop') return t('nmDesktop');
    return t('nmChrome');
  }
  function platSteps(os) {
    if (os === 'ios') return [t('stIOS1'), t('stIOS2'), t('stIOS3')];
    if (os === 'samsung') return [t('stSamsung1'), t('stSamsung2'), t('stSamsung3')];
    return [t('stChrome1'), t('stChrome2'), t('stChrome3')];
  }
  /* 미니 폰 그림 — 그 버튼이 이 폰 화면 어디에 있는지 눈으로 먼저 보여 줍니다 */
  function whereRow(os) {
    var arrow = (os === 'samsung') ? '↘' : (os === 'ios' ? '↓' : '↗');
    var head = (os === 'samsung') ? t('whereSamsung') : (os === 'ios' ? t('whereIOS') : t('whereChrome'));
    var sub = (os === 'samsung') ? t('whereSamsung2') : (os === 'ios' ? t('whereIOS2') : t('whereChrome2'));
    return '<div class="ig-where" data-os="' + os + '">' +
      '<span class="ig-phone" aria-hidden="true"><span class="ig-phone-dot"></span></span>' +
      '<span class="ig-where-tx"><b class="ig-arr" aria-hidden="true">' + arrow + '</b> ' + head +
        '<span class="ig-where-sub">' + sub + '</span></span>' +
    '</div>';
  }
  /* 한 기종의 안내 — 큰 글씨, 한 줄에 한 동작 */
  function platBlock(os, isNow) {
    var steps = platSteps(os).map(function (s) { return '<li>' + s + '</li>'; }).join('');
    var out = '<div class="ig-plat' + (isNow ? ' ig-plat-now' : '') + '" data-os="' + os + '">' +
      '<div class="ig-plat-head"><span class="ig-plat-name">' + platName(os) + '</span>' +
      (isNow && os !== 'desktop' ? '<span class="ig-now">' + t('nowLabel') + '</span>' : '') + '</div>' +
      (os === 'desktop' ? '' : whereRow(os)) +
      '<ol class="ig-plat-steps">' + steps + '</ol>';
    if (os === 'ios') out += '<p class="ig-note">' + t('iosNote') + '</p>';
    if (os === 'samsung') out += '<p class="ig-note">' + t('samsungNote') + '</p>';
    if (os === 'desktop') out += '<p class="ig-note">' + t('desktopNote') + '</p>';
    return out + '</div>';
  }
  function moreBlock(os) {
    var others = (os === 'ios') ? ['chrome', 'samsung'] : ['samsung', 'ios'];
    if (os === 'desktop') others = ['chrome', 'samsung', 'ios'];
    others = others.filter(function (o) { return o !== os; });
    return '<details class="ig-more"><summary>' + t('moreLabel') + '</summary>' +
      others.map(function (o) { return platBlock(o, false); }).join('') + '</details>';
  }
  function kakaoBox() {
    return '<div class="ig-kakao">' +
      '<div class="ig-kakao-head">' + t('kakaoHead') + '</div>' +
      '<ol class="ig-kakao-steps"><li>' + t('kakaoSteps') + '</li><li>' + t('kakaoSteps2') + '</li></ol>' +
      '<p class="ig-kakao-note">' + t('kakaoNote') + '</p>' +
    '</div>';
  }

  function modalHTML() {
    var os = DEV;
    return '<div class="ig-dialog" role="dialog" aria-modal="true" aria-labelledby="ig-mtitle">' +
      '<button type="button" class="ig-x" data-ig-close-modal aria-label="' + t('close') + '">✕</button>' +
      '<h2 id="ig-mtitle">' + t('modalTitle') + '</h2>' +
      '<p class="ig-lead">' + t('modalLead') + '</p>' +
      (deferred
        ? '<div class="ig-go-wrap">' +
            '<button type="button" class="ig-go" data-ig-run-prompt>' + t('goBtn') + '</button>' +
            '<p class="ig-golead">' + t('goLead') + '</p>' +
          '</div>'
        : '') +
      (inApp ? kakaoBox() : '') +
      platBlock(os, true) +
      moreBlock(os) +
      '<p class="ig-note ig-note-soft">' + t('fallbackNote') + '</p>' +
      '<p class="ig-modal-msg" data-ig-modal-msg></p>' +
      '<div class="ig-foot">' +
        '<button type="button" class="ig-ok" data-ig-close-modal aria-label="' + t('close') + '">' + t('ok') + '</button>' +
      '</div>' +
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
    if (target.closest('[data-ig-run-prompt]')) {
      runPrompt();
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
      shareOrCopy(target.closest('[data-ig-card]'));
    }
  });

  /* ---------- 선물하기 — 링크 복사 + 기기 공유 창 ---------- */
  function message(ok, shared) {
    var text = t(ok ? (shared ? 'copyOkShare' : 'copyOk') : 'copyFail');
    cards().forEach(function (c) {
      var m = c.querySelector('[data-ig-msg]');
      if (!m) return;
      m.textContent = text;
      m.classList.add('on');
    });
  }

  function copyOnly(url) {
    return new Promise(function (resolve) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { resolve(true); },
                                                  function () { resolve(legacyCopy(url)); });
          return;
        }
      } catch (e) {}
      resolve(legacyCopy(url));
    });
  }
  function legacyCopy(url) {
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
      return ok;
    } catch (e) { return false; }
  }

  function shareOrCopy() {
    var url = location.origin + location.pathname;
    /* 1) 먼저 복사해 둡니다 — 붙여넣어 보내는 방법도 그대로 살아 있습니다 */
    var copied = copyOnly(url);
    /* 2) 손가락으로 누른 그 순간에 기기 공유 창을 엽니다(휴대폰만) */
    var canShare = isMobile && typeof navigator.share === 'function';
    if (!canShare) {
      copied.then(function (ok) { message(ok, false); });
      return;
    }
    var payload = { title: t('shareTitle'), text: t('shareText'), url: url };
    try {
      navigator.share(payload).then(function () {
        copied.then(function (ok) { if (ok) message(true, true); });
      }).catch(function (err) {
        var aborted = err && (err.name === 'AbortError' || err.name === 'NotAllowedError');
        copied.then(function (ok) {
          if (ok) message(true, false);
          else message(false, false);
          if (aborted) { /* 그냥 닫으신 경우 — 복사해 둔 안내만 남깁니다 */ }
        });
      });
    } catch (e) {
      copied.then(function (ok) { message(ok, false); });
    }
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
