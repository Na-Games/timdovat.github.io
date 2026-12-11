/*
 * fx.js — hiệu ứng: hạt (pháo giấy, lấp lánh, sao) vẽ trên canvas phủ toàn màn, và đồ vật bay theo đường cong.
 * Toạ độ đều tính theo điểm ảnh CSS so với góc trên trái của #stage.
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  let cv, c, W = 0, H = 0, dpr = 1, raf = 0, last = 0;
  const P = [];
  const COLORS = ['#ff8f7a', '#ffd56b', '#7fd6c2', '#7fb4e8', '#c3a6ef', '#f4a3bd', '#ffffff'];
  const calm = () => SN.store && SN.store.d.calm;

  function init() {
    cv = document.getElementById('fx');
    c = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    const r = cv.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  function stageRect() { return cv.parentElement.getBoundingClientRect(); }
  // tâm của một phần tử, tính theo toạ độ sân khấu
  function center(el) {
    const r = el.getBoundingClientRect(), s = stageRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, w: r.width, h: r.height };
  }

  function burst(x, y, o) {
    o = o || {};
    const n = Math.round((o.n || 14) * (calm() ? 0.35 : 1));
    const u = W / 100;
    for (let i = 0; i < n; i++) {
      const a = o.dir !== undefined ? o.dir + (Math.random() - 0.5) * (o.spread || 1) : Math.random() * Math.PI * 2;
      const v = (o.speed || 1) * u * (22 + Math.random() * 40);
      P.push({
        t: o.type || 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0) * u,
        g: (o.gravity === undefined ? 60 : o.gravity) * u, life: 0, max: (o.life || 0.8) * (0.7 + Math.random() * 0.6),
        s: (o.size || 1) * u * (1.1 + Math.random() * 1.4), r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9,
        col: (o.colors || COLORS)[Math.floor(Math.random() * (o.colors || COLORS).length)],
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function confetti() {
    const n = calm() ? 3 : 9;
    for (let i = 0; i < n; i++) setTimeout(() => burst(W * (0.1 + Math.random() * 0.8), H * (0.12 + Math.random() * 0.2), { type: 'conf', n: 16, speed: 1.3, gravity: 55, life: 2.2, up: 30 }), i * 130);
  }
  function starPath(n, R, r) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath();
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      if (p.life >= p.max) { P.splice(i, 1); continue; }
      p.vy += p.g * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const k = 1 - p.life / p.max;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, k * 1.8); c.fillStyle = p.col;
      if (p.t === 'conf') { c.scale(1, Math.cos(p.life * 9 + p.r)); c.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 1.2, p.s * 0.7); }
      else if (p.t === 'star') { starPath(5, p.s * k + p.s * 0.3, (p.s * k + p.s * 0.3) * 0.48); c.fill(); }
      else { starPath(4, p.s * k, p.s * k * 0.28); c.fill(); }
      c.restore();
    }
    raf = P.length ? requestAnimationFrame(loop) : 0;
    if (!raf) c.clearRect(0, 0, W, H);
  }

  // Bay một hình (chuỗi SVG) từ điểm from tới điểm to: {x, y, w, rot?}. Trả về Promise khi tới nơi.
  function fly(svg, from, to, o) {
    o = o || {};
    const layer = document.getElementById('fly');
    const el = document.createElement('div');
    el.className = 'flyer';
    el.innerHTML = svg;
    el.style.cssText = `left:${from.x}px;top:${from.y}px;width:${from.w}px;height:${from.w}px`;
    layer.appendChild(el);
    const dx = to.x - from.x, dy = to.y - from.y, k = to.w / from.w;
    const arc = (o.arc === undefined ? 0.16 : o.arc) * Math.max(W * 0.5, Math.hypot(dx, dy));
    const r0 = from.rot || 0, r1 = to.rot || 0;
    const dur = calm() ? 200 : o.dur || 420;
    const T = (x, y, s, r) => `translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
    const anim = el.animate([
      { transform: T(0, 0, 1, r0), offset: 0 },
      { transform: T(0, -arc * 0.25, 1.18, r0 * 0.6), offset: 0.18 },
      { transform: T(dx * 0.55, dy * 0.55 - arc, (1 + k) / 2 + 0.1, (r0 + r1) / 2), offset: 0.6 },
      { transform: T(dx, dy, k, r1), offset: 1 },
    ], { duration: dur, delay: o.delay || 0, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' });
    return new Promise((res) => {
      let done = false;
      const end = () => { if (done) return; done = true; el.remove(); res(); };
      anim.onfinish = end; anim.oncancel = end;
      setTimeout(end, dur + (o.delay || 0) + 250); // phòng khi thẻ bị ẩn nên hoạt ảnh không báo xong
    });
  }

  SN.fx = { init, resize, burst, confetti, fly, center, get W() { return W; }, get H() { return H; } };
})();
