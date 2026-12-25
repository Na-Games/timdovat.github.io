/*
 * app.js — khởi động, chuyển màn hình, trang chủ, danh sách cấp độ, album (lật trang), cài đặt và các hộp thoại.
 * Thử nhanh bằng tham số địa chỉ: ?lv=5 (vào thẳng màn 5), ?scr=home|levels|album, ?m=settings|win|fail|stars|how.
 */
(function () {
  'use strict';
  const SN = window.SN;
  const { core, art, fx, audio, store } = SN;
  const t = SN.t;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const ic = art.icon;
  const A = (SN.app = {});
  const ads = SN.ads;
  const PER_LV = 12, PER_AL = 6, TOTAL = core.TOTAL_LEVELS;
  const REFILL_COST = 100;
  const THEMES = { mint: ['#bfe6d2', '#ff8f7a'], honey: ['#ffdc8f', '#ef6f8f'], sakura: ['#ffd6e0', '#7fb4ee'], night: ['#3b3566', '#ffb86b'] };
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quietMotion = () => store.d.calm || motionPreference.matches;
  let cur = 'loading', lvPage = 0, alPage = 0, switching = false;
  const LV_PAGES = Math.ceil(TOTAL / PER_LV), AL_PAGES = Math.ceil(TOTAL / PER_AL), JUMP = 10;
  // lật sách: by = số trang (âm là lật lùi); nút « » nhảy 10 trang cho danh sách dài
  function turnLv(by) { const old = lvPage, p = core.clamp(old + by, 0, LV_PAGES - 1); if (p === old) return; lvPage = p; if (!renderLevels(by < 0 ? 'prev' : 'next')) lvPage = old; }
  function turnAl(by) { const old = alPage, p = core.clamp(old + by, 0, AL_PAGES - 1); if (p === old) return; alPage = p; if (!renderAlbum(by < 0 ? 'prev' : 'next')) alPage = old; }

  A.fmtTime = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  A.updateCoins = () => $$('.coin-val').forEach((e) => { e.textContent = store.d.coins; });
  const stars = (n) => [0, 1, 2].map((i) => ic(i < n ? 'star' : 'star0')).join('');
  const kindOf = core.sceneKindOf;

  let toastT = 0;
  A.toast = function (msg) {
    const el = $('#toast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1700);
  };

  /* ---------- chuyển màn ---------- */
  function show(name) {
    $$('.screen').forEach((s) => s.classList.toggle('on', s.id === 'scr-' + name));
    cur = name;
  }
  A.go = function (name, cb) {
    if (switching) return;
    switching = true;
    const w = $('#wipe');
    if (quietMotion()) { show(name); if (cb) cb(); switching = false; return; }
    audio.sfx('whoosh');
    w.className = 'in';
    setTimeout(() => {
      show(name); if (cb) cb();
      w.className = 'out';
      setTimeout(() => { w.className = ''; switching = false; }, 430);
    }, 380);
  };
  function applyTheme() {
    if (!THEMES[store.d.theme]) store.d.theme = 'honey';
    document.documentElement.dataset.theme = store.d.theme;
    const m = $('meta[name=theme-color]'); if (m) m.content = THEMES[store.d.theme][0];
    $('#app').classList.toggle('calm', !!store.d.calm);
    // Load only themes the player opens. Keep the old room until the new one decodes.
    const theme = store.d.theme;
    const image = $(`[data-home-theme="${theme}"]`);
    if (image) {
      const reveal = () => {
        if (store.d.theme !== theme) return;
        $$('.home-room img').forEach(el => el.classList.toggle('visible', el === image));
      };
      image.onload = reveal;
      if (!image.getAttribute('src')) image.src = `assets/home-${theme}.jpg`;
      if (image.complete && image.naturalWidth) reveal();
    }
  }

  /* ---------- hộp thoại ---------- */
  A.modal = function (o) {
    const host = $('#modals');
    const previous = [...host.children].filter(el => el.classList.contains('on')).at(-1);
    const m = document.createElement('div');
    m.style.zIndex = Math.max(0, ...[...host.children].map(el => Number(el.style.zIndex) || 0)) + 1;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    if (previous) { previous.inert = true; previous.setAttribute('aria-hidden', 'true'); }
    m.className = 'modal ' + (o.cls || '') + ((o.titleKey ? t(o.titleKey) : o.title || '').length > 9 ? ' longttl' : '');
    m.innerHTML = `<div class="m-card"><div class="m-head"><h2 class="ttl"${o.titleKey ? ` data-i18n="${o.titleKey}"` : ''}>${o.titleKey ? t(o.titleKey) : o.title || ''}</h2>${o.closable === false ? '' : `<button class="m-x" data-close aria-label="Close">${ic('close')}</button>`}</div><div class="m-body">${o.html}</div></div>`;
    $('#modals').appendChild(m);
    void m.offsetWidth; // ép trình duyệt tính bố cục trước để hiệu ứng mở chạy
    m.classList.add('on');
    let closed = false;
    m.close = function (silent) {
      if (closed) return; closed = true;
      m.classList.remove('on');
      m.inert = true;
      if (previous?.isConnected && previous.classList.contains('on')) {
        previous.inert = false;
        previous.removeAttribute('aria-hidden');
      }
      setTimeout(() => m.remove(), 230);
      if (!silent && o.onClose) o.onClose();
    };
    m.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || (o.closable !== false && e.target === m)) { audio.sfx('click'); m.close(); return; }
      const b = e.target.closest('[data-do]');
      if (b && o.on && o.on[b.dataset.do]) { audio.sfx('click'); o.on[b.dataset.do](m, b); }
    });
    return m;
  };
  A.confirm = function (text, yes) {
    A.modal({ title: '?', html: `<p>${text}</p><div class="m-btns"><button class="btn sec" data-close>${t('cancel')}</button><button class="btn pri" data-do="yes">${t('yes')}</button></div>`, on: { yes: (m) => { m.close(true); yes(); } } });
  };

  /* ---------- quảng cáo nhận thưởng (kịch bản ở ads.js) ---------- */
  const adBtn = (act, label) => `<button class="btn ad" data-do="${act}"><em class="adtag">AD</em>${label}</button>`;
  // xem hết quảng cáo thì chạy done()
  function watch(place, done) {
    ads.reward(place, (ok) => { if (ok) done(); else A.toast(t('adFail')); });
  }
  // tạm dừng ván đang chơi trong lúc mở hộp thoại; trả về hàm cho chơi tiếp
  function holdGame() {
    const held = SN.game.active() && !SN.game.paused();
    if (held) SN.game.pause();
    return () => { if (held) SN.game.resume(); };
  }
  // dòng trạng thái của hộp "Xu miễn phí": hết lượt / còn chờ bao lâu / còn mấy lượt / quảng cáo chưa tải xong
  function coinsNote() {
    const left = ads.coinsLeft(), wait = ads.coinsWaitMs();
    if (left <= 0) return t('adLeft', { n: 0 });
    if (wait > 0) return t('adWait', { t: A.fmtTime(Math.ceil(wait / 1000)) });
    return ads.canReward('coins') ? t('adLeft', { n: left }) : t('adNotReady');
  }
  // gọi mỗi giây: hộp thoại đang mở thì cập nhật đếm ngược và bật nút khi hết giờ chờ
  function tickCoins() {
    const m = $('.coins-m');
    if (m) { $('.note', m).textContent = coinsNote(); $('[data-do=watch]', m).disabled = !ads.canReward('coins'); }
  }
  function coinsModal() {
    if (!ads.on) return;
    const amount = ads.CFG.reward.coins;
    A.modal({
      titleKey: 'freeCoins', cls: 'coins-m', onClose: holdGame(),
      html: `<div class="offer-ic">${ic('coin')}</div><p class="note">${coinsNote()}</p><div class="m-col"><button class="btn ad" data-do="watch" ${ads.canReward('coins') ? '' : 'disabled'}><em class="adtag">AD</em>${ic('coin')} +${amount}</button></div>`,
      on: { watch: (m) => watch('coins', () => { store.earn(amount); A.updateCoins(); audio.sfx('coin'); m.close(); }) },
    });
  }
  // hộp quà luôn hiện ở trang chủ; mỗi ngày mở được vài lần (ads.CFG.reward.giftPerDay), giữa hai lần phải chờ
  // dòng trạng thái: còn bao nhiêu lượt / còn chờ bao lâu / quảng cáo chưa tải xong
  function giftNote() {
    const left = ads.giftLeft(), wait = ads.giftWaitMs();
    if (left <= 0) return t('adLeft', { n: 0 });
    if (wait > 0) return t('adWait', { t: A.fmtTime(Math.ceil(wait / 1000)) });
    return ads.canReward('gift') ? t('giftDesc') + ' · ' + t('adLeft', { n: left }) : t('adNotReady');
  }
  // nút hộp quà ở trang chủ: sẵn sàng thì nhún và ghi AD; đang chờ thì đứng yên và đếm ngược; hết lượt thì ghi 0/N
  function renderGift() {
    const g = $('#home-gift'), left = ads.giftLeft(), wait = ads.giftWaitMs();
    g.classList.toggle('on', ads.on);
    g.classList.toggle('wait', left <= 0 || wait > 0);
    $('.adtag', g).textContent = left <= 0 ? '0/' + ads.CFG.reward.giftPerDay : wait > 0 ? A.fmtTime(Math.ceil(wait / 1000)) : 'AD';
    const m = $('.gift-m');   // hộp thoại hộp quà đang mở: cập nhật đếm ngược và nút
    if (m) { $('.note', m).textContent = giftNote(); $('[data-do=watch]', m).disabled = !ads.canReward('gift'); }
  }
  // bốc 1 món theo trọng số; tim đầy thì bỏ món tim
  function rollGift() {
    const pool = ads.CFG.reward.giftPool.filter((p) => !p.heart || store.d.hearts < store.MAX_HEARTS);
    let r = Math.random() * pool.reduce((s, p) => s + p.w, 0);
    for (const p of pool) if ((r -= p.w) < 0) return p;
    return pool[0];
  }
  const GIFT_IC = { coins: 'coin', hint: 'search', undo: 'undo', magnet: 'magnet', heart: 'heart' };
  function giftModal() {
    if (!ads.on) return;
    const can = ads.canReward('gift');
    A.modal({
      titleKey: 'gift', cls: 'gift-m',
      html: `<div class="offer-ic">${ic('gift')}</div><p class="note">${giftNote()}</p><div class="m-col"><button class="btn ad" data-do="watch" ${can ? '' : 'disabled'}><em class="adtag">AD</em>${t('giftOpen')}</button></div>`,
      on: { watch: (m) => watch('gift', () => {
        const d = store.d, g = rollGift();
        d.gift = 0; d.giftTs = Date.now();
        if (g.coins) store.earn(g.coins);
        for (const k of ['hint', 'undo', 'magnet']) if (g[k]) d.boost[k] = (d.boost[k] || 0) + g[k];
        if (g.heart) d.hearts = Math.min(store.MAX_HEARTS, d.hearts + g.heart);
        store.save(); audio.sfx('coin'); renderHome();
        const got = Object.keys(GIFT_IC).filter((k) => g[k]).map((k) => `<span class="gift-got">${ic(GIFT_IC[k])} +${g[k]}</span>`).join('');
        m.close();
        A.modal({
          titleKey: 'giftGot',
          html: `<div class="offer-ic gift-pop">${got}</div><div class="m-btns"><button class="btn pri" data-close>${t('ok')}</button></div>`,
        });
      }) },
    });
  }
  // thiếu xu: mời xem quảng cáo lấy xu nếu còn lượt
  A.noCoins = function () {
    A.toast(t('noCoins'));
    if (ads.canReward('coins')) coinsModal();
  };
  // một món có giá xu: cho chọn xem quảng cáo (miễn phí) hoặc trả xu; xong thì chạy o.done()
  A.adOffer = function (o) {
    A.modal({
      titleKey: 'adOfferTtl', onClose: holdGame(),
      html: `<div class="offer-ic">${o.icon}</div><div class="m-col">${adBtn('watch', t('free'))}<button class="btn sec" data-do="pay">${ic('coin')} ${o.cost}</button></div>`,
      on: {
        watch: (m) => watch(o.place, () => { m.close(); o.done(); }),
        pay: (m) => {
          if (!store.spend(o.cost)) return A.noCoins();
          A.updateCoins(); audio.sfx('coin'); m.close(); o.done();
        },
      },
    });
  };

  /* ---------- trang chủ ---------- */
  function renderHome() {
    const d = store.d;
    A.updateCoins();
    $('#home-level').textContent = t('levelN', { n: Math.min(d.unlocked, TOTAL) });
    $('#home-stars').textContent = store.stars() + ' / ' + TOTAL * 3;
    $('#album-new').classList.toggle('on', d.newPhotos > 0);
    renderGift();
    renderNoAds();
    tickHearts();
  }
  /* ---------- xoá quảng cáo (mua một lần, xem iap.js) ---------- */
  const iap = SN.iap;
  const canBuy = () => iap.on && !iap.owned();
  function renderNoAds() {
    $('#home-noads').classList.toggle('on', canBuy());
  }
  const buyLabel = () => (iap.price() ? t('buyFor', { p: iap.price() }) : t('noAds'));
  function noAdsModal() {
    if (!canBuy()) return;
    const li = (icon, key) => `<li>${ic(icon)}<span>${t(key)}</span></li>`;
    A.modal({
      titleKey: 'noAdsTitle', cls: 'noads-m', onClose: holdGame(),
      html: `<div class="offer-ic">${ic('noads')}</div><ul class="perks">${li('check', 'noAdsBanner')}${li('check', 'noAdsInter')}${li('gift', 'noAdsReward')}</ul>` +
        `<p class="note">${t('noAdsOnce')}</p><div class="m-col"><button class="btn pri" data-do="buy">${buyLabel()}</button></div>` +
        `<div class="set-links"><button class="link" data-do="restore">${t('restore')}</button></div>`,
      on: { buy: () => iap.buy(), restore: () => iap.restore() },
    });
  }
  const IAP_TOAST = { bought: 'noAdsThanks', restored: 'noAdsThanks', nothing: 'restoreNone', pending: 'buyPending', unavailable: 'storeWait', error: 'buyFail' };
  function onIap(event) {
    renderNoAds();
    const m = $('.noads-m');
    if (iap.owned()) {
      if (m) m.close();
      $$('.set-noads').forEach((b) => b.remove());
    } else if (m) $('[data-do=buy]', m).textContent = buyLabel();   // giá vừa tải xong
    if (IAP_TOAST[event]) A.toast(t(IAP_TOAST[event]));
  }
  function tickHearts() {
    const ms = store.nextHeartMs(), d = store.d;
    $$('.h-count').forEach((e) => { e.textContent = d.hearts; });
    $$('.h-time').forEach((e) => { e.textContent = d.hearts >= store.MAX_HEARTS ? t('full') : A.fmtTime(Math.ceil(ms / 1000)); });
  }
  function heartsModal() {
    const body = () => {
      const d = store.d, full = d.hearts >= store.MAX_HEARTS;
      return `<div class="hearts-big">${Array.from({ length: store.MAX_HEARTS }, (_, i) => `<i class="${i < d.hearts ? '' : 'off'}">${ic('heart')}</i>`).join('')}</div>` +
        `<p>${full ? t('full') : t('noHeartsDesc') + ' <b class="h-time"></b>'}</p>` +
        `<div class="m-col">${!full && ads.canReward('heart') ? adBtn('adheart', `+1 ${ic('heart')}`) : ''}<button class="btn pri" data-do="refill" ${full ? 'disabled' : ''}>${t('refill')} ${ic('coin')} ${REFILL_COST}</button></div>`;
    };
    A.modal({
      title: store.d.hearts > 0 ? ic('heart') : t('noHearts'), html: body(),
      on: {
        refill: (m) => {
          if (!store.spend(REFILL_COST)) return A.noCoins();
          store.d.hearts = store.MAX_HEARTS; store.d.heartTs = 0; store.save();
          audio.sfx('coin'); renderHome(); m.close();
        },
        adheart: (m) => watch('heart', () => {
          const d = store.d;
          store.tickHearts();
          d.hearts = Math.min(store.MAX_HEARTS, d.hearts + 1);
          if (d.hearts >= store.MAX_HEARTS) d.heartTs = 0;
          store.save(); audio.sfx('coin'); renderHome(); m.close();
        }),
      },
    });
    tickHearts();
  }
  A.startLevel = function (n) {
    store.tickHearts();
    if (store.d.hearts <= 0) return heartsModal();
    A.go('game', () => SN.game.start(n));
  };
  function leaveGame(cost) {
    if (cost) store.useHeart();
    SN.game.stop();
    A.go('home', renderHome);
  }
  function retryGame() {
    store.useHeart();
    if (store.d.hearts <= 0) { SN.game.stop(); A.go('home', () => { renderHome(); heartsModal(); }); return; }
    const n = SN.game.level();
    A.go('game', () => SN.game.start(n));
  }

  /* ---------- lật trang ---------- */
  function flip(page, render, dir) {
    if (page._finishFlip) {
      if (dir) return false;
      page._finishFlip();
    }
    if (quietMotion() || !dir) { page.innerHTML = ''; render(page); return true; }
    audio.sfx('flip');
    const leaf = document.createElement('div'), front = document.createElement('div'), back = document.createElement('div');
    leaf.className = 'leaf ' + dir; front.className = 'face front'; back.className = 'face back';
    leaf.append(front, back);
    if (dir === 'next') { while (page.firstChild) front.appendChild(page.firstChild); render(page); }
    else render(front);
    page.appendChild(leaf);
    page._finishFlip = () => {
      clearTimeout(timer);
      if (dir === 'prev') { [...page.children].forEach((c) => { if (c !== leaf) c.remove(); }); while (front.firstChild) page.appendChild(front.firstChild); }
      leaf.remove(); page._finishFlip = null;
    };
    const timer = setTimeout(page._finishFlip, 770);
    return true;
  }
  function bindSwipe(book, turn) {
    let start = null, swiped = false;
    book.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) { start = null; return; }
      if (e.button !== 0) return;
      swiped = false;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    book.addEventListener('touchmove', (e) => {
      if (!start || !e.cancelable || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = Math.abs(touch.clientX - start.x), dy = Math.abs(touch.clientY - start.y);
      if (dx > 12 && dx > dy) e.preventDefault();
    }, { passive: false });
    document.addEventListener('pointerup', (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < Math.max(32, book.clientWidth * .12) || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      swiped = true;
      requestAnimationFrame(() => turn(dx < 0 ? 1 : -1));
    });
    document.addEventListener('pointercancel', (e) => { if (start?.id === e.pointerId) start = null; });
    book.addEventListener('click', (e) => {
      if (swiped && e.detail) { e.preventDefault(); e.stopPropagation(); swiped = false; }
    }, true);
  }

  /* ---------- danh sách cấp độ ---------- */
  function lvHTML(p) {
    let h = '<div class="pg lv-grid">';
    for (let i = 0; i < PER_LV; i++) {
      const n = p * PER_LV + i + 1;
      if (n > TOTAL) { h += '<div class="lv none"></div>'; continue; }
      const rec = store.d.levels[n], tag = `<span class="lv-tag">${t('levelN', { n })}</span>`;
      if (n <= store.d.unlocked) h += `<button class="lv ${rec ? 'done' : 'cur'}" data-n="${n}">${tag}<b class="lv-name">${t('r_' + core.sceneKindOf(n))}</b><span class="lv-stars">${stars(rec ? rec.stars : 0)}</span><span class="lv-time">${ic('clock')}${rec ? A.fmtTime(rec.best) : '--:--'}</span></button>`;
      else h += `<div class="lv lock">${tag}${ic('lock')}<b>${t('locked')}</b></div>`;
    }
    return h + '</div>';
  }
  function renderLevels(dir) {
    const pages = LV_PAGES;
    if (!flip($('#lv-page'), (el) => { el.insertAdjacentHTML('beforeend', lvHTML(lvPage)); }, dir)) return false;
    $('#lv-pg').textContent = lvPage + 1 + ' / ' + pages;
    document.querySelectorAll('[data-act="lv-prev"],[data-act="lv-back"]').forEach((b) => { b.disabled = lvPage <= 0; });
    document.querySelectorAll('[data-act="lv-next"],[data-act="lv-fwd"]').forEach((b) => { b.disabled = lvPage >= pages - 1; });
    return true;
  }
  function starModal() {
    const lv = core.genLevel(Math.min(store.d.unlocked, TOTAL));
    A.modal({
      titleKey: 'starRating',
      html: `<div class="sr"><b>${t('cleared')}</b><span>${stars(1)}</span></div><div class="sr"><b>${t('within', { t: A.fmtTime(lv.t2) })}</b><span>${stars(2)}</span></div><div class="sr"><b>${t('within', { t: A.fmtTime(lv.t3) })}</b><span>${stars(3)}</span></div>` +
        `<p class="note" style="margin-top:3cqw"><b>${t('levelN', { n: lv.n })}</b> · ${t('starNote')}</p><div class="m-col"><button class="btn pri" data-close>${t('ok')}</button></div>`,
    });
  }

  /* ---------- album ---------- */
  const palCache = {};
  const palOf = (n) => (palCache[n] !== undefined ? palCache[n] : (palCache[n] = core.genLevel(n).scenePal));
  function alHTML(p) {
    const { title, accent } = SN.i18n.albumChapter(p);
    let h = `<div class="pg"><div class="al-title" style="--chapter:${accent}"><span>${title}</span></div><div class="ph-grid">`;
    for (let i = 0; i < PER_AL; i++) {
      const n = p * PER_AL + i + 1, rec = store.d.levels[n], rot = ((n * 53) % 7) - 3;
      if (n > TOTAL) break;
      const roomName = t('r_' + kindOf(n));
      if (rec) h += `<button class="ph" data-photo="${n}" style="rotate:${rot * 0.7}deg"><span class="ph-img">${art.room(kindOf(n), palOf(n))}</span><span class="ph-cap"><b class="ph-name">${roomName}</b><em>${n} · ${stars(rec.stars)}</em></span></button>`;
      else h += `<button class="ph lock" data-photo="${n}" style="rotate:${rot * 0.7}deg"><span class="ph-img"><span>${ic('lock')}${t('locked')}</span></span><span class="ph-cap"><b class="ph-name">${roomName}</b><em>${n}</em></span></button>`;
    }
    return h + '</div></div>';
  }
  function renderAlbum(dir) {
    const pages = AL_PAGES;
    if (!flip($('#al-page'), (el) => { el.insertAdjacentHTML('beforeend', alHTML(alPage)); }, dir)) return false;
    $('#al-pg').textContent = alPage + 1 + ' / ' + pages;
    document.querySelectorAll('[data-act="al-prev"],[data-act="al-back"]').forEach((b) => { b.disabled = alPage <= 0; });
    document.querySelectorAll('[data-act="al-next"],[data-act="al-fwd"]').forEach((b) => { b.disabled = alPage >= pages - 1; });
    return true;
  }
  function photoModal(n) {
    const rec = store.d.levels[n];
    if (!rec) return A.toast(t('photoLocked', { n }));
    const scene = SN.sceneAssets[kindOf(n)];
    A.modal({ title: t('r_' + kindOf(n)), html: `<div class="photo-big" style="aspect-ratio:${scene.width || 2000}/1500">${art.room(kindOf(n), palOf(n))}</div><p class="win-lv">${t('levelN', { n })} · ${t('best')} ${A.fmtTime(rec.best)}</p><div class="lv-stars" style="justify-content:center;font-size:9cqw">${stars(rec.stars)}</div>` });
  }

  /* ---------- cài đặt ---------- */
  const languageName = (id) => (SN.i18n.LANGS.find((lang) => lang.id === id) || SN.i18n.LANGS[0]).name;
  function chooseLanguage(settings, opener) {
    const name = $('span', opener);
    const options = SN.i18n.LANGS.map(({ id, name }) => {
      const active = id === document.documentElement.lang;
      return `<button class="lang-option" data-do="language" data-lang="${id}" aria-pressed="${active}"><span lang="${id}">${name}</span>${ic('check')}</button>`;
    }).join('');
    const picker = A.modal({
      titleKey: 'language', cls: 'language-picker', html: `<div class="lang-list">${options}</div>`,
      onClose: () => { settings.inert = false; opener.focus(); },
      on: { language: (mm, option) => {
        store.d.lang = option.dataset.lang; store.save();
        name.textContent = languageName(store.d.lang);
        name.lang = store.d.lang;
        SN.i18n.setLang(store.d.lang); SN.i18n.apply(document); A.refresh();
        $$('[data-theme-pick]', settings).forEach(button => button.setAttribute('aria-label', t('th_' + button.dataset.themePick)));
        mm.close();
      } },
    });
    settings.inert = true;
    $('.m-card', picker).setAttribute('role', 'dialog');
    $('.m-card', picker).setAttribute('aria-modal', 'true');
    $('.m-card', picker).setAttribute('aria-labelledby', 'language-picker-title');
    $('.ttl', picker).id = 'language-picker-title';
    $('[aria-pressed="true"]', picker).focus();
    picker.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); picker.close(); }
      if (e.key !== 'Tab') return;
      const buttons = $$('button', picker);
      const index = buttons.indexOf(document.activeElement);
      if ((!e.shiftKey && index === buttons.length - 1) || (e.shiftKey && index === 0)) {
        e.preventDefault(); buttons[e.shiftKey ? buttons.length - 1 : 0].focus();
      }
    });
  }
  A.settings = function (inGame) {
    const d = store.d;
    let leaving = false;
    const row = (icon, key, ctl, detail, labelKey=key) => `<div class="set-row set-${key}"><i>${ic(icon)}</i><div class="set-label"><label id="${key}-setting" data-i18n="${labelKey}">${t(labelKey)}</label>${detail ? `<small id="${detail}" data-i18n="${detail}">${t(detail)}</small>` : ''}</div>${ctl}</div>`;
    const tg = (k, label, detail) => `<button class="tg${d[k] ? ' on' : ''}" data-tg="${k}" aria-pressed="${!!d[k]}" aria-labelledby="${label}-setting"${detail ? ` aria-describedby="${detail}"` : ''}><i>${ic('check')}</i></button>`;
    const rng = (k) => `<input type="range" min="0" max="100" step="5" value="${d[k]}" data-rng="${k}" aria-labelledby="${k}-setting" style="--v:${d[k]}%">`;
    const html =
      '<div class="settings-group">' + row('music', 'music', rng('music')) + row('sound', 'sound', rng('sound')) + row('vibrate', 'vibrate', tg('vibrate', 'vibrate')) + '</div><div class="settings-group">' +
      row('globe', 'language', `<button class="lang-trigger" data-do="language" aria-haspopup="dialog" aria-describedby="language-label"><span lang="${document.documentElement.lang}">${languageName(d.lang)}</span>${ic('chevron')}</button>`) +
      row('palette', 'theme', `<div class="swatches">${Object.keys(THEMES).map((k) => `<button class="sw${k === d.theme ? ' on' : ''}" data-theme-pick="${k}" aria-label="${t('th_' + k)}" aria-pressed="${k === d.theme}"><img src="assets/home-${k}.jpg" alt="" loading="lazy" decoding="async"><i aria-hidden="true">${ic('check')}</i></button>`).join('')}</div>`) +
      `</div><div class="settings-group"><h3 class="settings-caption">${ic('eye')}<span data-i18n="settingsObserve">${t('settingsObserve')}</span></h3>` +
      row('eye', 'assist', tg('assist', 'assist'), null, 'assistShort') + row('eye', 'coveredStrength', rng('coveredStrength'), null, 'coveredStrengthShort') +
      row('clock', 'showTimer', tg('timer', 'showTimer')) +
      row('search', 'bigItems', tg('bigTray', 'bigItems', 'bigItemsDetail'), 'bigItemsDetail') +
      '</div><div class="settings-group">' + row('spark', 'calm', tg('calm', 'calm')) + '</div>' +
      (canBuy() ? `<button class="btn sec set-noads" data-do="noads">${ic('noads')}<span data-i18n="noAds">${t('noAds')}</span></button>` : '') +
      `<div class="set-links"><button class="link" data-do="how" data-i18n="howTo">${t('howTo')}</button>${inGame ? '' : `<button class="link danger" data-do="reset" data-i18n="reset">${t('reset')}</button>`}</div>` +
      (inGame ? `<div class="set-game"><button class="btn sec sqb" data-do="home" aria-label="Home">${ic('home')}</button><button class="btn sec" data-do="retry"><span data-i18n="retry">${t('retry')}</span>${ic('heart')}</button><button class="btn pri wide" data-do="cont"><span data-i18n="cont">${t('cont')}</span>${ic('play')}</button></div>` : '') +
      `<p class="ver">Snug Nook · v1.0</p>`;
    const m = A.modal({
      titleKey: 'settings', html, cls: 'settings',
      onClose: () => { store.save(); if (inGame && !leaving) SN.game.resume(); },
      on: {
        language: chooseLanguage,
        noads: noAdsModal,
        how: () => howModal(),
        reset: (mm) => A.confirm(t('resetAsk'), () => { store.reset(); mm.close(true); renderHome(); }),
        cont: (mm) => mm.close(),
        home: (mm) => A.confirm(t('quitAsk'), () => { leaving = true; mm.close(true); store.save(); ads.inter('home', () => leaveGame(true)); }),
        retry: (mm) => { leaving = true; mm.close(true); store.save(); ads.inter('quit', retryGame); },
      },
    });
    const decorations = document.createElement('div');
    decorations.className = 'notebook-decor';
    decorations.setAttribute('aria-hidden', 'true');
    decorations.innerHTML = '<div class="notebook-cat"></div><div class="notebook-rings">'+ '<i></i>'.repeat(6) + '</div><div class="notebook-tabs"><i></i><i></i><i></i></div><div class="notebook-flower"></div>';
    $('.m-card', m).appendChild(decorations);
    const footer = $('.set-game', m);
    if (footer) $('.m-card', m).appendChild(footer);
    $('[data-i18n="language"]', m).id = 'language-label';
    m.addEventListener('input', (e) => {
      const k = e.target.dataset.rng;
      if (!k) return;
      d[k] = +e.target.value;
      e.target.style.setProperty('--v', d[k] + '%');
      audio.setVolume(d.music, d.sound);
      if (k === 'coveredStrength') SN.game.applySettings();
      if (k === 'sound') audio.sfx('click');
    });
    m.addEventListener('click', (e) => {
      const g = e.target.closest('[data-tg]'), sw = e.target.closest('[data-theme-pick]');
      if (g) {
        const k = g.dataset.tg;
        audio.sfx('click');
        d[k] = !d[k]; if (k === 'assist') d.assistVer = 2; g.classList.toggle('on', d[k]); store.save();
        g.setAttribute('aria-pressed', String(d[k]));
        if (k === 'vibrate' && d[k]) audio.vibrate(40);
        applyTheme(); SN.game.applySettings();
      }
      if (sw) {
        audio.sfx('click');
        d.theme = sw.dataset.themePick; d.themeVer = 2; store.save(); applyTheme();
        $$('.sw', m).forEach((x) => {
          x.classList.toggle('on', x === sw);
          x.setAttribute('aria-pressed', String(x === sw));
        });
      }
    });
    return m;
  };
  function howModal() {
    const HOW_ART = [
      // 1. Chạm món đồ -> bay vào rương cùng loại
      `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="31" y="28" width="27" height="24" rx="5" fill="#e5a65e" stroke="#6c4020" stroke-width="2.4"/><path d="M35 28c0-6 4-8 6-3m12 3c0-6-4-8-6-3" fill="#f6cf93" stroke="#6c4020" stroke-width="2.2" stroke-linejoin="round"/><rect x="35" y="34" width="19" height="8" rx="3" fill="#fffaf0" stroke="#6c4020" stroke-width="1.6"/><circle cx="15" cy="40" r="9.5" fill="#ef7e70" stroke="#6c4020" stroke-width="2.3"/><path d="M15 30c1-3 4-4 6-3" fill="none" stroke="#6db874" stroke-width="2.4" stroke-linecap="round"/><path d="M19 26q11-14 23-6" fill="none" stroke="#ff8f7a" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M39 14l5 6-7 1" fill="none" stroke="#ff8f7a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      // 2. Lấy đồ phía trên trước (trên sáng, dưới mờ bị đè)
      `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="28" width="28" height="24" rx="6" fill="#c9c2d4" stroke="#7a6f8a" stroke-width="2.2" opacity=".75"/><circle cx="24" cy="40" r="5" fill="#fff8" /><rect x="24" y="12" width="28" height="24" rx="6" fill="#ffd56b" stroke="#6c4020" stroke-width="2.4"/><path d="M32 24l4 4 8-8" fill="none" stroke="#3c9460" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="50" r="6.5" fill="#ef7067" stroke="#6c4020" stroke-width="2"/><path d="M13.5 47.5l5 5m0-5l-5 5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      // 3. Khay chờ đầy là thua
      `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="28" width="54" height="24" rx="7" fill="#df9f57" stroke="#6c4020" stroke-width="2.4"/><rect x="9" y="33" width="10" height="14" rx="3" fill="#fffaf0" stroke="#8b5629" stroke-width="1.6"/><rect x="21" y="33" width="10" height="14" rx="3" fill="#fffaf0" stroke="#8b5629" stroke-width="1.6"/><rect x="33" y="33" width="10" height="14" rx="3" fill="#fffaf0" stroke="#8b5629" stroke-width="1.6"/><rect x="45" y="33" width="10" height="14" rx="3" fill="#ffd6d2" stroke="#d14c45" stroke-width="1.8"/><circle cx="14" cy="40" r="3.4" fill="#7fb4e8"/><circle cx="26" cy="40" r="3.4" fill="#f4a3bd"/><circle cx="38" cy="40" r="3.4" fill="#84c98b"/><circle cx="50" cy="18" r="9.5" fill="#ff6b63" stroke="#6c4020" stroke-width="2.2"/><path d="M50 13.5v5.5" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="50" cy="22.8" r="1.6" fill="#fff"/></svg>`,
      // 4. Đầy hộp -> tự hút & dọn bớt 1 món khỏi khay
      `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="20" width="26" height="22" rx="5" fill="#84c98b" stroke="#37634f" stroke-width="2.3"/><path d="M16 31l4.5 4.5 9-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8z" fill="#ffd56b"/><rect x="34" y="42" width="24" height="12" rx="4" fill="#df9f57" stroke="#6c4020" stroke-width="2"/><circle cx="46" cy="48" r="3.8" fill="#ffe08a" stroke="#6c4020" stroke-width="1.5"/><path d="M46 42q0-14-8-14" fill="none" stroke="#5bb884" stroke-width="2.6" stroke-linecap="round"/><path d="M41 24l-5 4 5 4" fill="none" stroke="#5bb884" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      // 5. 3 nút trợ giúp thật
      `<div class="how-boost-icons"><span>${ic('search', true)}</span><span>${ic('magnet', true)}</span><span>${ic('undo', true)}</span></div>`,
      // 6. Chụm / kéo thu phóng
      `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="29" cy="29" r="16" fill="#d9f2f7" stroke="#6c4020" stroke-width="2.6"/><path d="M41 41l12 12" stroke="#6c4020" stroke-width="5.5" stroke-linecap="round"/><path d="M41 41l12 12" stroke="#df9f57" stroke-width="2.6" stroke-linecap="round"/><path d="M22 29h14M29 22v14" stroke="#3f8f82" stroke-width="3" stroke-linecap="round"/><path d="M12 12l5 5m-5-5h5m-5 0v5M52 14l-5 5m5-5h-5m5 0v5" fill="none" stroke="#f0943c" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    ];
    const cards = [1, 2, 3, 4, 5, 6].map((i) => (
      `<li class="how-card" style="--hi:${i - 1}">` +
      `<div class="how-vis"><em class="how-num">${i}</em>${HOW_ART[i - 1]}</div>` +
      `<div class="how-txt"><p>${t('how' + i)}</p>${i === 5 ? `<div class="how-tags"><span>${t('hint')}</span><span>${t('magnet')}</span><span>${t('undo')}</span></div>` : ''}</div>` +
      `</li>`
    )).join('');
    const m = A.modal({
      titleKey: 'howTo',
      cls: 'howto',
      html: `<ol class="how-cards">${cards}</ol><div class="m-col how-foot"><button class="btn pri" data-close>${t('ok')}</button></div>`,
    });
    const cat = document.createElement('div');
    cat.className = 'howto-cat';
    cat.setAttribute('aria-hidden', 'true');
    $('.m-card', m).appendChild(cat);
  }
  // đổi ngôn ngữ: vẽ lại những chỗ chữ được ghép bằng mã
  A.refresh = function () {
    renderHome();
    if (cur === 'levels') renderLevels();
    if (cur === 'album') renderAlbum();
    SN.game.relabel();
  };

  /* ---------- thắng / thua ---------- */
  A.winModal = function (r) {
    const last = r.n >= TOTAL;
    const scene = art.playRoom(r.lv.sceneKind, r.lv.scenePal);
    const meta = SN.sceneAssets?.[r.lv.sceneKind];
    const frameRatio = Math.max(1.33, Math.min(1.78, (meta?.width || 2000) / 1500)).toFixed(3);
    const photo = scene.file
      ? `<img class="win-photo" src="${scene.file}" alt="" decoding="async" draggable="false">`
      : scene.svg;
    const m = A.modal({
      titleKey: 'win', cls: 'win', closable: false,
      html: `<div class="win-polaroid">` +
        `<div class="win-pic" style="aspect-ratio:${frameRatio}">${photo}<i class="shine"></i></div>` +
        `<p class="win-lv"><span>${t('levelN', { n: r.n })}</span><em>·</em><b>${t('r_' + r.lv.sceneKind)}</b></p>` +
        `</div>` +
        `<div class="win-stars">${[0, 1, 2].map((i) => `<i class="ws${i < r.stars ? ' lit' : ''}" style="--i:${i}">${ic(i < r.stars ? 'star' : 'star0')}</i>`).join('')}</div>` +
        `<div class="win-stats">` +
        `<div class="win-pill win-time-pill">${ic('clock')}<span>${A.fmtTime(r.time)}</span>${r.newBest ? `<span class="badge">${t('newBest')}</span>` : ''}</div>` +
        `<div class="win-pill win-reward">${ic('coin')}<span class="win-amt">+${r.reward}</span></div>` +
        `</div>` +
        (ads.canReward('win') ? `<div class="m-col win-ad">${adBtn('mul', `${ic('coin')} x${ads.CFG.reward.winMul}`)}</div>` : '') +
        `<div class="m-btns"><button class="btn sec sqb" data-do="home" aria-label="Home">${ic('home')}</button>${last ? '' : `<button class="btn pri win-next" data-do="next">${t('nextLevel')}${ic('play')}</button>`}</div>`,
      on: {
        mul: (mm, b) => watch('win', () => {
          const mul = ads.CFG.reward.winMul;
          store.earn(r.reward * (mul - 1)); A.updateCoins(); audio.sfx('coin');
          $('.win-amt', mm).textContent = '+' + r.reward * mul;
          $('.win-reward', mm).classList.add('boosted');
          b.closest('.win-ad').remove();
        }),
        home: (mm) => { mm.close(true); ads.inter('win', () => leaveGame(false)); },
        next: (mm) => { mm.close(true); ads.inter('win', () => A.startLevel(r.n + 1)); },
      },
    });
    const rays = document.createElement('div');
    rays.className = 'win-rays';
    rays.setAttribute('aria-hidden', 'true');
    m.prepend(rays);
    if (!quietMotion()) {
      setTimeout(() => {
        if (!m.isConnected) return;
        const c = fx.center($('.m-head', m));
        fx.burst(c.x, c.y, { type: 'conf', n: 26, speed: 1.05, life: 1.15, gravity: 24, colors: ['#ffd56b', '#ff8f7a', '#8fd6b8', '#c3a6ef', '#fff6c4'] });
      }, 180);
    }
    for (let i = 0; i < r.stars; i++) setTimeout(() => {
      if (!m.isConnected) return;
      audio.sfx('star');
      const c = fx.center($$('.ws', m)[i]);
      fx.burst(c.x, c.y, { type: 'star', n: 10, speed: 0.78, life: 0.78, gravity: 18, colors: ['#ffd56b', '#fff6c4', '#ff9f6b'] });
    }, 560 + i * 280);
    A.updateCoins();
    return m;
  };
  A.failModal = function () {
    const cost = SN.game.COST.revive, adRevive = ads.canReward('revive');
    A.modal({
      titleKey: 'fail', cls: 'fail', closable: false,
      html: `<div class="fail-art"><i></i><i></i><i></i></div><p>${t('failDesc')}</p>` +
        `<div class="m-col">${adRevive ? adBtn('adrevive', t('revive')) : ''}<button class="btn ${adRevive ? 'sec' : 'pri'}" data-do="revive">${t('revive')} ${ic('coin')} ${cost}</button>` +
        `<div class="m-btns" style="margin:0"><button class="btn sec sqb" data-do="home" aria-label="Home">${ic('home')}</button><button class="btn sec" data-do="retry">${t('retry')}${ic('heart')}</button></div></div>`,
      on: {
        revive: (mm) => {
          if (!store.spend(cost)) return A.noCoins();
          A.updateCoins(); audio.sfx('coin'); mm.close(true); SN.game.revive();
        },
        adrevive: (mm) => watch('revive', () => { mm.close(true); SN.game.revive(); }),
        home: (mm) => { mm.close(true); ads.inter('home', () => leaveGame(true)); },
        retry: (mm) => { mm.close(true); ads.inter('fail', retryGame); },
      },
    });
  };

  /* ---------- thao tác chung ---------- */
  const ACT = {
    settings: () => A.settings(false),
    pause: () => { if (!SN.game.active()) return; SN.game.pause(); A.settings(true); },
    hearts: heartsModal,
    coins: coinsModal,
    gift: giftModal,
    noads: noAdsModal,
    play: () => A.startLevel(Math.min(store.d.unlocked, TOTAL)),
    levels: () => { lvPage = Math.floor((Math.min(store.d.unlocked, TOTAL) - 1) / PER_LV); A.go('levels', () => renderLevels()); },
    album: () => { store.d.newPhotos = 0; store.save(); alPage = Math.floor((core.clamp(store.d.unlocked - 1, 1, TOTAL) - 1) / PER_AL); A.go('album', () => renderAlbum()); },
    home: () => (cur === 'album' || cur === 'levels' ? ads.inter(cur, () => A.go('home', renderHome)) : A.go('home', renderHome)),
    starinfo: starModal,
    'lv-prev': () => turnLv(-1), 'lv-next': () => turnLv(1), 'lv-back': () => turnLv(-JUMP), 'lv-fwd': () => turnLv(JUMP),
    'al-prev': () => turnAl(-1), 'al-next': () => turnAl(1), 'al-back': () => turnAl(-JUMP), 'al-fwd': () => turnAl(JUMP),
  };
  function bind() {
    bindSwipe($('.lv-book'), turnLv);
    bindSwipe($('.al-book'), turnAl);
    if (document.fullscreenEnabled && matchMedia('(display-mode: browser)').matches && !navigator.standalone) {
      document.addEventListener('click', () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
      }, { capture: true, once: true });
    }
    document.addEventListener('pointerdown', () => audio.unlock(), { passive: true });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (a?.closest('#scr-home') && !quietMotion() && ACT[a.dataset.act]) {
        const point = fx.center(a);
        fx.burst(point.x, point.y, { n: 6, type: 'star', speed: .4, gravity: 12, life: .45, size: .55, colors: ['#fff6c4', THEMES[store.d.theme][1], '#ffe08a'] });
      }
      if (a && ACT[a.dataset.act]) { audio.sfx('click'); ACT[a.dataset.act](); return; }
      const lv = e.target.closest('button.lv[data-n]');
      if (lv) {
        audio.sfx('click');
        const n = +lv.dataset.n;
        store.tickHearts();
        if (store.d.hearts <= 0) A.startLevel(n); else ads.inter('pick', () => A.startLevel(n));
        return;
      }
      const ph = e.target.closest('[data-photo]');
      if (ph) { audio.sfx('click'); photoModal(+ph.dataset.photo); }
    });
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('visibilitychange', () => { if (document.hidden) store.save(); });
    setInterval(() => {
      if (cur === 'home' || $('.h-time')) tickHearts();
      if (cur === 'home') renderGift(); // đếm ngược thời gian chờ của hộp quà
      tickCoins();                      // đếm ngược trong hộp "Xu miễn phí" (mở được cả trong màn chơi)
    }, 1000);
  }

  /* ---------- khởi động ---------- */
  async function boot() {
    await SN.art.ready();
    store.load();
    const q = new URLSearchParams(location.search);
    if (q.get('lang')) store.d.lang = q.get('lang');   // thử nhanh: ?lang=vi&theme=night
    if (THEMES[q.get('theme')]) store.d.theme = q.get('theme');
    SN.i18n.setLang(store.d.lang);
    applyTheme();
    audio.setVolume(store.d.music, store.d.sound);
    $$('[data-ic]').forEach((e) => { e.innerHTML = ic(e.dataset.ic, !!e.closest('#scr-game')); });
    $$('[data-logo]').forEach((e) => { e.innerHTML = art.logo(); });
    $('#load-cat').innerHTML = art.cat();
    $('#wipe i').innerHTML = art.cat();
    SN.i18n.apply(document);
    fx.init();
    SN.homeAtmosphere.init();
    bind();
    iap.listen(onIap);
    renderHome();

    const first = store.d.first;
    const tips = ['tip1', 'tip2', 'tip3', 'tip4'];
    let pct = 0, tip = Math.floor(Math.random() * tips.length);
    $('#load-tip').textContent = t(tips[tip]);
    const done = () => {
      const scr = q.get('scr');
      if (q.get('lv')) A.go('game', () => { SN.game.start(core.clamp(+q.get('lv') || 1, 1, TOTAL)); if (q.get('auto')) SN.game.autoPlay(+q.get('auto')); });
      else if (scr === 'levels') ACT.levels();
      else if (scr === 'album') ACT.album();
      else if (first && !scr) A.go('game', () => SN.game.start(1)); // lần đầu mở game: vào thẳng màn 1 có hướng dẫn
      else A.go('home', renderHome);
      const m = q.get('m');
      if (m) setTimeout(() => ({ settings: () => A.settings(false), stars: starModal, how: howModal, hearts: heartsModal, pause: () => ACT.pause(), noads: noAdsModal, fail: () => A.failModal(), win: () => A.winModal({ n: 3, time: 46, stars: 3, reward: 52, lv: core.genLevel(3), newBest: true }) }[m] || (() => {}))(), 900);
    };
    const speed = q.get('fast') ? 100 : first ? 9 : 14;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + speed * (0.5 + Math.random()));
      $('#load-fill').style.width = pct + '%';
      $('#load-cat').style.left = pct + '%';
      $('#load-pct').textContent = Math.round(pct) + '%';
      if (pct >= 100) { clearInterval(timer); setTimeout(done, 350); }
    }, 180);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
