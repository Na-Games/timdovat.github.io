/* Rich, cozy ambient atmosphere rendered only while the home screen is visible. */
(function () {
  'use strict';
  const SN = window.SN;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = {
    mint: {
      motes: ['#fff6c4', '#d6f2a6', '#ffffff', '#ffe59c'],
      petals: ['#f4ffe4', '#d8f0b8', '#fff8d4'],
      ray: '255,248,205',
      glow: '255,244,186',
      accent: '#ff9b85',
    },
    honey: {
      motes: ['#fff3b0', '#ffd86b', '#fffbe0', '#ffb86b'],
      petals: ['#fff7d0', '#ffe38d', '#ffd074'],
      ray: '255,232,148',
      glow: '255,222,125',
      accent: '#f27894',
    },
    sakura: {
      motes: ['#ffe8f0', '#ffb3cb', '#fff9e6', '#ffd2e3'],
      petals: ['#ffd1e1', '#ffaec9', '#fff0f5', '#ffc0d6'],
      ray: '255,236,232',
      glow: '255,212,226',
      accent: '#ff98b9',
    },
    night: {
      motes: ['#ffe499', '#d8d0ff', '#fff4cc', '#ffca7a'],
      petals: ['#ffe499', '#d6ceff', '#fff0c2'],
      ray: '205,198,255',
      glow: '255,218,140',
      accent: '#ffc478',
    },
  };
  let home, canvas, ctx, stage, modals, frame = 0, last = 0, elapsed = 0;
  let width = 0, height = 0, ratio = 1, theme = '';
  let particles = [], sparkles = [], trail = [], taps = [], glows = [], shootingStar = null, nextStar = 4;
  let down = null, lastTap = -1000, lastTrail = -1000, wind = 0, targetWind = 0, ready = false;

  function makeGlow(color) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const c = sprite.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color);
    g.addColorStop(0.24, color + 'cc');
    g.addColorStop(0.55, color + '44');
    g.addColorStop(1, color + '00');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return sprite;
  }

  function populate() {
    const pal = palettes[theme] || palettes.honey;
    glows = pal.motes.map(makeGlow);
    const count = theme === 'sakura' ? 54 : theme === 'night' ? 48 : 50;
    particles = Array.from({ length: count }, (_, i) => {
      let kind;
      if (theme === 'night') {
        kind = i < 18 ? 'firefly' : i < 34 ? 'winStar' : 'dust';
      } else if (theme === 'sakura') {
        kind = i < 20 ? 'sakura' : i < 36 ? 'bokeh' : 'spark';
      } else if (theme === 'honey') {
        kind = i < 14 ? 'petal' : i < 34 ? 'bokeh' : 'spark';
      } else {
        kind = i < 12 ? 'dandelion' : i < 22 ? 'petal' : i < 38 ? 'bokeh' : 'spark';
      }
      const inWindow = kind === 'winStar';
      return {
        kind,
        x: inWindow ? 0.2 + Math.random() * 0.6 : Math.random(),
        y: inWindow ? 0.05 + Math.random() * 0.23 : Math.random(),
        vx: (kind === 'sakura' || kind === 'petal' || kind === 'dandelion')
          ? 0.014 + Math.random() * 0.022
          : (Math.random() - 0.5) * 0.008,
        vy: kind === 'sakura'
          ? 0.022 + Math.random() * 0.026
          : kind === 'petal'
            ? 0.012 + Math.random() * 0.018
            : kind === 'dandelion'
              ? -(0.006 + Math.random() * 0.01)
              : kind === 'firefly'
                ? (Math.random() - 0.5) * 0.012
                : -(0.005 + Math.random() * 0.012),
        phase: Math.random() * Math.PI * 2,
        freq: 0.5 + Math.random() * 1.1,
        spin: (Math.random() - 0.5) * 1.8,
        size: kind === 'bokeh'
          ? 0.55 + Math.random() * 0.95
          : kind === 'sakura'
            ? 0.85 + Math.random() * 0.75
            : kind === 'dandelion'
              ? 0.7 + Math.random() * 0.5
              : kind === 'firefly'
                ? 0.48 + Math.random() * 0.45
                : 0.34 + Math.random() * 0.45,
        color: i % pal.motes.length,
        petalColor: i % pal.petals.length,
        alpha: kind === 'bokeh' ? 0.3 + Math.random() * 0.38 : 0.55 + Math.random() * 0.45,
      };
    });
    // Accent twinkles around logo and Play CTA
    sparkles = Array.from({ length: 14 }, (_, i) => {
      const nearPlay = i >= 8;
      return {
        x: nearPlay ? 0.2 + Math.random() * 0.6 : 0.12 + Math.random() * 0.76,
        y: nearPlay ? 0.72 + Math.random() * 0.18 : 0.24 + Math.random() * 0.27,
        phase: Math.random() * Math.PI * 2,
        speed: 1.1 + Math.random() * 1.2,
        size: 0.5 + Math.random() * 0.65,
        color: i % pal.motes.length,
      };
    });
    shootingStar = null;
    nextStar = 2.5 + Math.random() * 3.5;
  }

  function resize() {
    const bounds = stage.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    ratio = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }

  function clear() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  function sync() {
    const next = document.documentElement.dataset.theme || 'honey';
    if (next !== theme) { theme = next; populate(); }
    const idle = document.hidden || !home.classList.contains('on') || SN.store.d.calm || reduced.matches || !!modals.querySelector('.modal.on');
    if (home.classList.contains('home-resting') !== idle) home.classList.toggle('home-resting', idle);
    canvas.dataset.state = idle ? 'idle' : 'running';
    if (idle) {
      cancelAnimationFrame(frame);
      frame = 0; last = 0; taps = []; trail = []; down = null;
      clear();
    } else if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  }

  function drawStar(radius, points) {
    const n = points || 4;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n - Math.PI / 2;
      const r = i % 2 ? radius * 0.24 : radius;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHeart(size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.9, -size * 0.2, -size * 0.55, -size * 0.95, 0, -size * 0.32);
    ctx.bezierCurveTo(size * 0.55, -size * 0.95, size * 0.9, -size * 0.2, 0, size * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  function drawSakuraPetal(size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.85);
    ctx.bezierCurveTo(size * 0.72, -size * 0.75, size * 0.85, size * 0.2, 0, size * 0.95);
    ctx.bezierCurveTo(-size * 0.85, size * 0.2, -size * 0.72, -size * 0.75, 0, -size * 0.85);
    ctx.closePath();
    ctx.fill();
    // Subtle petal notch & inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.14, -size * 0.1, size * 0.22, size * 0.42, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDandelion(size) {
    ctx.strokeStyle = 'rgba(255,255,245,0.75)';
    ctx.lineWidth = Math.max(0.7, size * 0.08);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * size * 1.15, Math.sin(a) * size * 1.15);
      ctx.stroke();
    }
    ctx.fillStyle = '#fffef2';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAtmosphereLight(pal, u) {
    if (theme === 'night') {
      // Soft moonlight wash from arched window
      const moon = ctx.createRadialGradient(width * 0.5, height * 0.17, 0, width * 0.5, height * 0.22, width * 0.55);
      const mp = 0.14 + 0.05 * Math.sin(elapsed * 0.7);
      moon.addColorStop(0, `rgba(${pal.ray},${mp})`);
      moon.addColorStop(1, `rgba(${pal.ray},0)`);
      ctx.fillStyle = moon;
      ctx.fillRect(0, 0, width, height * 0.6);

      // Warm cozy bedside lamp breathing halo
      const lx = width * 0.84, ly = height * 0.69;
      const lp = 0.24 + 0.08 * Math.sin(elapsed * 1.6);
      const lamp = ctx.createRadialGradient(lx, ly, 0, lx, ly, width * 0.42);
      lamp.addColorStop(0, `rgba(${pal.glow},${lp})`);
      lamp.addColorStop(0.45, `rgba(${pal.glow},${lp * 0.4})`);
      lamp.addColorStop(1, `rgba(${pal.glow},0)`);
      ctx.fillStyle = lamp;
      ctx.fillRect(width * 0.35, height * 0.42, width * 0.65, height * 0.55);

      // Subtle shooting star across the window sky
      nextStar -= 0.033;
      if (!shootingStar && nextStar <= 0) {
        shootingStar = {
          x: width * (0.28 + Math.random() * 0.28),
          y: height * (0.07 + Math.random() * 0.08),
          vx: width * 0.32,
          vy: height * 0.085,
          life: 0,
          max: 0.75,
        };
        nextStar = 5.5 + Math.random() * 6;
      }
      if (shootingStar) {
        const s = shootingStar;
        s.life += 0.033;
        const k = s.life / s.max;
        if (k >= 1) {
          shootingStar = null;
        } else {
          const cx = s.x + s.vx * s.life;
          const cy = s.y + s.vy * s.life;
          const a = Math.sin(k * Math.PI) * 0.85;
          const grad = ctx.createLinearGradient(cx, cy, cx - s.vx * 0.18, cy - s.vy * 0.18);
          grad.addColorStop(0, `rgba(255,248,215,${a})`);
          grad.addColorStop(1, 'rgba(255,248,215,0)');
          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1.4, u * 0.45);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx - s.vx * 0.18, cy - s.vy * 0.18);
          ctx.stroke();
          ctx.fillStyle = `rgba(255,252,235,${a})`;
          ctx.translate(cx, cy);
          drawStar(u * 0.9, 4);
          ctx.restore();
        }
      }
      return;
    }

    // Soft volumetric sunbeams streaming from the arched window
    const beams = [
      { x0: 0.28, w0: 0.16, spread: 0.34, phase: 0 },
      { x0: 0.46, w0: 0.2, spread: 0.42, phase: 1.9 },
      { x0: 0.64, w0: 0.14, spread: 0.3, phase: 3.7 },
    ];
    for (const b of beams) {
      const sway = Math.sin(elapsed * 0.42 + b.phase) * 0.025 + wind * 0.03;
      const alpha = (theme === 'honey' ? 0.15 : 0.11) + 0.055 * Math.sin(elapsed * 0.65 + b.phase);
      const topX = (b.x0 + sway * 0.4) * width;
      const topW = b.w0 * width;
      const botX = (b.x0 - 0.18 + sway) * width;
      const botW = b.spread * width;
      const grad = ctx.createLinearGradient(topX, height * 0.08, botX, height * 0.82);
      grad.addColorStop(0, `rgba(${pal.ray},${alpha * 1.15})`);
      grad.addColorStop(0.5, `rgba(${pal.ray},${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${pal.ray},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX, height * 0.07);
      ctx.lineTo(topX + topW, height * 0.07);
      ctx.lineTo(botX + botW, height * 0.86);
      ctx.lineTo(botX, height * 0.86);
      ctx.closePath();
      ctx.fill();
    }
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (last && now - last < 24) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    elapsed += dt;
    wind += (targetWind - wind) * Math.min(1, dt * 3);

    clear();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const pal = palettes[theme] || palettes.honey;
    const u = width / 100;

    drawAtmosphereLight(pal, u);

    // Main floating particles
    for (const p of particles) {
      if (p.kind === 'winStar') {
        const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * p.freq * 1.8 + p.phase), 2);
        const s = p.size * u * (0.7 + tw * 0.7);
        ctx.save();
        ctx.translate(p.x * width, p.y * height);
        ctx.globalAlpha = tw * 0.9;
        ctx.fillStyle = pal.motes[p.color];
        drawStar(s * 1.5, 4);
        ctx.restore();
        continue;
      }

      const driftX = Math.sin(elapsed * p.freq + p.phase) * (p.kind === 'firefly' ? 0.018 : 0.01) + wind * 0.018;
      const driftY = p.kind === 'firefly' ? Math.cos(elapsed * p.freq * 0.8 + p.phase) * 0.014 : 0;
      p.x += (p.vx + driftX) * dt;
      p.y += (p.vy + driftY) * dt;

      if (p.y < -0.04) { p.y = 1.03; p.x = Math.random(); }
      if (p.y > 1.04) { p.y = -0.03; p.x = Math.random() * 0.9; }
      if (p.x < -0.05) p.x = 1.04;
      if (p.x > 1.05) p.x = -0.04;

      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * (p.kind === 'firefly' ? 2.1 : 1.1) + p.phase));
      const size = p.size * u;
      // Keep center logo region gently softer so text stays super crisp
      const inCenter = p.x > 0.16 && p.x < 0.84 && p.y > 0.27 && p.y < 0.52;
      const centerFade = inCenter ? 0.48 : 1;

      ctx.save();
      ctx.translate(p.x * width, p.y * height);
      ctx.globalAlpha = p.alpha * pulse * centerFade;

      if (p.kind === 'firefly') {
        ctx.drawImage(glows[p.color], -size * 4.8, -size * 4.8, size * 9.6, size * 9.6);
        ctx.fillStyle = '#fffbe6';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.52, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'sakura') {
        ctx.rotate(elapsed * p.spin + p.phase);
        const flip = 0.35 + 0.65 * Math.abs(Math.cos(elapsed * 1.4 + p.phase));
        ctx.scale(1, flip);
        drawSakuraPetal(size * 1.25, pal.petals[p.petalColor]);
      } else if (p.kind === 'petal') {
        ctx.rotate(Math.sin(elapsed * 0.9 + p.phase) * 0.9 + p.phase);
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 1.2 + p.phase)));
        ctx.fillStyle = pal.petals[p.petalColor];
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 1.45, size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,250,230,0.5)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-size, 0);
        ctx.lineTo(size, 0);
        ctx.stroke();
      } else if (p.kind === 'dandelion') {
        ctx.rotate(elapsed * 0.4 + p.phase);
        ctx.drawImage(glows[p.color], -size * 2.2, -size * 2.2, size * 4.4, size * 4.4);
        drawDandelion(size);
      } else if (p.kind === 'spark') {
        ctx.rotate(elapsed * 0.35 + p.phase);
        ctx.fillStyle = pal.motes[p.color];
        drawStar(size * 1.9, 4);
      } else {
        // Soft sunlit bokeh orb
        ctx.drawImage(glows[p.color], -size * 3.1, -size * 3.1, size * 6.2, size * 6.2);
        ctx.fillStyle = pal.motes[p.color];
        ctx.globalAlpha *= 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Periodic enchanting twinkles framing logo & Play CTA
    for (const sp of sparkles) {
      const wave = Math.sin(elapsed * sp.speed + sp.phase);
      if (wave < 0.25) continue;
      const k = (wave - 0.25) / 0.75;
      const s = sp.size * u * k;
      ctx.save();
      ctx.translate(sp.x * width, sp.y * height - k * u * 1.2);
      ctx.globalAlpha = k * 0.82;
      ctx.drawImage(glows[sp.color], -s * 3, -s * 3, s * 6, s * 6);
      ctx.fillStyle = '#fffef2';
      ctx.rotate(k * 0.5);
      drawStar(s * 1.5, 4);
      ctx.restore();
    }

    // Subtle pointer stardust trail
    trail = trail.filter((t) => t.age < 0.75);
    for (const tr of trail) {
      tr.age += dt;
      const k = tr.age / 0.75;
      ctx.save();
      ctx.translate(tr.x * width + tr.vx * tr.age * u, tr.y * height - tr.age * 4.5 * u);
      ctx.globalAlpha = Math.max(0, 1 - k) * 0.75;
      ctx.fillStyle = pal.motes[tr.color];
      ctx.rotate(tr.age * 2.5);
      drawStar(Math.max(0, 1 - k) * u * 1.15, 4);
      ctx.restore();
    }

    // Interactive tap magic bursts
    taps = taps.filter((t) => t.age < 1.25);
    for (const tap of taps) {
      tap.age += dt;
      const k = tap.age / 1.25;
      const cx = tap.x * width, cy = tap.y * height;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - k) * 0.62;
      ctx.strokeStyle = pal.motes[0];
      ctx.lineWidth = Math.max(1.2, (1 - k) * 2.2);
      ctx.beginPath();
      ctx.arc(cx, cy, (1.2 + k * 10.5) * u, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = Math.max(0, 1 - k * 1.2) * 0.35;
      ctx.beginPath();
      ctx.arc(cx, cy, (0.6 + k * 6) * u, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 9; i++) {
        const a = i * ((Math.PI * 2) / 9) + tap.spin;
        const r = (1.2 + Math.pow(k, 0.78) * 11.5) * u;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r - k * 3.2 * u;
        ctx.save();
        ctx.translate(px, py);
        ctx.globalAlpha = Math.max(0, 1 - k) * 0.92;
        ctx.fillStyle = i % 3 === 0 ? pal.accent : pal.motes[i % pal.motes.length];
        ctx.rotate(a + k * 1.6);
        const s = Math.max(0, 1 - k) * u * 1.15;
        if (i % 4 === 0) drawHeart(s);
        else drawStar(s, 4);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function init() {
    if (ready) return;
    ready = true;
    home = document.getElementById('scr-home');
    canvas = home.querySelector('.home-ambient');
    stage = document.getElementById('stage');
    modals = document.getElementById('modals');
    ctx = canvas.getContext('2d');

    // Add companion butterflies for lively, dreamy upper-room motion
    const butterfly = home.querySelector('.home-butterfly');
    if (butterfly) {
      const companion = butterfly.cloneNode(true);
      companion.classList.add('companion');
      butterfly.parentElement.appendChild(companion);
      const third = butterfly.cloneNode(true);
      third.classList.add('third');
      butterfly.parentElement.appendChild(third);
    }

    resize();
    new ResizeObserver(resize).observe(stage);
    new MutationObserver(sync).observe(home, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    new MutationObserver(sync).observe(document.getElementById('app'), { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(modals, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);

    home.addEventListener('pointermove', (e) => {
      if (canvas.dataset.state !== 'running') return;
      const b = stage.getBoundingClientRect();
      const nx = (e.clientX - b.left) / b.width;
      const ny = (e.clientY - b.top) / b.height;
      targetWind = (nx - 0.5) * 1.4;
      home.style.setProperty('--hx', ((nx - 0.5) * 1.8).toFixed(3));
      home.style.setProperty('--hy', ((ny - 0.5) * 1.4).toFixed(3));
      const now = performance.now();
      if ((e.buttons > 0 || e.pointerType === 'touch') && now - lastTrail > 45 && !e.target.closest('button,a,input,select')) {
        lastTrail = now;
        trail.push({ x: nx, y: ny, vx: (Math.random() - 0.5) * 3, age: 0, color: trail.length % 4 });
        if (trail.length > 18) trail.shift();
      }
    }, { passive: true });

    home.addEventListener('pointerdown', (e) => {
      if (canvas.dataset.state !== 'running' || e.target.closest('button,a,input,select')) return;
      down = { x: e.clientX, y: e.clientY, id: e.pointerId, time: performance.now() };
    }, { passive: true });

    home.addEventListener('pointerup', (e) => {
      const start = down;
      down = null;
      if (!start || start.id !== e.pointerId || canvas.dataset.state !== 'running' || e.target.closest('button,a,input,select')) return;
      const now = performance.now();
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12 || now - start.time > 700 || now - lastTap < 150) return;
      const b = stage.getBoundingClientRect();
      lastTap = now;
      taps.push({ x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, age: 0, spin: Math.random() * 6.28 });
      if (taps.length > 5) taps.shift();
    }, { passive: true });

    home.addEventListener('pointercancel', () => { down = null; }, { passive: true });
    sync();
  }

  SN.homeAtmosphere = { init };
})();
