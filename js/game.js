/*
 * game.js — màn chơi: dựng phòng và đồ vật, nhận thao tác chạm / kéo / phóng to, và diễn hoạt các sự kiện
 * do Engine (core.js) trả về. Mọi luật chơi nằm ở core.js; tệp này chỉ lo hiển thị và nhịp hoạt ảnh.
 */
(function () {
  'use strict';
  const SN = window.SN;
  const { core, art, fx, audio, store } = SN;
  const $ = (s, r) => (r || document).querySelector(s);
  const icon = (name) => art.icon(name, true);
  const G = (SN.game = {});
  const COST = (G.COST = { hint: 30, magnet: 60, undo: 20, box: 80, slot: 50, revive: 60 });

  let E = null, lv = null, n = 0, els = null;
  let over = true, paused = false, busy = 0, flights = 0;
  let started = false, running = false, tStart = 0, tAcc = 0, timerId = 0;
  let combo = 0, lastHit = 0, maxCombo = 0;
  let boxUI = [null, null, null, null];
  const inFlight = new Set();
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quietEffects = () => store.d.calm || motionPreference.matches;
  const view = { s: 1, x: 0, y: 0 };
  let tutTimer = 0, tutStep = 0;
  const timers = new Set();
  const after = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, store.d.calm ? ms * 0.5 : ms); timers.add(id); };

  function init() {
    els = {
      scr: $('#scr-game'), vp: $('#viewport'), world: $('#world'), room: $('#room'), items: $('#items'),
      boxes: $('#boxes'), tray: $('#tray'), boost: $('#boosters'), praise: $('#praise'), tut: $('#tut'),
      name: $('#g-name'), time: $('#g-time'), timer: $('#g-timer'),
    };
    els.boxes.innerHTML = '<div class="bslot"></div>'.repeat(4);
    const vp = els.vp;
    vp.addEventListener('pointerdown', onDown);
    vp.addEventListener('pointermove', onMove);
    vp.addEventListener('pointerup', onUp);
    vp.addEventListener('pointercancel', onUp);
    vp.addEventListener('wheel', onWheel, { passive: false });
    els.boost.addEventListener('click', (e) => { const b = e.target.closest('[data-boost]'); if (b) useBoost(b.dataset.boost); });
    els.boxes.addEventListener('click', (e) => { if (e.target.closest('.box.locked')) unlockBox(); });
    els.tray.addEventListener('click', (e) => { if (e.target.closest('.slot.lock')) unlockSlot(); });
    els.tut.addEventListener('click', (e) => {
      if (e.target.closest('.tut-skip')) { audio.sfx('click'); finishIntro(); return; }
      if (els.tut.classList.contains('block')) tutNext();
    });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    // khung game đổi cỡ (xoay máy, banner hiện/ẩn, thanh hệ thống): đo lại khung ảnh nền + lớp đồ vật
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(els.vp);
  }

  /* ---------- vùng nhìn thấy (không bị khay phía trên / nút + banner phía dưới che) ---------- */
  // Quy đổi mép dưới của khay/hộp mục tiêu và mép trên cụm nút sang toạ độ Y của thế giới (0..1500)
  // ở góc nhìn ban đầu của màn (zoom 1, căn giữa) — đúng cách measureView()/applyView() đặt #world.
  function uiBand(num) {
    const vr = els.vp.getBoundingClientRect();
    if (!vr.width || !vr.height) return {};
    const scene = SN.sceneAssets[core.sceneKindOf(num)] || {};
    const worldW = scene.width || 2000;
    const pxW = Math.max(vr.width * 1.65, vr.height * worldW / core.WORLD_H);
    const pxH = pxW * core.WORLD_H / worldW;
    const top0 = vr.top + (vr.height - pxH) / 2;
    const toWorld = (py) => (py - top0) / pxH * core.WORLD_H;
    const bottomOf = (sel) => { const e = $(sel); return e ? e.getBoundingClientRect().bottom : 0; };
    const hudBottom = Math.max(bottomOf('#hud'), bottomOf('#tray'), bottomOf('#boxes'));
    const btn = els.boost.getBoundingClientRect();
    const footTop = btn.height ? btn.top - vr.width * 0.03 : vr.bottom; // chừa chỗ huy hiệu số trên nút
    return { safeTop: Math.round(toWorld(hudBottom + 6)), safeBottom: Math.round(toWorld(footTop - 6)) };
  }

  /* ---------- bắt đầu màn ---------- */
  G.start = function (num) {
    if (!els) init();
    els.scr.classList.toggle('bigtray', !!store.d.bigTray);
    timers.forEach(clearTimeout); timers.clear();
    n = num; lv = core.genLevel(n, uiBand(n)); E = new core.Engine(lv);
    over = false; paused = false; busy = 0; flights = 0; combo = 0; maxCombo = 0; lastHit = 0;
    inFlight.clear(); started = false; running = false; tAcc = 0; clearInterval(timerId);
    showTime(0); tutStep = 0; tutHide();
    resetCameraAnim();
    metrics.vpW = 0; metrics.vpH = 0; metrics.worldW = 0; metrics.worldH = 0;
    lastTransform = '';
    view.s = 1; view.x = 0; view.y = 0;
    ptrs.clear(); pinch = null;
    const room = art.playRoom(lv.sceneKind, lv.scenePal);
    els.scr.style.setProperty('--wall', room.wall);
    els.room.innerHTML = room.file
      ? `<img class="room-img" src="${room.file}" alt="" decoding="async" draggable="false">`
      : room.svg;
    els.items.innerHTML = '';
    const sunRooms = new Set(['beach', 'seaside', 'picnic', 'garden', 'market', 'greenhouse', 'florist', 'icecream', 'patisserie', 'laundry']);
    const shadeRooms = new Set(['forest', 'campsite']);
    const coolRooms = new Set(['bathroom', 'aquarium', 'supermarket', 'sportsroom', 'studio', 'petroom', 'bedroom']);
    els.items.className = sunRooms.has(lv.sceneKind) ? 'env-sun' : shadeRooms.has(lv.sceneKind) ? 'env-shade' : coolRooms.has(lv.sceneKind) ? 'env-cool' : 'env-warm';
    els.items.style.setProperty('--view-scale', '1');
    lastBlurScale = 1;
    $('#fly').innerHTML = ''; els.praise.innerHTML = '';
    [...E.items.values()].sort((a, b) => a.z - b.z).forEach((it, i) => els.items.appendChild(mkItem(it, 250 + i * 18)));
    refreshBlocked();
    drawZones();
    checkRoomImage();
    for (let s = 0; s < 4; s++) setSlot(s, E.boxes[s], true);
    renderTray(); renderBoost(); G.relabel(); G.applySettings();
    measureView(); applyView(true);
    SN.app.updateCoins();
    SN.ads.newLevel();
    if (n === 1 && !store.d.tut.intro) {
      tutStep = 1;
      tutShow(SN.t('tut1'), fx.center(els.boxes), { block: true, r: 0.36 });
    }
  };
  G.level = () => n;
  G.info = () => lv;
  G.relabel = function () {
    if (!lv) return;
    els.name.textContent = SN.t('r_' + lv.sceneKind);
    boxUI.forEach((ui) => { if (ui) boxText(ui); });
    els.items.querySelectorAll('.item').forEach((el) => { el.title = SN.t('c_' + el.dataset.cat); });
    if (tutStep) $('.tut-bub p', els.tut).textContent = SN.t('tut' + tutStep);
  };
  G.applySettings = function () {
    if (!els) return;
    els.scr.classList.toggle('assist', !!store.d.assist);
    const strength = core.clamp(Number(store.d.coveredStrength) || 0, 0, 100) / 100;
    els.scr.style.setProperty('--covered-blur', `${strength * 1.6}px`);
    els.scr.style.setProperty('--covered-opacity', 1 - strength * .2);
    els.scr.classList.toggle('bigtray', !!store.d.bigTray);
    els.timer.style.visibility = store.d.timer ? 'visible' : 'hidden';
  };

  /* ---------- khung ảnh nền & debug vùng đặt đồ ---------- */
  // Khung hiển thị thực tế của ảnh nền trong #viewport (px). Ảnh phủ đúng #world (object-fit: fill, cùng tỉ lệ
  // với hệ toạ độ thế giới) nên lớp đồ vật (#items, cũng phủ #world) luôn trùng khít ảnh ở mọi tỉ lệ màn hình.
  G.sceneFrame = function () {
    const img = els && els.room.querySelector('img');
    const r = els.world.getBoundingClientRect(), v = els.vp.getBoundingClientRect();
    const nat = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : lv.worldWidth / lv.worldHeight;
    const box = r.width / r.height;
    // nếu tỉ lệ ảnh lệch khung (ảnh mới chưa đúng 4:3 / panorama), tính khung "cover" như CSS sẽ vẽ
    const w = nat > box ? r.height * nat : r.width, h = nat > box ? r.height : r.width / nat;
    return { offsetX: r.left - v.left + (r.width - w) / 2, offsetY: r.top - v.top + (r.height - h) / 2, renderedWidth: w, renderedHeight: h, scale: view.s };
  };
  function checkRoomImage() {
    const img = els.room.querySelector('img');
    if (!img) return;
    const check = () => {
      const want = lv.worldWidth / lv.worldHeight, got = img.naturalWidth / img.naturalHeight;
      if (got && Math.abs(got / want - 1) > 0.005) console.warn(`[scene] ${lv.sceneKind}: ảnh ${img.naturalWidth}×${img.naturalHeight} lệch tỉ lệ thế giới ${lv.worldWidth}×${lv.worldHeight} — đồ vật sẽ lệch khỏi ảnh`);
    };
    if (img.complete) check(); else img.addEventListener('load', check, { once: true });
  }
  // ?debugZones=1: vẽ các vùng đặt đồ, dải bị giao diện che và điểm chạm của từng món lên ảnh nền.
  const DEBUG_ZONES = /[?&]debugZones=1\b/.test(location.search);
  function drawZones() {
    els.world.querySelector('.zones-debug')?.remove();
    if (!DEBUG_ZONES || !lv.surfaces) return;
    const W = lv.worldWidth, H = lv.worldHeight, all = SN.sceneAssets[lv.sceneKind]?.surfaces || [];
    const used = new Set(lv.surfaces.map((s) => s.name));
    const colors = ['#ff2d55', '#00c7be', '#ffcc00', '#5856d6', '#34c759', '#ff9500', '#007aff', '#af52de'];
    const shape = (s, i) => {
      const col = used.has(s.name) ? colors[i % colors.length] : '#888';
      const dash = used.has(s.name) ? '' : ' stroke-dasharray="12 8"';
      const body = s.ellipse
        ? `<ellipse cx="${s.ellipse.cx}" cy="${s.ellipse.cy}" rx="${s.ellipse.rx}" ry="${s.ellipse.ry}" transform="rotate(${s.ellipse.deg} ${s.ellipse.cx} ${s.ellipse.cy})"`
        : `<polygon points="${s.points.map((p) => p.join(',')).join(' ')}"`;
      const [lx, ly] = s.points[0];
      return `${body} fill="${col}33" stroke="${col}" stroke-width="3"${dash}/><text x="${lx}" y="${ly - 6}" fill="${col}" font-size="22" font-weight="700" stroke="#000" stroke-width="3" paint-order="stroke">${s.name}</text>`;
    };
    const dots = [...E.items.values()].map((it) => `<circle cx="${it.support.x}" cy="${it.support.y}" r="6" fill="#ff0" stroke="#000" stroke-width="2"/>`).join('');
    const band = `<rect x="0" y="0" width="${W}" height="${lv.safe.top}" fill="#f003"/><rect x="0" y="${lv.safe.bottom}" width="${W}" height="${H - lv.safe.bottom}" fill="#f003"/>` +
      `<line x1="0" x2="${W}" y1="${lv.safe.top}" y2="${lv.safe.top}" stroke="#f00" stroke-width="3" stroke-dasharray="20 10"/><line x1="0" x2="${W}" y1="${lv.safe.bottom}" y2="${lv.safe.bottom}" stroke="#f00" stroke-width="3" stroke-dasharray="20 10"/>`;
    els.world.insertAdjacentHTML('beforeend', `<svg class="zones-debug" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${band}${all.map(shape).join('')}${dots}</svg>`);
  }

  /* ---------- đồ vật ---------- */
  const catBadge = (cat) => `<i class="cat-badge" aria-hidden="true">${art.item(core.CATS[cat].icon, 0)}</i>`;
  function mkItem(it, delay) {
    const d = document.createElement('div');
    const surfCls = it.surfType ? ' ' + it.surfType : (it.hung ? ' hung' : (it.inShelf ? ' on-shelf' : ''));
    d.className = 'item' + surfCls + (it.isFlat ? ' is-flat' : '') + (delay !== undefined ? ' in' : '');
    d.dataset.id = it.id;
    d.dataset.cat = it.cat;
    d.title = SN.t('c_' + it.cat);
    // Neo tại điểm chạm bề mặt: (sx, sy) là chân món trong khung vuông → (left, top) = điểm chạm thật.
    const ax = it.x + ((it.sx ?? 50) / 100 - 0.5) * it.size, ay = it.y + ((it.sy ?? 86) / 100 - 0.5) * it.size;
    d.style.cssText = `left:${ax / lv.worldWidth * 100}%;top:${ay / lv.worldHeight * 100}%;width:${it.size / lv.worldWidth * 100}%;--r:${it.rot}deg;--slope:${it.slope ?? 0}deg;--flat:${it.flat ?? 1};--sx:${it.sx ?? 50}%;--sy:${it.sy ?? 86}%;--by:${it.by ?? it.sy ?? 88}%;--sw:${it.sw ?? 64}%;--sh:${it.sh ?? 12}%;z-index:${it.z};--d:${delay || 0}ms`;
    d.style.setProperty('--c', core.CATS[it.cat].color);
    d.innerHTML = `<span class="item-art"><span class="item-rot">${art.item(it.type, it.col)}</span></span>` + catBadge(it.cat);
    return d;
  }
  const itemEl = (id) => els.items.querySelector(`.item[data-id="${id}"]`);
  const svgOf = (it) => art.item(it.type, it.col);
  function itemRect(el, it) { const c = fx.center(el); return { x: c.x, y: c.y, w: el.offsetWidth * view.s, rot: it.rot }; }
  function refreshBlocked() {
    els.items.querySelectorAll('.item').forEach((el) => el.classList.toggle('blk', E.blk.has(+el.dataset.id)));
  }
  // đưa một món từ khay trở lại phòng
  function returnToScene(it, from, delay) {
    const el = mkItem(it);
    el.classList.add('returning');
    el.style.opacity = '0';
    els.items.appendChild(el);
    const to = itemRect(el, it);
    flights++;
    fx.fly(svgOf(it), { x: from.x, y: from.y, w: Math.min(from.w, from.h) * 0.82 }, to, { delay: delay || 0, dur: 480, arc: 0.1 }).then(() => {
      flights--; el.style.opacity = ''; el.classList.remove('returning'); el.classList.add('pop');
      audio.sfx('land'); refreshBlocked(); settle();
    });
  }

  /* ---------- hộp ---------- */
  function setSlot(slot, box, enter) {
    const host = els.boxes.children[slot];
    host.innerHTML = '';
    boxUI[slot] = null;
    if (box) {
      const d = document.createElement('div');
      d.className = 'box' + (enter ? ' enter' : '');
      d.style.setProperty('--c', core.CATS[box.cat].color);
      d.style.setProperty('--d', slot * 90 + 'ms');
      d.innerHTML = `<div class="b-in" aria-hidden="true"></div><div class="b-peek" aria-hidden="true"></div><div class="b-body"><i class="b-glint" aria-hidden="true"></i><div class="b-ribbon" aria-hidden="true"><i class="b-rosette"></i></div><div class="b-row">${catBadge(box.cat)}<b class="b-name"></b></div><span class="b-cnt" aria-live="polite"></span></div><div class="b-lid" aria-hidden="true"></div><div class="b-ok" aria-hidden="true">${icon('check')}</div>`;
      host.appendChild(d);
      boxUI[slot] = { el: d, box, shown: 0, slot };
      boxText(boxUI[slot]);
    } else if (slot === 3 && E.slots < 4) {
      host.innerHTML = `<button class="box locked"><i class="b-paw-clasp" aria-hidden="true"></i><span class="b-lock-price">${icon('coin')}${COST.box}</span></button>`;
    }
  }
  function boxText(ui) {
    const name = SN.t('c_' + ui.box.cat), nm = $('.b-name', ui.el);
    nm.textContent = name;
    nm.className = 'b-name' + (name.length > 11 ? ' l3' : name.length > 7 ? ' l2' : '');
    $('.b-cnt', ui.el).textContent = ui.shown + ' / ' + ui.box.cap;
    ui.el.style.setProperty('--progress', `${ui.shown / ui.box.cap * 100}%`);
  }
  function boxTarget(ui) { const c = fx.center($('.b-in', ui.el)); return { x: c.x, y: c.y, w: fx.W * 0.085 }; }
  function landInBox(ui, it) {
    ui.shown++;
    boxText(ui);
    const peek = $('.b-peek', ui.el);
    const m = document.createElement('i');
    m.innerHTML = svgOf(it); m.style.rotate = ((it.id * 37) % 40) - 20 + 'deg';
    peek.appendChild(m);
    while (peek.children.length > 4) peek.firstChild.remove();
    ui.el.classList.remove('bump'); void ui.el.offsetWidth; ui.el.classList.add('bump');
    const c = boxTarget(ui);
    if (!quietEffects()) fx.burst(c.x, c.y, { n: 7, speed: 0.6, life: 0.5, gravity: 10, colors: ['#fff', core.CATS[ui.box.cat].color, '#ffe08a'] });
    audio.sfx('land');
    if (ui.shown >= ui.box.cap && ui.box.state === 'closing' && !ui.closing) closeBox(ui);
  }
  function closeBox(ui) {
    ui.closing = true; busy++;
    const quiet = quietEffects();
    ui.el.classList.add('sealing');
    after(quiet ? 80 : 480, () => {
      ui.el.classList.add('done');
      audio.sfx('box'); audio.vibrate(30);
      const c = fx.center(ui.el);
      if (!quiet) fx.burst(c.x, c.y, { type: 'star', n: 12, speed: 0.8, life: 0.7, gravity: 22, colors: ['#ffd56b', '#fff6c4', '#ffb86b'] });
      if (!quiet) praise(SN.t('packed'), c.x, c.y + fx.W * 0.2, 'sm');
      after(quiet ? 120 : 340, () => {
        ui.el.classList.add('leave'); audio.sfx('whoosh');
        after(quiet ? 100 : 360, () => {
          const before = E.tray.map((it) => it.id);
          const rects = before.map((id, i) => fx.center(els.tray.children[i]));
          const r = E.replace(ui.slot);
          setSlot(ui.slot, r.box, true);
          if (r.box) audio.sfx('newbox');
          renderTray();
          absorbInto(boxUI[ui.slot], r.absorbed, before, rects);
          if (r.tossed !== null) {
            returnToScene(E.items.get(r.tossed), rects[before.indexOf(r.tossed)], 260);
            if (!store.d.tut.toss) { store.d.tut.toss = 1; store.save(); after(500, () => tutShow(SN.t('tut5'), fx.center(els.tray), { auto: 3600, r: 0.3 })); }
          }
          refreshBlocked();
          busy--; settle();
        });
      });
    });
  }
  function absorbInto(ui, ids, before, rects) {
    ids.forEach((id, k) => {
      const it = E.items.get(id), from = rects[before.indexOf(id)];
      flights++;
      fx.fly(svgOf(it), { x: from.x, y: from.y, w: Math.min(from.w, from.h) * 0.82 }, boxTarget(ui), { delay: 240 + k * 110, arc: 0.06 }).then(() => { flights--; landInBox(ui, it); settle(); });
    });
  }
  // paid = đã trả (bằng xu hoặc quảng cáo) qua hộp thoại "Nhận miễn phí"
  function unlockBox(paid) {
    if (over || E.slots >= 4) return;
    if (paid !== true) {
      if (SN.ads.canReward('box')) return SN.app.adOffer({ place: 'box', cost: COST.box, icon: icon('crate'), done: () => unlockBox(true) });
      if (!store.spend(COST.box)) return SN.app.noCoins();
      SN.app.updateCoins(); audio.sfx('coin');
    }
    const before = E.tray.map((it) => it.id), rects = before.map((id, i) => fx.center(els.tray.children[i]));
    const r = E.unlockBox();
    setSlot(3, r.box, true);
    renderTray();
    if (boxUI[3]) absorbInto(boxUI[3], r.absorbed, before, rects);
  }

  /* ---------- khay chờ ---------- */
  function renderTray() {
    const previous = new Set([...els.tray.querySelectorAll('[data-item-id]')].map(el => el.dataset.itemId));
    let h = '';
    for (let i = 0; i < 7; i++) {
      if (i < E.traySlots) {
        const it = E.tray[i];
        const content = it && !inFlight.has(it.id)
          ? `<span class="tray-item" style="--c:${core.CATS[it.cat].color}">${svgOf(it)}${catBadge(it.cat)}</span>` : '';
        const entering = content && !previous.has(String(it.id));
        const decoration = content ? ` data-item-id="${it.id}" style="--c:${core.CATS[it.cat].color}"` : '';
        h += `<div class="slot${content ? ' filled' : ''}${entering ? ' arrive' : ''}"${decoration}>${content}</div>`;
      } else h += `<button class="slot lock"><i class="slot-paw" aria-hidden="true"></i><b>${icon('coin')}${COST.slot}</b></button>`;
    }
    els.tray.innerHTML = h;
    els.tray.classList.toggle('warn', E.tray.length >= E.traySlots - 1 && E.tray.length > 0);
  }
  function unlockSlot(paid) {
    if (over || E.traySlots >= 7) return;
    if (paid !== true) {
      if (SN.ads.canReward('slot')) return SN.app.adOffer({ place: 'slot', cost: COST.slot, icon: icon('slotOpen'), done: () => unlockSlot(true) });
      if (!store.spend(COST.slot)) return SN.app.noCoins();
      SN.app.updateCoins(); audio.sfx('coin');
    }
    E.unlockTray(); renderTray();
  }

  /* ---------- chạm vào đồ ---------- */
  function tapItem(el, px, py) {
    if (over || paused || el.classList.contains('returning')) return;
    const id = +el.dataset.id, it = E.items.get(id);
    const res = E.tap(id);
    if (!res) return;
    if (res.type === 'blocked') {
      combo = 0;
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      res.by.slice(0, 3).forEach((b) => { const o = itemEl(b); if (o) { o.classList.remove('nudge'); void o.offsetWidth; o.classList.add('nudge'); } });
      audio.sfx('blocked'); audio.vibrate(20);
      if (!tutStep && !store.d.tut.blocked) { store.d.tut.blocked = 1; store.save(); tutShow(SN.t('tut3'), fx.center(el), { auto: 3400, r: 0.16 }); }
      else SN.app.toast(SN.t('coveredItem'));
      return;
    }
    if (res.type === 'full') {
      els.tray.classList.remove('shake'); void els.tray.offsetWidth; els.tray.classList.add('shake');
      audio.sfx('blocked'); SN.app.toast(SN.t('trayWait'));
      return;
    }
    startTimer();
    if (tutStep === 2) finishIntro();
    const from = itemRect(el, it);
    el.remove();
    refreshBlocked();
    if (res.type === 'box') {
      const now = performance.now();
      combo = now - lastHit < 2600 ? combo + 1 : 1; lastHit = now; maxCombo = Math.max(maxCombo, combo);
      audio.sfx('pick', combo); audio.vibrate(10);
      const pr = { 3: 'p1', 5: 'p2', 8: 'p3', 12: 'p4' }[combo];
      if (pr) praise(SN.t(pr), px, py - fx.W * 0.08);
      const ui = boxUI[res.slot];
      flights++;
      fx.fly(svgOf(it), from, boxTarget(ui)).then(() => { flights--; landInBox(ui, it); settle(); });
    } else {
      combo = 0;
      audio.sfx('tray'); audio.vibrate(25);
      inFlight.add(id);
      const c = fx.center(els.tray.children[res.index]);
      flights++;
      fx.fly(svgOf(it), from, { x: c.x, y: c.y, w: Math.min(c.w, c.h) * 0.82 }, { arc: 0.1 }).then(() => {
        flights--; inFlight.delete(id); renderTray();
        if (!store.d.tut.tray) { store.d.tut.tray = 1; store.save(); tutShow(SN.t('tut4'), fx.center(els.tray), { auto: 3600, r: 0.3 }); }
        settle();
      });
    }
  }
  function settle() {
    if (over || busy || flights) return;
    if (E.isWin() && !E.closing()) return win();
    if (E.isFail()) fail();
  }

  /* ---------- thắng / thua ---------- */
  function win() {
    over = true; pauseTimer();
    const time = Math.max(1, Math.round(tAcc / 1000));
    const stars = time <= lv.t3 ? 3 : time <= lv.t2 ? 2 : 1;
    const reward = 15 + stars * 10 + Math.min(maxCombo, 15);
    const d = store.d, prev = d.levels[n];
    const newBest = !prev || time < prev.best;
    d.levels[n] = { stars: Math.max(stars, prev ? prev.stars : 0), best: newBest ? time : prev.best };
    d.unlocked = Math.max(d.unlocked, Math.min(n + 1, core.TOTAL_LEVELS));
    if (!prev) d.newPhotos = (d.newPhotos || 0) + 1;
    d.first = false; d.tut.intro = 1;
    if (n % SN.ads.CFG.reward.giftEvery === 0) d.gift = 1; // hộp quà chờ ở trang chủ
    store.earn(reward);
    after(450, () => { audio.sfx('win'); fx.confetti(); SN.app.winModal({ n, time, stars, reward, best: d.levels[n].best, newBest: newBest && !!prev, lv }); });
  }
  function fail() {
    over = true; pauseTimer();
    audio.sfx('fail'); audio.vibrate([40, 60, 40]);
    els.tray.classList.remove('shake'); void els.tray.offsetWidth; els.tray.classList.add('shake');
    after(500, () => SN.app.failModal({ n }));
  }
  G.revive = function () {
    const rects = E.tray.map((it, i) => fx.center(els.tray.children[i]));
    const items = E.tray.slice();
    E.revive();
    renderTray();
    items.forEach((it, i) => returnToScene(it, rects[i], i * 90));
    over = false; resumeTimer();
  };

  /* ---------- trợ giúp ---------- */
  function renderBoost() {
    els.boost.querySelectorAll('[data-boost]').forEach((b) => {
      const k = b.dataset.boost, c = store.d.boost[k];
      $('em', b).innerHTML = c > 0 ? c : icon('coin') + COST[k];
      $('em', b).classList.toggle('price', !(c > 0));
    });
  }
  function pay(kind) {
    if (store.d.boost[kind] > 0) { store.d.boost[kind]--; store.save(); renderBoost(); return true; }
    // hết lượt: mời xem quảng cáo (hoặc trả xu) để nhận 1 lượt rồi dùng luôn
    if (SN.ads.canReward(kind)) {
      SN.app.adOffer({ place: kind, cost: COST[kind], icon: icon({ hint: 'search', undo: 'undo', magnet: 'magnet' }[kind]),
        done: () => { store.d.boost[kind]++; store.save(); renderBoost(); useBoost(kind); } });
      return false;
    }
    if (store.spend(COST[kind])) { SN.app.updateCoins(); audio.sfx('coin'); return true; }
    SN.app.noCoins();
    return false;
  }
  function useBoost(kind) {
    if (over || paused || !E) return;
    if (kind === 'hint') {
      const id = E.hint();
      if (id === null) return SN.app.toast(SN.t('noUse'));
      if (!pay(kind)) return;
      const el = itemEl(id);
      revealItem(E.items.get(id));
      el.classList.remove('hintfx'); void el.offsetWidth; el.classList.add('hintfx');
      const c = fx.center(el);
      fx.burst(c.x, c.y, { n: 12, speed: 0.8, life: 0.8, gravity: 0, colors: ['#fff', '#ffe08a'] });
      audio.sfx('hint');
    } else if (kind === 'undo') {
      if (!E.tray.length || inFlight.size) return SN.app.toast(SN.t('trayEmpty'));
      if (!pay(kind)) return;
      const from = fx.center(els.tray.children[E.tray.length - 1]);
      const id = E.undo();
      renderTray();
      returnToScene(E.items.get(id), from, 0);
      fx.burst(from.x, from.y, { dir: -Math.PI / 2, spread: 1.6, n: 8, speed: 0.6, life: 0.55, gravity: 28, colors: ['#ffdf91', '#fff6db', '#ce904c'] });
      audio.sfx('whoosh');
    } else if (kind === 'magnet') {
      const can = E.boxes.some((b) => b && b.state === 'open' && b.count < b.cap);
      if (!can) return SN.app.toast(SN.t('noUse'));
      if (!pay(kind)) return;
      const r = E.magnet();
      if (!r) return;
      if (tutStep === 2) finishIntro();
      startTimer();
      const ui = boxUI[r.slot];
      const target = boxTarget(ui);
      fx.burst(target.x, target.y, { type: 'star', n: 11, speed: 0.85, life: 0.7, gravity: 6, colors: ['#f5ab9e', '#fff1ce', '#d86870'] });
      audio.sfx('hint');
      r.ids.forEach((id, k) => {
        const el = itemEl(id), it = E.items.get(id), from = itemRect(el, it);
        el.remove(); flights++;
        fx.fly(svgOf(it), from, target, { delay: k * 130 }).then(() => { flights--; landInBox(ui, it); settle(); });
      });
      refreshBlocked();
    }
  }

  /* ---------- đồng hồ ---------- */
  function showTime(ms) { els.time.textContent = SN.app.fmtTime(Math.floor(ms / 1000)); }
  function tick() { if (running) showTime(tAcc + performance.now() - tStart); }
  function startTimer() {
    if (started || over) return;
    started = true; running = true; tStart = performance.now();
    timerId = setInterval(tick, 250);
  }
  function pauseTimer() { if (running) { tAcc += performance.now() - tStart; running = false; } }
  function resumeTimer() { if (started && !running && !over) { running = true; tStart = performance.now(); } }
  G.pause = function () { paused = true; pauseTimer(); };
  G.resume = function () { paused = false; resumeTimer(); };
  G.stop = function () { over = true; pauseTimer(); clearInterval(timerId); timers.forEach(clearTimeout); timers.clear(); tutStep = 0; tutHide(); resetCameraAnim(); };
  G.active = () => !!E && !over;
  G.paused = () => paused;

  /* ---------- lời khen ---------- */
  function praise(text, x, y, cls) {
    const d = document.createElement('div');
    d.className = 'praise ' + (cls || '');
    d.textContent = text;
    d.style.left = Math.max(fx.W * 0.2, Math.min(fx.W * 0.8, x)) + 'px';
    d.style.top = y + 'px';
    els.praise.appendChild(d);
    setTimeout(() => d.remove(), 1100);
  }

  /* ---------- hướng dẫn ---------- */
  function tutShow(text, c, o) {
    clearTimeout(tutTimer);
    const t = els.tut;
    t.className = 'on' + (tutStep ? ' intro' : '') + (o.block ? ' block' : '');
    t.style.setProperty('--x', c.x + 'px');
    t.style.setProperty('--y', c.y + 'px');
    t.style.setProperty('--r', fx.W * (o.r || 0.2) + 'px');
    $('p', t).textContent = text;
    $('.tut-cat', t).innerHTML = art.cat();
    const bub = $('.tut-bub', t), below = c.y < fx.H * 0.5;
    bub.style.top = below ? c.y + fx.W * (o.r || 0.2) + fx.W * 0.06 + 'px' : '';
    bub.style.bottom = below ? '' : fx.H - c.y + fx.W * (o.r || 0.2) + fx.W * 0.06 + 'px';
    const ar = $('.tut-arrow', t);
    ar.style.display = o.arrow ? 'block' : 'none';
    if (o.arrow) { ar.style.left = c.x + 'px'; ar.style.top = c.y - fx.W * 0.13 + 'px'; }
    if (o.auto) tutTimer = setTimeout(tutHide, o.auto);
  }
  function tutHide() { clearTimeout(tutTimer); if (els) els.tut.className = ''; }
  function finishIntro() {
    tutStep = 0;
    store.d.first = false;
    store.d.tut.intro = 1;
    store.save();
    tutHide();
  }
  function tutNext() {
    if (tutStep !== 1) return;
    audio.sfx('click');
    const id = E.hint(), el = id !== null && itemEl(id);
    if (!el) return finishIntro();
    tutStep = 2;
    el.classList.remove('in');
    revealItem(E.items.get(id));
    tutShow(SN.t('tut2'), fx.center(el), { r: 0.15, arrow: true });
  }

  /* ---------- kéo, phóng to, chạm ---------- */
  const ptrs = new Map();
  let moved = false, downT = 0, pinch = null;
  const metrics = { vpW: 0, vpH: 0, vpLeft: 0, vpTop: 0, worldW: 0, worldH: 0 };
  let viewRaf = 0, resizeRaf = 0, zoomSettleTimer = 0;
  let wheelAnim = null;
  let lastTransform = '';
  let lastBlurScale = 1;

  function resetCameraAnim() {
    if (viewRaf) { cancelAnimationFrame(viewRaf); viewRaf = 0; }
    if (resizeRaf) { cancelAnimationFrame(resizeRaf); resizeRaf = 0; }
    clearTimeout(zoomSettleTimer); zoomSettleTimer = 0;
    wheelAnim = null;
    if (els) els.scr.classList.remove('is-zooming');
  }
  function measureView() {
    if (!els || !lv) return false;
    const r = els.vp.getBoundingClientRect();
    const W = r.width, H = r.height;
    if (!W || !H) return false;
    const width = Math.max(W * 1.65, H * lv.worldWidth / lv.worldHeight);
    const height = width * lv.worldHeight / lv.worldWidth;
    metrics.vpW = W; metrics.vpH = H;
    metrics.vpLeft = r.left; metrics.vpTop = r.top;
    if (Math.abs(metrics.worldW - width) > 0.25 || Math.abs(metrics.worldH - height) > 0.25) {
      metrics.worldW = width; metrics.worldH = height;
      els.world.style.width = `${width}px`;
      els.world.style.height = `${height}px`;
    }
    return true;
  }
  function minZoom() {
    if (!metrics.worldW || !metrics.worldH) return 1;
    return Math.min(1, Math.max(metrics.vpW / metrics.worldW, metrics.vpH / metrics.worldH));
  }
  function syncBlurScale() {
    if (!els) return;
    if (Math.abs(lastBlurScale - view.s) > 0.06) {
      lastBlurScale = view.s;
      els.items.style.setProperty('--view-scale', view.s.toFixed(3));
    }
  }
  function markZooming() {
    if (!els) return;
    els.scr.classList.add('is-zooming');
    clearTimeout(zoomSettleTimer);
    zoomSettleTimer = setTimeout(() => {
      zoomSettleTimer = 0;
      if (pinch || wheelAnim) return;
      syncBlurScale();
      els.scr.classList.remove('is-zooming');
    }, 180);
  }
  function applyView(centerInit) {
    if (!els || !lv) return;
    if (!metrics.vpW || !metrics.vpH || !metrics.worldW) {
      if (!measureView()) return;
    }
    const W = metrics.vpW, H = metrics.vpH;
    const width = metrics.worldW, height = metrics.worldH;
    view.s = core.clamp(view.s, minZoom(), 2.6);
    const scaledW = width * view.s;
    const scaledH = height * view.s;
    const span = lv.viewSpan || { xMin: 0, xMax: lv.worldWidth };
    const spanLeftPx = (span.xMin / lv.worldWidth) * scaledW;
    const spanRightPx = (span.xMax / lv.worldWidth) * scaledW;
    const spanPx = spanRightPx - spanLeftPx;
    if (centerInit === true) {
      view.x = W / 2 - (spanLeftPx + spanRightPx) / 2;
      view.y = (H - scaledH) / 2;
    }
    if (spanPx <= W + 2) {
      view.x = W / 2 - (spanLeftPx + spanRightPx) / 2;
    } else {
      view.x = core.clamp(view.x, W - spanRightPx, -spanLeftPx);
    }
    view.y = core.clamp(view.y, H - scaledH, 0);
    const tf = `translate3d(${view.x.toFixed(2)}px,${view.y.toFixed(2)}px,0) scale(${view.s.toFixed(4)})`;
    if (tf !== lastTransform) {
      lastTransform = tf;
      els.world.style.transform = tf;
    }
  }
  function scheduleView() {
    if (viewRaf) return;
    viewRaf = requestAnimationFrame(stepCamera);
  }
  function stepCamera(now) {
    viewRaf = 0;
    if (wheelAnim) {
      const dt = Math.min(0.05, Math.max(0.004, (now - wheelAnim.lastT) / 1000));
      wheelAnim.lastT = now;
      const diff = wheelAnim.targetS - view.s;
      if (Math.abs(diff) < 0.002 || quietEffects()) {
        zoomAtRaw(wheelAnim.cx, wheelAnim.cy, wheelAnim.targetS);
        wheelAnim = null;
        markZooming();
      } else {
        const nextS = view.s + diff * (1 - Math.exp(-dt * 20));
        zoomAtRaw(wheelAnim.cx, wheelAnim.cy, nextS);
        markZooming();
        viewRaf = requestAnimationFrame(stepCamera);
      }
    }
    applyView();
  }
  function onResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      if (!els || !lv) return;
      measureView();
      applyView();
      syncBlurScale();
    });
  }
  function revealItem(it) {
    if (!it) return;
    wheelAnim = null;
    if (!metrics.vpW || !metrics.worldH) measureView();
    const height = metrics.worldH;
    const itemY = it.y / lv.worldHeight * height;
    const header = $('#hud').offsetHeight;
    const footer = els.boost.offsetHeight + metrics.vpW * .05;
    const topScale = (header + 36) / Math.max(1, itemY);
    const bottomScale = (footer + 36) / Math.max(1, height - itemY);
    view.s = core.clamp(Math.max(view.s, topScale, bottomScale), minZoom(), 2.6);
    view.x = metrics.vpW / 2 - it.x / lv.worldWidth * metrics.worldW * view.s;
    view.y = (header + metrics.vpH - footer) / 2 - itemY * view.s;
    applyView();
    syncBlurScale();
  }
  function zoomAtRaw(cx, cy, ns) {
    const px = cx - metrics.vpLeft, py = cy - metrics.vpTop;
    const wx = (px - view.x) / view.s, wy = (py - view.y) / view.s;
    const clamped = core.clamp(ns, minZoom(), 2.6);
    if (clamped === view.s) return;
    view.s = clamped;
    view.x = px - wx * view.s;
    view.y = py - wy * view.s;
  }
  function onWheel(e) {
    e.preventDefault();
    if (!els || !lv) return;
    if (!metrics.vpW) measureView();
    const modeScale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
    const dy = core.clamp(e.deltaY * modeScale, -140, 140);
    if (!dy) return;
    const factor = Math.exp(-dy * 0.0018);
    const baseS = wheelAnim ? wheelAnim.targetS : view.s;
    const targetS = core.clamp(baseS * factor, minZoom(), 2.6);
    if (Math.abs(targetS - view.s) < 0.0005 && !wheelAnim) return;
    markZooming();
    if (quietEffects()) {
      wheelAnim = null;
      zoomAtRaw(e.clientX, e.clientY, targetS);
    } else if (wheelAnim) {
      wheelAnim.targetS = targetS;
      wheelAnim.cx = e.clientX;
      wheelAnim.cy = e.clientY;
    } else {
      wheelAnim = { targetS, cx: e.clientX, cy: e.clientY, lastT: performance.now() };
    }
    scheduleView();
  }
  function onDown(e) {
    wheelAnim = null;
    if (!metrics.vpW) measureView();
    else {
      const r = els.vp.getBoundingClientRect();
      metrics.vpLeft = r.left; metrics.vpTop = r.top;
    }
    try { els.vp.setPointerCapture(e.pointerId); } catch (err) { /* con trỏ đã mất */ }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (ptrs.size === 1) { moved = false; downT = performance.now(); }
    if (ptrs.size === 2) {
      moved = true;
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      markZooming();
    }
  }
  function onMove(e) {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 1) {
      if (Math.hypot(p.x - p.sx, p.y - p.sy) > 9) moved = true;
      if (moved) { view.x += dx; view.y += dy; scheduleView(); }
    } else if (ptrs.size === 2 && pinch) {
      const [a, b] = [...ptrs.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      view.x += mx - pinch.mx; view.y += my - pinch.my; pinch.mx = mx; pinch.my = my;
      zoomAtRaw(mx, my, (pinch.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d);
      markZooming();
      scheduleView();
    }
  }
  function onUp(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2 && pinch) {
      pinch = null;
      markZooming();
    }
    if (e.type === 'pointerup' && !moved && ptrs.size === 0 && performance.now() - downT < 600) hitTest(e.clientX, e.clientY);
  }
  // Chỉ nhận hình được vẽ ngay dưới điểm chạm. SVG tự ưu tiên món ở lớp trên.
  function hitTest(x, y) {
    const candidates = [...new Set(document.elementsFromPoint(x, y).map(node => node.closest('.item')).filter(Boolean))];
    const el = candidates.find(node => {
      const it = E.items.get(+node.dataset.id);
      if (!it) return false;
      const rect = node.getBoundingClientRect();
      const size = node.offsetWidth * view.s;
      const dx = x - rect.left - rect.width / 2, dyRaw = y - rect.top - rect.height / 2;
      const flat = it.flat || 1;
      const syOff = ((it.sy ?? 86) / 100 - 0.5) * size;
      const dy = flat !== 1 ? syOff + (dyRaw - syOff) / flat : dyRaw;
      const angle = it.rot * Math.PI / 180;
      const mask = SN.itemMasks[it.type], side = mask.length;
      const u = Math.floor(((dx * Math.cos(angle) + dy * Math.sin(angle)) / size + .5) * side);
      const v = Math.floor(((dy * Math.cos(angle) - dx * Math.sin(angle)) / size + .5) * side);
      return u >= 0 && u < side && v >= 0 && v < side && ((mask[v] >>> u) & 1);
    });
    if (!el) return;
    const r = els.scr.getBoundingClientRect(); // đổi sang toạ độ sân khấu
    tapItem(el, x - r.left, y - r.top);
  }

  G.renderBoost = renderBoost;
  // Kiểm thử: tự chơi bằng nước đi gợi ý (?lv=3&auto=150 = mỗi 150 ms chạm một lần).
  G.autoPlay = function (ms) {
    const id = setInterval(() => {
      if (over) return clearInterval(id);
      if (els.tut.classList.contains('block')) return tutNext();
      const h = E.hint(), el = h !== null && itemEl(h);
      if (el) { const c = fx.center(el); tapItem(el, c.x, c.y); }
    }, Math.max(60, ms || 200));
  };
})();
