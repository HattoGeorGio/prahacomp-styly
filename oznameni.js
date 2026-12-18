/* =====================================================================
   OZNAMENI.JS – sezonní oznámení o doručení a svátečním provozu
   PrahaComp.cz · Vánoce 2026 / Nový rok 2027
   ---------------------------------------------------------------------
   Jeden samostatný soubor (CSS je uvnitř). V Záhlaví Shoptetu stačí
   jediný řádek:
     <script src="https://hattogeorgio.github.io/prahacomp-styly/oznameni.js?v=1" defer></script>
   Podle data (čas Europe/Prague) samo ukáže právě jednu fázi:
     FÁZE 0  18. 12. 2026 – 20. 12. 2026  jen informace: mezi svátky zavřeno, expedice od 4. 1. (okno se samo neotevírá)
     FÁZE 1  21. 12. 2026 – 24. 12. 2026  doručení do Vánoc už negarantujeme
     FÁZE 2  25. 12. 2026 –  3.  1. 2027  mezi svátky zavřeno, expedice od 4. 1. 2027
   Mimo tato data nedělá nic (nic nevkládá, nic nemění).
   Co ukazuje: tenkou lištu nad hlavičkou na celém webu, okno s detailem
   (s vánoční čepičkou na rohu; samo se otevře při každé návštěvě webu, viz
   AUTO_OPEN níže, a jde otevřít tlačítkem „Podrobnosti“) a v košíku /
   objednávce kartu s upozorněním.
   Nic nemaže ani nepřepisuje, jen přidává vlastní prvky s prefixem pcxo-.
   Test data (jen v prohlížeči, kdo adresu otevře):  ?pcxo=2026-12-22
   Vypnout pro jednu návštěvu:                       ?pcxo=off
   Změna termínů: pole PHASES níže (from/to ve tvaru RRRR-MM-DD, včetně).
   ===================================================================== */
