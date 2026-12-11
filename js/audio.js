/*
 * audio.js — âm thanh tự tổng hợp bằng Web Audio (không cần tệp nhạc nào).
 * Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên unlock() được gọi ở lần chạm đó.
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  let ctx = null, sfxGain, musGain, musTimer = null, step = 0, nextT = 0;
  const vol = { music: 0.55, sound: 0.8 };

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      sfxGain = ctx.createGain(); musGain = ctx.createGain();
      sfxGain.connect(ctx.destination); musGain.connect(ctx.destination);
      applyVol();
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (!musTimer && vol.music > 0) startMusic();
  }
  function applyVol() {
    if (!ctx) return;
    sfxGain.gain.value = vol.sound * 0.5;
    musGain.gain.value = vol.music * 0.16;
  }
  function setVolume(music, sound) {
    vol.music = music / 100; vol.sound = sound / 100;
    applyVol();
    if (ctx && vol.music > 0 && !musTimer) startMusic();
    if (vol.music <= 0) stopMusic();
  }

  function tone(f, t, dur, type, g, to, out) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(g || 0.3, t + 0.012);
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(a); a.connect(out || sfxGain);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(t, dur, f0, f1, g) {
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), a = ctx.createGain();
    src.buffer = buf; flt.type = 'bandpass'; flt.Q.value = 1.2;
    flt.frequency.setValueAtTime(f0, t); flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(a); a.connect(sfxGain);
    src.start(t);
  }

  const SFX = {
    click: (t) => tone(620, t, 0.07, 'triangle', 0.25, 880),
    pick: (t, k) => { const f = 660 * Math.pow(1.06, Math.min(k || 0, 10)); tone(f, t, 0.09, 'triangle', 0.3); tone(f * 1.5, t + 0.06, 0.12, 'sine', 0.25); },
    land: (t) => tone(220, t, 0.08, 'sine', 0.3, 150),
    tray: (t) => { tone(330, t, 0.14, 'sine', 0.3, 210); tone(165, t, 0.14, 'triangle', 0.18, 120); },
    blocked: (t) => { tone(150, t, 0.07, 'square', 0.12); tone(130, t + 0.09, 0.08, 'square', 0.12); },
    box: (t) => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.07, 0.2, 'triangle', 0.28)),
    newbox: (t) => tone(300, t, 0.16, 'sine', 0.25, 520),
    star: (t) => { tone(1175, t, 0.25, 'sine', 0.3); tone(1760, t + 0.05, 0.3, 'sine', 0.18); },
    coin: (t) => { tone(1319, t, 0.08, 'square', 0.1); tone(1760, t + 0.07, 0.18, 'square', 0.1); },
    win: (t) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.11, 0.3, 'triangle', 0.3)),
    fail: (t) => [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.14, 0.3, 'sine', 0.3)),
    flip: (t) => noise(t, 0.32, 900, 3200, 0.25),
    whoosh: (t) => noise(t, 0.22, 400, 1600, 0.18),
    hint: (t) => { tone(880, t, 0.1, 'sine', 0.25); tone(1320, t + 0.1, 0.2, 'sine', 0.25); },
  };
  function sfx(name, k) {
    if (!ctx || vol.sound <= 0 || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + 0.005, k); } catch (e) { /* bỏ qua lỗi âm thanh */ }
  }

  // Nhạc nền: vòng 4 hợp âm, rải nốt nhẹ như hộp nhạc.
  const CH = [[262, 330, 392, 523], [220, 262, 330, 440], [175, 220, 262, 349], [196, 247, 294, 392]];
  const MEL = [0, 2, 1, 3, 2, 1, 3, 2];
  function schedule() {
    if (!ctx) return;
    while (nextT < ctx.currentTime + 0.3) {
      const ch = CH[Math.floor(step / 8) % 4], i = step % 8;
      tone(ch[MEL[i]] * 2, nextT, 0.5, 'sine', 0.22, 0, musGain);
      if (i === 0) tone(ch[0] / 2, nextT, 1.6, 'triangle', 0.3, 0, musGain);
      if (i === 4) tone(ch[2], nextT, 0.9, 'triangle', 0.12, 0, musGain);
      nextT += 0.3; step++;
    }
  }
  function startMusic() {
    if (!ctx || musTimer) return;
    nextT = ctx.currentTime + 0.1;
    musTimer = setInterval(schedule, 100);
  }
  function stopMusic() { if (musTimer) { clearInterval(musTimer); musTimer = null; } }

  function vibrate(ms) {
    if (SN.store && SN.store.d.vibrate && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* không hỗ trợ */ } }
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  SN.audio = { unlock, sfx, setVolume, vibrate };
})();
