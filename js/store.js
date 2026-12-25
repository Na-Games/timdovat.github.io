/*
 * store.js — lưu cài đặt và tiến trình vào localStorage của trình duyệt.
 * Tim: tối đa 5, cứ 20 phút hồi 1 (tính theo đồng hồ máy nên tắt game vẫn hồi).
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  const KEY = 'snugnook.save.v1';
  const MAX_HEARTS = 5, REGEN = 20 * 60 * 1000;
  const DEFAULT_THEME = 'honey', THEME_VER = 2;
  const DEFAULT_ASSIST = false, ASSIST_VER = 2;
  const fresh = () => ({
    lang: 'en', music: 55, sound: 80, vibrate: true, theme: DEFAULT_THEME, themeVer: THEME_VER, assist: DEFAULT_ASSIST, assistVer: ASSIST_VER, coveredStrength: 35, timer: true, calm: false, bigTray: false,
    first: true, coins: 120, hearts: MAX_HEARTS, heartTs: 0, unlocked: 1, levels: {},
    boost: { hint: 3, magnet: 2, undo: 3 }, tut: {}, newPhotos: 0,
  });
  const st = { d: fresh(), MAX_HEARTS, REGEN };

  st.load = function () {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const base = fresh();
        st.d = Object.assign(base, raw);
        st.d.boost = Object.assign(fresh().boost, raw.boost || {});
        st.d.levels = raw.levels || {};
        st.d.tut = raw.tut || {};
        let migrated = false;
        // Chuyển các bản lưu cũ (mặc định 'mint' trước đây) sang giao diện mặc định mới ('honey').
        if ((raw.themeVer || 0) < THEME_VER) {
          if (!st.d.theme || st.d.theme === 'mint') st.d.theme = DEFAULT_THEME;
          st.d.themeVer = THEME_VER;
          migrated = true;
        }
        // Chuyển các bản lưu cũ (mặc định bật làm mờ đồ bị che trước đây) sang mặc định tắt mới.
        if ((raw.assistVer || 0) < ASSIST_VER) {
          st.d.assist = DEFAULT_ASSIST;
          st.d.assistVer = ASSIST_VER;
          migrated = true;
        }
        if (migrated) st.save();
      }
    } catch (e) { st.d = fresh(); }
    st.tickHearts();
  };
  st.save = function () { try { localStorage.setItem(KEY, JSON.stringify(st.d)); } catch (e) { /* chế độ riêng tư: bỏ qua */ } };
  st.reset = function () {
    const keep = { lang: st.d.lang, music: st.d.music, sound: st.d.sound, vibrate: st.d.vibrate, theme: st.d.theme, themeVer: st.d.themeVer, assist: st.d.assist, assistVer: st.d.assistVer, coveredStrength: st.d.coveredStrength, timer: st.d.timer, calm: st.d.calm, bigTray: st.d.bigTray };
    st.d = Object.assign(fresh(), keep, { first: false });
    st.save();
  };

  st.tickHearts = function () {
    const d = st.d, now = Date.now();
    if (d.hearts >= MAX_HEARTS) { d.heartTs = 0; return; }
    if (!d.heartTs || d.heartTs > now) d.heartTs = now;
    while (d.hearts < MAX_HEARTS && now - d.heartTs >= REGEN) { d.hearts++; d.heartTs += REGEN; }
    if (d.hearts >= MAX_HEARTS) d.heartTs = 0;
  };
  st.nextHeartMs = function () { st.tickHearts(); return st.d.hearts >= MAX_HEARTS ? 0 : Math.max(0, REGEN - (Date.now() - st.d.heartTs)); };
  st.useHeart = function () {
    st.tickHearts();
    if (st.d.hearts <= 0) return false;
    if (st.d.hearts >= MAX_HEARTS) st.d.heartTs = Date.now();
    st.d.hearts--; st.save();
    return true;
  };
  st.spend = function (n) { if (st.d.coins < n) return false; st.d.coins -= n; st.save(); return true; };
  st.earn = function (n) { st.d.coins += n; st.save(); };
  st.stars = function () { let s = 0; for (const k in st.d.levels) s += st.d.levels[k].stars || 0; return s; };

  SN.store = st;
})();