(function () {
  'use strict';
  try {
    if (window.__pcxoLoaded) return;
    window.__pcxoLoaded = 1;
    if (window.top !== window.self) return;
    if (/^\/admin/.test(location.pathname)) return;

    /* ---------- nastavení ---------- */
    /* Automatické otevření okna po načtení webu:
         'session' = jednou za každou návštěvu (nová karta / nové otevření webu, i u stálých zákazníků)
         'always'  = po každém načtení každé stránky
         'off'     = jen po kliknutí na „Podrobnosti“
       V košíku a objednávce se okno samo neotevírá (tam je karta s upozorněním). */
    var AUTO_OPEN = 'session';

    /* ---------- termíny a texty ---------- */
    var PHASES = [
      {
        /* FÁZE 0: předem informace o svátečním provozu, okno se samo neotevírá (jen lišta, karta v košíku a tlačítko „Podrobnosti“) */
        id: 'p0', from: '2026-12-18', to: '2026-12-20', icon: 'snow', auto: false,
        bar: '<strong>Vánoční provoz:</strong> mezi svátky máme zavřeno, expedujeme znovu od 4.&nbsp;1.&nbsp;2027.',
        chip: '4. 1.', chipSub: 'po svátcích znovu expedujeme',
        title: 'Mezi svátky máme zavřeno',
        text: 'Přes vánoční svátky máme zavřeno. Objednávat u nás můžete i nadále, po svátcích expedujeme znovu od <strong>4.&nbsp;1.&nbsp;2027</strong>.',
        thanks: 'Děkujeme, že nakupujete u nás, a přejeme vám klidné Vánoce.',
        cartTitle: 'Mezi svátky máme zavřeno',
        cartText: 'Přes vánoční svátky máme zavřeno, po svátcích expedujeme znovu od 4.&nbsp;1.&nbsp;2027.'
      },
      {
        id: 'p1', from: '2026-12-21', to: '2026-12-24', icon: 'truck',
        bar: '<strong>Vánoční doručení:</strong> od 21.&nbsp;12. už negarantujeme doručení do Vánoc.',
        chip: '21. 12.', chipSub: 'od tohoto dne už negarantujeme doručení do Vánoc',
        title: 'Doručení do Vánoc už negarantujeme',
        text: 'U objednávek zadaných od <strong>21.&nbsp;12.&nbsp;2026</strong> už bohužel negarantujeme doručení před Štědrým dnem. Objednávat u nás můžete i nadále, doručení před Vánoci už ale nemůžeme zaručit.',
        thanks: 'Děkujeme za pochopení a přejeme vám klidné svátky.',
        cartTitle: 'Doručení do Vánoc už negarantujeme',
        cartText: 'U objednávek zadaných od 21.&nbsp;12.&nbsp;2026 už negarantujeme doručení před Vánoci. Objednávku můžete dokončit, doručení před svátky ale nemůžeme zaručit.'
      },
      {
        id: 'p2', from: '2026-12-25', to: '2027-01-03', icon: 'snow',
        bar: '<strong>Mezi svátky máme zavřeno:</strong> všechny objednávky expedujeme od 4.&nbsp;1.&nbsp;2027.',
        chip: '4. 1.', chipSub: 'první den expedice v roce 2027',
        title: 'Mezi svátky máme zavřeno',
        text: 'Objednávat u nás můžete i nadále. Všechny objednávky expedujeme od <strong>4.&nbsp;1.&nbsp;2027</strong>.',
        thanks: 'Děkujeme za trpělivost a přejeme vám klidné Vánoce a šťastný nový rok.',
        cartTitle: 'Mezi svátky máme zavřeno',
        cartText: 'Objednávku můžete dokončit, všechny objednávky expedujeme od 4.&nbsp;1.&nbsp;2027.'
      }
    ];

    /* ---------- dnešní datum v Praze ---------- */
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function pragueToday() {
      try {
        var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      } catch (e) { /* starší prohlížeč */ }
      var d = new Date();
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    var pv = /[?&]pcxo=(\d{4}-\d{2}-\d{2}|off)/.exec(location.search);
    if (pv && pv[1] === 'off') return;
    var today = pv ? pv[1] : pragueToday();
    var P = null;
    for (var i = 0; i < PHASES.length; i++) {
      if (today >= PHASES[i].from && today <= PHASES[i].to) { P = PHASES[i]; break; }
    }
    if (!P) return;

    /* ---------- ikony ---------- */
    var ICONS = {
      truck: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6.5h11v10H3z"/><path d="M14 10h4.2l2.8 3v3.5H14z"/><circle cx="7.2" cy="17.8" r="1.9"/><circle cx="17.2" cy="17.8" r="1.9"/></svg>',
      snow: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/><path d="M9.3 4.3L12 6.6l2.7-2.3M9.3 19.7L12 17.4l2.7 2.3M4.2 10.4l3.5-.4-.9-3.4M19.8 13.6l-3.5.4.9 3.4M19.8 10.4l-3.5-.4.9-3.4M4.2 13.6l3.5.4-.9 3.4"/></svg>',
      close: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    };

    /* vánoční čepička přes roh okna */
    var HAT = '<svg viewBox="0 0 150 120" focusable="false">' +
      '<defs>' +
      '<linearGradient id="pcxoH1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5A5F"/><stop offset=".55" stop-color="#E02A36"/><stop offset="1" stop-color="#A60F1E"/></linearGradient>' +
      '<linearGradient id="pcxoH2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE3EF"/></linearGradient>' +
      '<radialGradient id="pcxoH3" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D5DCEA"/></radialGradient>' +
      '</defs>' +
      '<path d="M128 88C128 50 104 17 66 14C44 12 27 24 21 44C18 55 19 66 22 88Z" fill="url(#pcxoH1)"/>' +
      '<path d="M104 88C106 58 94 30 70 20C98 22 124 48 128 88Z" fill="#8E0B19" opacity=".28"/>' +
      '<path d="M40 88C38 62 44 40 58 28C46 36 36 54 34 88Z" fill="#fff" opacity=".18"/>' +
      '<rect x="8" y="80" width="134" height="30" rx="15" fill="url(#pcxoH2)"/>' +
      '<path d="M20 98h110" stroke="#C9D1E3" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="20" cy="46" r="13" fill="url(#pcxoH3)"/>' +
      '</svg>';

    /* ---------- styly ---------- */
    var CSS = [
      '.pcxo-bar,.pcxo-ov,.pcxo-note{font-family:Poppins,"Segoe UI",Arial,sans-serif;-webkit-font-smoothing:antialiased;box-sizing:border-box}',
      '.pcxo-bar *,.pcxo-ov *,.pcxo-note *{box-sizing:border-box}',
      '.pcxo-ico{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}',
      '.pcxo-ico svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
      /* lišta */
      '.pcxo-bar{position:relative;z-index:60;overflow:hidden;color:#fff;background:linear-gradient(90deg,#0A0E17 0%,#1A1150 50%,#0A0E17 100%)}',
      '.pcxo-bar::before{content:"";position:absolute;top:0;bottom:0;left:0;width:34%;pointer-events:none;background:linear-gradient(105deg,transparent 0%,rgba(255,255,255,.10) 50%,transparent 100%);transform:translateX(-120%);animation:pcxoSweep 9s ease-in-out infinite}',
      '.pcxo-bar::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#5B2CDB,#9B87F5,#3DDCA8,#9B87F5,#5B2CDB);background-size:200% 100%;animation:pcxoFlow 10s linear infinite}',
      '.pcxo-bar__in{position:relative;z-index:1;max-width:1240px;margin:0 auto;padding:10px 18px 11px;display:flex;align-items:center;justify-content:center;gap:14px}',
      '.pcxo-bar .pcxo-ico{width:22px;height:22px;color:#3DDCA8}',
      '.pcxo-bar__txt{margin:0;font-size:13.5px;line-height:1.4;font-weight:400;color:rgba(255,255,255,.94);text-align:left}',
      '.pcxo-bar__txt strong{font-weight:600;color:#fff;letter-spacing:.1px}',
      '.pcxo-bar__btn{appearance:none;-webkit-appearance:none;cursor:pointer;flex:0 0 auto;font:600 12px/1 Poppins,"Segoe UI",Arial,sans-serif;letter-spacing:.3px;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.34);border-radius:999px;padding:7px 15px;transition:background .2s,border-color .2s,transform .2s}',
      '.pcxo-bar__btn:hover,.pcxo-bar__btn:focus-visible{background:linear-gradient(90deg,#5B2CDB,#18A073);background-origin:border-box;background-clip:border-box;border-color:transparent;outline:none}',
      '.pcxo-bar__btn:focus-visible{box-shadow:0 0 0 3px rgba(155,135,245,.55)}',
      /* okno */
      '.pcxo-ov{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,6,12,.74);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;transition:opacity .28s ease,visibility .28s}',
      '.pcxo-ov.is-open{opacity:1;visibility:visible}',
      '.pcxo-wrap{position:relative;width:min(540px,100%)}',
      '.pcxo-hat{position:absolute;z-index:3;top:-64px;left:-49px;width:120px;height:96px;pointer-events:none;transform:rotate(-45deg);transform-origin:50% 79.2%;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}',
      '.pcxo-hat svg{display:block;width:100%;height:100%;overflow:visible}',
      '.pcxo-card{position:relative;width:100%;max-height:calc(100vh - 90px);max-height:calc(100dvh - 90px);overflow:auto;border-radius:26px;padding:46px 34px 30px;text-align:center;color:#fff;background:radial-gradient(120% 75% at 85% -12%,rgba(91,44,219,.55),transparent 62%),radial-gradient(90% 65% at -5% 112%,rgba(24,160,115,.30),transparent 62%),#0B0F10;border:1px solid rgba(155,135,245,.38);box-shadow:0 34px 90px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.10);transform:translateY(16px) scale(.98);transition:transform .32s cubic-bezier(.2,.8,.2,1)}',
      '.pcxo-ov.is-open .pcxo-card{transform:none}',
      '.pcxo-card::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background-image:radial-gradient(1.6px 1.6px at 12% 18%,rgba(255,255,255,.85),transparent 60%),radial-gradient(1.2px 1.2px at 78% 12%,rgba(255,255,255,.7),transparent 60%),radial-gradient(1.4px 1.4px at 90% 46%,rgba(255,255,255,.6),transparent 60%),radial-gradient(1.2px 1.2px at 7% 62%,rgba(255,255,255,.55),transparent 60%),radial-gradient(1.6px 1.6px at 62% 88%,rgba(255,255,255,.5),transparent 60%),radial-gradient(1.2px 1.2px at 36% 8%,rgba(255,255,255,.6),transparent 60%);animation:pcxoTwinkle 5s ease-in-out infinite}',
      '.pcxo-card:focus{outline:none}',
      '.pcxo-card>*{position:relative}',
      '.pcxo-x{position:absolute!important;top:14px;right:14px;width:38px;height:38px;padding:9px;border-radius:50%;cursor:pointer;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);transition:background .2s}',
      '.pcxo-x:hover,.pcxo-x:focus-visible{background:rgba(255,255,255,.18);outline:none}',
      '.pcxo-x:focus-visible{box-shadow:0 0 0 3px rgba(155,135,245,.6)}',
      '.pcxo-x svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}',
      '.pcxo-chip{margin:0 auto 6px;font-size:68px;line-height:1;font-weight:700;letter-spacing:-1px;background:linear-gradient(100deg,#B5A4FF 0%,#7C5CFF 40%,#3DDCA8 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;text-shadow:none}',
      '.pcxo-chipsub{margin:0 auto 22px;max-width:340px;font-size:12.5px;line-height:1.45;color:rgba(255,255,255,.62)}',
      '.pcxo-rule{width:64px;height:2px;margin:0 auto 22px;border-radius:2px;background:linear-gradient(90deg,#5B2CDB,#3DDCA8)}',
      '.pcxo-title{margin:0 0 14px!important;padding:0!important;font-size:26px!important;line-height:1.2!important;font-weight:700!important;color:#fff!important;letter-spacing:-.2px;text-transform:none!important}',
      '.pcxo-text{margin:0 auto 12px;max-width:430px;font-size:14.5px;line-height:1.65;color:rgba(255,255,255,.84)}',
      '.pcxo-text strong{color:#fff;font-weight:600}',
      '.pcxo-thanks{margin:0 auto 26px;max-width:430px;font-size:13px;line-height:1.6;color:rgba(255,255,255,.6);font-style:italic}',
      '.pcxo-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
      '.pcxo-b{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 26px;border-radius:999px;font:600 14px/1 Poppins,"Segoe UI",Arial,sans-serif;text-decoration:none!important;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s,border-color .2s}',
      '.pcxo-b--pri{color:#fff!important;border:0;background:linear-gradient(90deg,#5B2CDB,#18A073);box-shadow:0 10px 26px rgba(91,44,219,.38)}',
      '.pcxo-b--pri:hover,.pcxo-b--pri:focus-visible{transform:translateY(-1px);box-shadow:0 14px 32px rgba(91,44,219,.5);outline:none}',
      '.pcxo-b--sec{color:#fff!important;background:transparent;border:1px solid rgba(255,255,255,.34)}',
      '.pcxo-b--sec:hover,.pcxo-b--sec:focus-visible{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.6);outline:none}',
      '.pcxo-b:focus-visible{box-shadow:0 0 0 3px rgba(155,135,245,.6)}',
      /* karta v košíku / objednávce */
      '.pcxo-note{position:relative;display:flex;align-items:center;gap:18px;margin:0 0 22px;padding:20px 24px;border-radius:20px;overflow:hidden;color:#fff;background:radial-gradient(90% 140% at 100% -30%,rgba(91,44,219,.5),transparent 60%),radial-gradient(70% 120% at 0% 130%,rgba(24,160,115,.28),transparent 60%),#0B0F10;border:1px solid rgba(155,135,245,.38);box-shadow:0 14px 36px rgba(10,14,23,.28)}',
      '.pcxo-note::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#5B2CDB,#9B87F5,#3DDCA8)}',
      '.pcxo-note .pcxo-ico{width:46px;height:46px;padding:11px;border-radius:50%;color:#3DDCA8;background:rgba(61,220,168,.10);border:1px solid rgba(61,220,168,.35)}',
      '.pcxo-note__t{margin:0 0 3px;font-size:16px;line-height:1.3;font-weight:700;color:#fff}',
      '.pcxo-note__p{margin:0;font-size:13.5px;line-height:1.55;color:rgba(255,255,255,.82)}',
      '@keyframes pcxoSweep{0%{transform:translateX(-120%)}55%,100%{transform:translateX(420%)}}',
      '@keyframes pcxoFlow{to{background-position:200% 0}}',
      '@keyframes pcxoTwinkle{0%,100%{opacity:.55}50%{opacity:1}}',
      '@media (max-width:640px){',
      '.pcxo-bar__in{padding:9px 12px 10px;gap:10px;justify-content:flex-start}',
      '.pcxo-bar .pcxo-ico{width:20px;height:20px}',
      '.pcxo-bar__txt{font-size:12px;line-height:1.35;flex:1 1 auto}',
      '.pcxo-bar__btn{padding:7px 12px;font-size:11.5px}',
      '.pcxo-bar__btn .pcxo-long{display:none}',
      '.pcxo-card{padding:44px 22px 24px;border-radius:22px}',
      '.pcxo-ov{padding:22px 30px}',
      '.pcxo-hat{top:-32px;left:-23px;width:66px;height:53px}',
      '.pcxo-chip{font-size:56px}',
      '.pcxo-title{font-size:22px!important}',
      '.pcxo-text{font-size:14px}',
      '.pcxo-b{width:100%}',
      '.pcxo-note{padding:16px 16px;gap:14px;border-radius:16px}',
      '.pcxo-note .pcxo-ico{width:40px;height:40px;padding:9px}',
      '.pcxo-note__t{font-size:15px}.pcxo-note__p{font-size:13px}',
      '}',
      '@media (prefers-reduced-motion:reduce){.pcxo-bar::before,.pcxo-bar::after,.pcxo-card::before{animation:none}.pcxo-ov,.pcxo-card{transition:none}}'
    ].join('\n');

    /* ---------- stavba ---------- */
    var lastFocus = null, overlay = null;

    function addStyle() {
      if (document.getElementById('pcxo-css')) return;
      var st = document.createElement('style');
      st.id = 'pcxo-css';
      st.appendChild(document.createTextNode(CSS));
      (document.head || document.documentElement).appendChild(st);
    }

    function buildBar() {
      var bar = document.createElement('div');
      bar.className = 'pcxo-bar pcxo-bar--' + P.id;
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Důležité upozornění k doručení a provozu');
      bar.innerHTML =
        '<div class="pcxo-bar__in">' +
        '<span class="pcxo-ico">' + ICONS[P.icon] + '</span>' +
        '<p class="pcxo-bar__txt">' + P.bar + '</p>' +
        '<button type="button" class="pcxo-bar__btn" aria-haspopup="dialog">Podrobnosti</button>' +
        '</div>';
      bar.querySelector('.pcxo-bar__btn').addEventListener('click', function () { openModal(this); });
      return bar;
    }

    function buildModal() {
      var ov = document.createElement('div');
      ov.className = 'pcxo-ov';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-labelledby', 'pcxo-t');
      ov.innerHTML =
        '<div class="pcxo-wrap">' +
        '<div class="pcxo-card" tabindex="-1">' +
        '<button type="button" class="pcxo-x" aria-label="Zavřít">' + ICONS.close + '</button>' +
        '<p class="pcxo-chip" aria-hidden="true">' + P.chip + '</p>' +
        '<p class="pcxo-chipsub">' + P.chipSub + '</p>' +
        '<div class="pcxo-rule"></div>' +
        '<h2 class="pcxo-title" id="pcxo-t">' + P.title + '</h2>' +
        '<p class="pcxo-text">' + P.text + '</p>' +
        '<p class="pcxo-thanks">' + P.thanks + '</p>' +
        '<div class="pcxo-actions">' +
        '<button type="button" class="pcxo-b pcxo-b--pri pcxo-ok">Rozumím</button>' +
        '<a class="pcxo-b pcxo-b--sec" href="/kontakty/">Kontakty</a>' +
        '</div></div>' +
        '<span class="pcxo-hat" aria-hidden="true">' + HAT + '</span>' +
        '</div>';
      ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(); });
      ov.querySelector('.pcxo-x').addEventListener('click', closeModal);
      ov.querySelector('.pcxo-ok').addEventListener('click', closeModal);
      document.body.appendChild(ov);
      return ov;
    }

    function onKey(e) {
      if (!overlay || !overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape' || e.keyCode === 27) { closeModal(); return; }
      if (e.key === 'Tab' || e.keyCode === 9) {
        var f = overlay.querySelectorAll('button,a[href]');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    function openModal(from) {
      if (!overlay) { overlay = buildModal(); document.addEventListener('keydown', onKey); }
      lastFocus = from || document.activeElement;
      document.documentElement.style.overflow = 'hidden';
      overlay.classList.add('is-open');
      var card = overlay.querySelector('.pcxo-card');
      if (card) setTimeout(function () { try { card.focus({ preventScroll: true }); } catch (e) { card.focus(); } }, 30);
    }

    function closeModal() {
      if (!overlay) return;
      overlay.classList.remove('is-open');
      document.documentElement.style.overflow = '';
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { } }
    }

    function buildNote() {
      var n = document.createElement('div');
      n.className = 'pcxo-note pcxo-note--' + P.id;
      n.setAttribute('role', 'note');
      n.innerHTML =
        '<span class="pcxo-ico">' + ICONS[P.icon] + '</span>' +
        '<div><p class="pcxo-note__t">' + P.cartTitle + '</p><p class="pcxo-note__p">' + P.cartText + '</p></div>';
      return n;
    }

    function init() {
      try {
        if (document.querySelector('.pcxo-bar')) return;
        addStyle();
        var ow = document.querySelector('.overall-wrapper');
        var bar = buildBar();
        if (ow) {
          var ref = ow.querySelector('.top-navigation-bar');
          if (ref && ref.parentNode === ow) ow.insertBefore(bar, ref);
          else ow.insertBefore(bar, ow.firstChild);
        } else {
          document.body.insertBefore(bar, document.body.firstChild);
        }
        var inOrder = document.body.classList.contains('ordering-process');
        if (!inOrder && AUTO_OPEN !== 'off' && P.auto !== false) {
          var show = true;
          if (AUTO_OPEN === 'session') {
            try {
              var key = 'pcxo-seen-' + P.id;
              if (window.sessionStorage.getItem(key)) show = false;
              else window.sessionStorage.setItem(key, '1');
            } catch (e2) { /* úložiště nedostupné: ukáže se při každém načtení */ }
          }
          if (show) setTimeout(function () { if (!overlay || !overlay.classList.contains('is-open')) openModal(null); }, 600);
        }
        if (inOrder) {
          var c = document.getElementById('content');
          if (c) {
            var inner = c.querySelector('.content-inner');
            var note = buildNote();
            if (inner && inner.parentNode === c) c.insertBefore(note, inner);
            else c.insertBefore(note, c.firstChild);
          }
        }
      } catch (err) { if (window.console) console.warn('pcxo', err); }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  } catch (e) { if (window.console) console.warn('pcxo', e); }
})();
