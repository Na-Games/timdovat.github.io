/*
 * art.js — toàn bộ hình vẽ của game, dựng bằng SVG nên phóng to vẫn sắc nét.
 *  item(type, col)  : đồ vật (khung 100 x 100)
 *  room(kind, pal)  : phòng (khung 1000 x 1500)
 *  icon(name)       : biểu tượng giao diện (khung 24 x 24)
 *  logo(), cat()    : tên game và linh vật
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  const O = '#865535';
  const S = `stroke="${O}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
  const T = `stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none"`;
  const C = { red: '#ef7f6d', orange: '#f6a95b', yellow: '#f7cf5e', green: '#84c98b', mint: '#7fd6c2', blue: '#7fb4e8', navy: '#56689a', purple: '#a892e0', pink: '#f4a3bd', cream: '#fff3d6', brown: '#b98558', gray: '#c9ccd4', white: '#fffaf0' };
  const tube = (d, col, w) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const POT = (a, b) => `<path ${S} fill="${a}" d="M29 58h42l-6 32H35z"/><rect ${S} x="24" y="50" width="52" height="11" rx="4" fill="${b}"/>`;

  // mỗi loại: p = các cặp màu, d = hàm vẽ
  const ITEMS = {
    book: { p: [[C.blue, C.navy], [C.red, '#b9503f'], [C.green, '#4f8f55']], d: (a, b) =>
      `<path ${S} fill="${C.white}" d="M24 18h54a4 4 0 0 1 4 4v62a4 4 0 0 1-4 4H24z"/><rect ${S} x="16" y="12" width="62" height="72" rx="5" fill="${a}"/><path ${S} fill="${b}" d="M16 17a5 5 0 0 1 5-5h8v72h-8a5 5 0 0 1-5-5z"/><rect ${S} x="38" y="26" width="30" height="16" rx="3" fill="${C.white}"/><path ${T} d="M44 34h18"/>` },
    openbook: { p: [[C.purple, C.pink], [C.orange, C.mint], [C.navy, C.yellow]], d: (a, b) =>
      `<rect ${S} x="6" y="28" width="88" height="52" rx="5" fill="${a}"/><path ${S} fill="${C.white}" d="M50 30c-10-8-26-8-38-3v46c12-5 28-5 38 3z"/><path ${S} fill="${C.white}" d="M50 30c10-8 26-8 38-3v46c-12-5-28-5-38 3z"/><path ${T} d="M19 38c7-2 15-2 23 1M19 48c7-2 15-2 23 1M19 58c7-2 15-2 23 1M58 39c7-3 15-3 23-1"/><rect ${S} x="58" y="50" width="22" height="14" rx="2" fill="${b}"/>` },
    magazine: { p: [[C.pink, C.yellow], [C.mint, C.orange], [C.yellow, C.blue]], d: (a, b) =>
      `<rect ${S} x="20" y="10" width="60" height="80" rx="4" fill="${a}"/><rect x="26" y="16" width="36" height="9" rx="3" fill="#fff" opacity=".9"/><circle ${S} cx="50" cy="54" r="17" fill="${b}"/><path ${T} d="M43 52q2-3 4 0M53 52q2-3 4 0M45 59q5 4 10 0M28 81h30M64 81h9"/>` },

    chips: { p: [[C.orange, C.yellow], [C.green, C.cream], [C.red, C.cream]], d: (a, b) =>
      `<path ${S} fill="${a}" d="M22 18l7-5 7 5 7-5 7 5 7-5 7 5 7-5 7 5-4 12 6 56H18l6-56z"/><ellipse ${S} cx="50" cy="56" rx="19" ry="14" fill="${b}"/><path ${T} d="M40 54h20M44 60h12"/>` },
    lollipop: { p: [[C.pink, '#fff'], [C.mint, '#fff'], [C.yellow, C.red]], d: (a, b) =>
      `${tube('M50 52v40', C.white, 3.4)}<circle ${S} cx="50" cy="34" r="25" fill="${a}"/><path d="M50 34c0-6 9-6 9 1 0 10-17 10-17-2 0-14 25-14 25 3" fill="none" stroke="${b}" stroke-width="4.5" stroke-linecap="round"/>` },
    cookie: { p: [['#e2b179', '#7a4a2b'], ['#d49a5c', '#fff3d6'], ['#eac08d', '#c1554a']], d: (a, b) =>
      `<path ${S} fill="${a}" d="M50 14a36 36 0 1 0 36 36c-7 2-12-2-12-8-7 1-12-4-10-11-7 0-12-7-14-17z"/><g fill="${b}"><circle cx="36" cy="40" r="5"/><circle cx="52" cy="60" r="5.5"/><circle cx="33" cy="62" r="4"/><circle cx="66" cy="70" r="4"/><circle cx="48" cy="28" r="3.5"/></g>` },

    sweater: { p: [[C.yellow, '#e0a93a'], [C.pink, '#d97f9d'], [C.mint, '#4fae98']], d: (a, b) =>
      `<path ${S} fill="${a}" d="M34 20c5 6 27 6 32 0l12 6 16 34-12 8-10-18v36H28V50L18 68 6 60l16-34z"/><path ${T} d="M34 20c5 11 27 11 32 0"/><path d="M30 80h40" stroke="${b}" stroke-width="5" stroke-linecap="round"/>` },
    shorts: { p: [[C.blue, C.navy], [C.green, '#4f8f55'], [C.orange, '#c9793a']], d: (a, b) =>
      `<path ${S} fill="${a}" d="M16 24h68l8 50-32 6-10-26-10 26-32-6z"/><path ${S} fill="${b}" d="M16 24h68l2 12H14z"/><path ${T} d="M50 36v18"/>` },
    sock: { p: [[C.cream, C.red], [C.blue, '#fff'], [C.pink, C.purple]], d: (a, b) =>
      `<path ${S} fill="${a}" d="M36 10h26v40l22 16c8 6 6 20-6 20H58c-14 0-22-10-22-22z"/><path ${S} fill="${b}" d="M36 10h26v14H36z"/><path ${T} d="M36 32h26M36 40h26"/>` },

    car: { p: [[C.red, C.yellow], [C.blue, C.yellow], [C.green, C.cream]], d: (a, b) =>
      `<path ${S} fill="${a}" d="M8 62c0-8 4-12 14-14l8-16c2-4 5-6 10-6h20c5 0 9 2 12 6l8 14c8 2 12 6 12 14v8H8z"/><path ${S} fill="#cfeaf5" d="M36 34h12v14H30zM54 34h8l8 14H54z"/><rect x="84" y="54" width="7" height="6" rx="2" fill="${b}"/><circle ${S} cx="28" cy="72" r="11" fill="#4b3d3a"/><circle cx="28" cy="72" r="4" fill="#e9e1d6"/><circle ${S} cx="72" cy="72" r="11" fill="#4b3d3a"/><circle cx="72" cy="72" r="4" fill="#e9e1d6"/>` },
    duck: { p: [[C.yellow, C.orange], ['#fff', C.orange], [C.pink, C.red]], d: (a, b) =>
      `<path ${S} fill="${b}" d="M80 30l14 5-13 6z"/><ellipse ${S} cx="46" cy="64" rx="34" ry="22" fill="${a}"/><circle ${S} cx="66" cy="36" r="18" fill="${a}"/><path fill="${a}" d="M52 44h22v14H50z"/><circle cx="71" cy="31" r="3" fill="${O}"/><path ${T} d="M26 62c6 10 20 10 26 0"/>` },
    ball: { p: [[C.red, C.blue], [C.yellow, C.green], [C.purple, C.pink]], d: (a, b) =>
      `<circle cx="50" cy="50" r="36" fill="${C.white}"/><path fill="${a}" d="M50 14c-14 8-22 22-22 36s8 28 22 36c-8-10-10-22-10-36s2-26 10-36z"/><path fill="${b}" d="M50 14c14 8 22 22 22 36s-8 28-22 36c8-10 10-22 10-36s-2-26-10-36z"/><circle ${S} cx="50" cy="50" r="36" fill="none"/><circle cx="50" cy="14" r="3.5" fill="${O}"/>` },

    phone: { p: [['#f2c9a0', '#e3ae7c'], ['#5d5870', '#3d3350'], [C.mint, '#4fae98']], d: (a, b) =>
      `<rect ${S} x="28" y="8" width="44" height="84" rx="9" fill="${a}"/><rect ${S} x="34" y="14" width="18" height="18" rx="5" fill="${b}"/><circle cx="40" cy="20" r="3" fill="${O}"/><circle cx="46" cy="26" r="2.4" fill="${O}"/>` },
    headphones: { p: [['#5d5870', C.red], [C.cream, C.mint], [C.pink, '#fff']], d: (a, b) =>
      `${tube('M22 58V46a28 28 0 0 1 56 0v12', a, 5)}<rect ${S} x="10" y="52" width="20" height="32" rx="9" fill="${b}"/><rect ${S} x="70" y="52" width="20" height="32" rx="9" fill="${b}"/>` },
    gamepad: { p: [['#f1eee8', C.yellow], [C.purple, C.cream], [C.blue, C.red]], d: (a, b) =>
      `<path ${S} fill="${a}" d="M26 30h48c12 0 18 12 20 28 2 14-8 20-16 12l-8-10H30l-8 10c-8 8-18 2-16-12 2-16 8-28 20-28z"/><path d="M30 40v14M23 47h14" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle ${S} cx="66" cy="42" r="4.5" fill="${b}"/><circle ${S} cx="77" cy="50" r="4.5" fill="${b}"/>` },

    pencil: { p: [[C.yellow, C.pink], [C.green, C.pink], [C.blue, C.red]], d: (a, b) =>
      `<path ${S} fill="${a}" d="M22 40h54v20H22z"/><path ${S} fill="#f3d9b1" d="M76 40l18 10-18 10z"/><path fill="${O}" d="M88 46.7l6 3.3-6 3.3z"/><path ${S} fill="${b}" d="M8 44a4 4 0 0 1 4-4h10v20H12a4 4 0 0 1-4-4z"/><path ${T} d="M22 50h54"/>` },
    ruler: { p: [[C.mint, 0], ['#ffe6a3', 0], [C.pink, 0]], d: (a) =>
      `<rect ${S} x="6" y="36" width="88" height="28" rx="4" fill="${a}"/><path ${T} d="M16 36v11M26 36v6M36 36v11M46 36v6M56 36v11M66 36v6M76 36v11M86 36v6"/>` },
    scissors: { p: [[C.red, 0], [C.blue, 0], [C.purple, 0]], d: (a) =>
      `<path ${S} fill="#dfe6ea" d="M46 52L62 8c6 6 6 14 2 22L54 56z"/><path ${S} fill="#eef2f4" d="M54 52L38 8c-6 6-6 14-2 22l10 26z"/>${tube('M46 55l-8 9M54 55l8 9', a, 4)}<circle ${S} cx="34" cy="76" r="13" fill="${a}"/><circle ${S} cx="34" cy="76" r="5" fill="${C.white}"/><circle ${S} cx="66" cy="76" r="13" fill="${a}"/><circle ${S} cx="66" cy="76" r="5" fill="${C.white}"/><circle cx="50" cy="50" r="3" fill="${O}"/>` },

    pot: { p: [['#d98b63', '#c47650'], [C.cream, C.blue], [C.yellow, C.orange]], d: (a, b) =>
      `<path ${S} fill="#6fb574" d="M50 56c-4-18-18-28-30-28 0 14 10 26 30 28z"/><path ${S} fill="#57a162" d="M50 56c4-18 18-28 30-28 0 14-10 26-30 28z"/><path ${S} fill="#8bcf90" d="M50 58c-8-14-8-34 0-48 8 14 8 34 0 48z"/>${POT(a, b)}` },
    cactus: { p: [[C.pink, C.red], [C.cream, C.mint], ['#d98b63', '#c47650']], d: (a, b) =>
      `${tube('M40 48h-6c-6 0-8-4-8-10v-4', '#6fb574', 7)}${tube('M60 42h6c6 0 8-4 8-10v-2', '#6fb574', 7)}<path ${S} fill="#7cc482" d="M40 58V24a10 10 0 0 1 20 0v34z"/><path ${T} d="M50 22v8M50 38v8"/><circle ${S} cx="50" cy="13" r="5" fill="${C.pink}"/>${POT(a, b)}` },
    flower: { p: [[C.red, C.blue], [C.yellow, C.purple], [C.pink, C.mint]], d: (a, b) => {
      const tulip = (x, y) => `<path ${S} fill="${a}" d="M${x - 8} ${y}c0-10 4-13 8-13s8 3 8 13c0 7-16 7-16 0z"/>`;
      return `<path d="M50 60V34M50 60L34 38M50 60l16-22" fill="none" stroke="#4f8f55" stroke-width="3.2" stroke-linecap="round"/>${tulip(32, 30)}${tulip(68, 30)}${tulip(50, 24)}<path ${S} fill="${b}" d="M36 56h28l-3 12c8 6 8 22-11 22s-19-16-11-22z"/>`; } },

    mug: { p: [[C.cream, C.red], [C.blue, '#fff'], [C.yellow, C.orange]], d: (a, b) =>
      `${tube('M70 44h8a10 10 0 0 1 0 22h-8', a, 5)}<path ${S} fill="${a}" d="M20 30h52v40a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14z"/><path d="M23 56h46" stroke="${b}" stroke-width="6"/><ellipse ${S} cx="46" cy="30" rx="26" ry="7" fill="#7a5238"/>` },
    teapot: { p: [[C.mint, '#fff'], [C.pink, C.cream], [C.cream, C.blue]], d: (a, b) =>
      `${tube('M78 48c14 0 14 26 0 24', a, 4.6)}<path ${S} fill="${a}" d="M24 60L6 44l6-5 18 9z"/><ellipse ${S} cx="50" cy="60" rx="30" ry="24" fill="${a}"/><path ${S} fill="${b}" d="M32 42c0-12 36-12 36 0z"/><circle ${S} cx="50" cy="28" r="5" fill="${b}"/>` },
    bottle: { p: [[C.blue, '#fff'], [C.green, '#fff'], [C.orange, '#fff']], d: (a, b) =>
      `<rect ${S} x="42" y="6" width="16" height="10" rx="3" fill="${b}"/><path ${S} fill="${a}" d="M44 16h12v10c8 4 10 10 10 18v40a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8V44c0-8 2-14 10-18z"/><rect ${S} x="34" y="50" width="32" height="20" fill="${C.white}"/><path ${T} d="M40 60h20"/>` },

    polaroid: { p: [['#bfe3f5', C.green], ['#ffd9a8', C.purple], ['#cfc4f0', C.navy]], d: (a, b) =>
      `<rect ${S} x="18" y="10" width="64" height="80" rx="4" fill="#fffdf6"/><rect x="25" y="17" width="50" height="48" fill="${a}"/><circle cx="62" cy="30" r="7" fill="#ffe07a"/><path fill="${b}" d="M25 65V52l14-12 12 10 10-6 14 12v9z"/><rect ${S} x="25" y="17" width="50" height="48" fill="none"/><path ${T} d="M36 78h28"/>` },
    frame: { p: [[C.brown, C.pink], ['#e9d7b5', C.blue], ['#7d8fc4', C.yellow]], d: (a, b) =>
      `<rect ${S} x="14" y="10" width="72" height="80" rx="5" fill="${a}"/><rect ${S} x="24" y="20" width="52" height="60" fill="#fdf3dc"/><path ${S} fill="${b}" d="M30 80c0-18 40-18 40 0z"/><circle ${S} cx="50" cy="44" r="11" fill="#f6d5b5"/>` },
    film: { p: [[C.yellow, C.pink], [C.mint, C.orange], [C.blue, C.cream]], d: (a, b) =>
      `<rect ${S} x="30" y="4" width="40" height="92" rx="4" fill="#3d3350"/><rect x="36" y="10" width="28" height="23" rx="2" fill="${a}"/><rect x="36" y="38" width="28" height="23" rx="2" fill="${b}"/><rect x="36" y="66" width="28" height="23" rx="2" fill="${a}"/>` },

    cap: { p: [[C.green, C.cream], [C.red, C.navy], [C.blue, C.yellow]], d: (a, b) =>
      `<path ${S} fill="${b}" d="M48 58h36c10 0 14 7 12 13-10-4-32-6-48-3z"/><path ${S} fill="${a}" d="M16 60a34 34 0 0 1 68 0z"/><path ${T} d="M50 28c-8 8-10 20-10 32M50 28c8 8 10 20 10 32"/><circle ${S} cx="50" cy="26" r="4" fill="${b}"/>` },
    sunhat: { p: [['#f6dca0', C.red], [C.cream, C.navy], ['#f2c28f', C.green]], d: (a, b) =>
      `<ellipse ${S} cx="50" cy="62" rx="46" ry="20" fill="${a}"/><path ${S} fill="${a}" d="M26 60c0-40 48-40 48 0 0 8-48 8-48 0z"/><path ${S} fill="${b}" d="M26 53c6 8 42 8 48 0v8c-6 8-42 8-48 0z"/>` },
    beanie: { p: [[C.red, C.cream], [C.navy, C.yellow], [C.purple, C.pink]], d: (a, b) =>
      `<circle ${S} cx="50" cy="18" r="10" fill="${C.white}"/><path ${S} fill="${a}" d="M20 66c0-52 60-52 60 0z"/><rect ${S} x="14" y="62" width="72" height="20" rx="8" fill="${b}"/><path ${T} d="M30 66v12M42 66v12M54 66v12M66 66v12"/>` },

    glasses: { p: [['#6b4f3f', 0], [C.red, 0], [C.navy, 0]], d: (a) => {
      const lens = (x) => `<rect x="${x}" y="38" width="34" height="26" rx="11" fill="#d8eef7" stroke="${O}" stroke-width="8"/><rect x="${x}" y="38" width="34" height="26" rx="11" fill="none" stroke="${a}" stroke-width="3.6"/>`;
      return `${tube('M44 49c3-4 9-4 12 0M10 46l-5-9M90 46l5-9', a, 3)}${lens(10)}${lens(56)}`; } },
    keys: { p: [['#f2c94c', '#c9ccd4'], ['#e6a25c', '#9fd3c7'], ['#c9ccd4', C.red]], d: (a, b) => {
      const key = (col, rot) => `<g transform="rotate(${rot} 50 30)"><path ${S} fill="${col}" d="M46 54h8v36h-8zM54 70h8v6h-8zM54 81h6v6h-6z"/><circle ${S} cx="50" cy="46" r="11" fill="${col}"/></g>`;
      return `${key(b, 24)}${key(a, -22)}<circle cx="50" cy="22" r="13" fill="none" stroke="${O}" stroke-width="8"/><circle cx="50" cy="22" r="13" fill="none" stroke="#dfe2e8" stroke-width="3.2"/>`; } },
    bag: { p: [['#3f7a72', C.cream], [C.navy, C.yellow], [C.red, C.cream]], d: (a, b) =>
      `${tube('M34 36V26a16 16 0 0 1 32 0v10', b, 4.6)}<path ${S} fill="${a}" d="M18 34h64l6 54H12z"/><rect ${S} x="38" y="52" width="24" height="18" rx="4" fill="${b}"/>` },

    apple: { p: [[C.red, 0], ['#a9d86e', 0], [C.yellow, 0]], d: (a) =>
      `<path ${S} fill="${a}" d="M50 30c-10-8-32-4-32 20 0 20 14 38 32 34 18 4 32-14 32-34 0-24-22-28-32-20z"/><path ${T} d="M50 30c0-8 2-12 6-16"/><path ${S} fill="#6fb574" d="M56 18c6-8 16-8 20-4-4 8-14 10-20 4z"/><path d="M28 48c2-6 6-9 10-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>` },
    banana: { p: [[C.yellow, 0], ['#f3e27a', 0], ['#f9d86b', 0]], d: (a) =>
      `<path ${S} fill="${a}" d="M10 38c8 30 44 44 78 22l4-10-6-2c-24 12-48 6-64-16z"/><path ${S} fill="#8a6a3b" d="M8 34l8-4 6 8-10 4z"/>` },
    berry: { p: [[C.red, 0], ['#f06a84', 0], ['#e8564f', 0]], d: (a) =>
      `<path ${S} fill="${a}" d="M50 90C28 78 16 58 20 40c2-10 14-14 30-12 16-2 28 2 30 12 4 18-8 38-30 50z"/><g fill="#ffe9a8"><ellipse cx="38" cy="48" rx="2" ry="3"/><ellipse cx="52" cy="44" rx="2" ry="3"/><ellipse cx="64" cy="52" rx="2" ry="3"/><ellipse cx="44" cy="62" rx="2" ry="3"/><ellipse cx="58" cy="66" rx="2" ry="3"/><ellipse cx="50" cy="78" rx="2" ry="3"/></g><path ${S} fill="#6fb574" d="M50 30L32 20h8l-4-10 14 8 14-8-4 10h8z"/>` },
  };
  Object.assign(ITEMS, SN.extraItemArt, Object.fromEntries(Object.entries(SN.collectibles).map(([name, entry]) => [name, entry.art])));

  let itemSeq = 0;
  function tint(color, mix, weight) {
    const channel = i => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - weight) + parseInt(mix.slice(i, i + 2), 16) * weight).toString(16).padStart(2, '0');
    return `#${channel(1)}${channel(3)}${channel(5)}`;
  }
  function material(id, color, depth = '#614053') {
    return `<linearGradient id="${id}" x1="0%" y1="0%" x2="74%" y2="100%">
      <stop stop-color="${tint(color, '#fff8df', .33)}"/>
      <stop offset=".38" stop-color="${color}"/>
      <stop offset=".72" stop-color="${color}"/>
      <stop offset="1" stop-color="${tint(color, depth, .24)}"/>
    </linearGradient>`;
  }
  function item(type, col) {
    const it = ITEMS[type];
    const p = it.p[(col || 0) % it.p.length];
    const id = `object-${++itemSeq}`;
    const raw = it.d(p[0], p[1]);
    const colors = [...new Set([...raw.matchAll(/fill="(#[a-f\d]{6})"/gi)].map(match => match[1]))];
    const fills = new Map(colors.map((color, i) => [color, `${id}-${i}`]));
    const shapes = raw.replace(/fill="(#[a-f\d]{6})"/gi, (attr, color) => (
      fills.has(color) ? `fill="url(#${fills.get(color)})"` : attr
    ));
    const defs = [...fills].map(([color, name]) => material(name, color)).join('');
    const category = SN.core?.TYPES[type]?.[0];
    const fabric = ['clothes', 'menswear', 'womenswear', 'pants', 'skirts', 'scarves', 'socks', 'backpacks', 'bags', 'sewing', 'linens', 'hats', 'shoes'].includes(category);
    const finish = fabric
      ? '<path d="M12 20Q50 14 88 22M12 78Q50 86 88 78" stroke="#fff9e7" stroke-width="1.4" stroke-dasharray="2 3" fill="none" opacity=".8"/>'
      : '<path d="M13 38Q30 7 78 13L61 22Q30 21 19 43Z" fill="#fff9df" opacity=".27"/>';
    return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${defs}<clipPath id="${id}-shape">${raw}</clipPath></defs>${shapes}<g clip-path="url(#${id}-shape)" style="pointer-events:none">${finish}</g></svg>`;
  }

  /* ---------- phòng ---------- */
  const PALS = [
    { wall: '#f7ead7', wall2: '#efd9bd', floor: '#dcb990', floor2: '#c9a276', wood: '#e3b071', wood2: '#c48a4f', acc: '#9fd8c0', acc2: '#ff9d8a', sky: '#bfe6f5' },
    { wall: '#e3eef6', wall2: '#cfe0ee', floor: '#d7c2a4', floor2: '#c2ab8a', wood: '#e9c79a', wood2: '#c79d6a', acc: '#f7b6c7', acc2: '#8fb8ec', sky: '#cdeaff' },
    { wall: '#e6f1df', wall2: '#d3e5c8', floor: '#d2b48c', floor2: '#bd9b70', wood: '#d9a970', wood2: '#b58350', acc: '#ffd98a', acc2: '#7cc5a6', sky: '#c8ecf2' },
    { wall: '#fbe6e2', wall2: '#f4d1cb', floor: '#e0c3a0', floor2: '#cbab84', wood: '#e8b98a', wood2: '#c48f60', acc: '#b9c7f2', acc2: '#f29cab', sky: '#d6ecff' },
    { wall: '#ece6f7', wall2: '#dbd1ee', floor: '#d6bd9c', floor2: '#c1a47f', wood: '#e2b47c', wood2: '#bd8a55', acc: '#ffc7a1', acc2: '#a99be6', sky: '#d2e6ff' },
    { wall: '#fff3cf', wall2: '#f7e2ac', floor: '#d9b48a', floor2: '#c49d70', wood: '#e6ad6c', wood2: '#c3874a', acc: '#a8dccf', acc2: '#f6a36b', sky: '#c4e9f7' },
  ];
  const L = '#8a6f5a'; // nét phòng nhạt hơn nét đồ để đồ vật nổi lên
  const R = `stroke="${L}" stroke-width="5" stroke-linejoin="round"`;

  function base(p, planks) {
    let s = `<rect width="1000" height="664" fill="${p.wall}"/><rect y="486" width="1000" height="178" fill="${p.wall2}"/><rect y="478" width="1000" height="10" fill="#fff" opacity=".55"/><rect y="664" width="1000" height="836" fill="${p.floor}"/>`;
    if (planks) {
      let d = '';
      for (let y = 780; y < 1500; y += 116) d += `M0 ${y}H1000`;
      for (let i = 0; i < 7; i++) d += `M${90 + ((i * 263) % 900)} ${664 + i * 116}v116`;
      s += `<path d="${d}" stroke="${p.floor2}" stroke-width="5" fill="none"/>`;
    }
    return s + `<rect y="640" width="1000" height="26" fill="${p.wood2}"/><rect y="640" width="1000" height="6" fill="#fff" opacity=".25"/>`;
  }
  function win(x, y, w, h, p) {
    return `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="14" fill="${p.wood2}" ${R}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.sky}"/>` +
      `<circle cx="${x + w * 0.74}" cy="${y + h * 0.26}" r="${w * 0.1}" fill="#fff6c4"/>` +
      `<path d="M${x} ${y + h}v${-h * 0.34}q${w * 0.22} ${-h * 0.2} ${w * 0.45} ${-h * 0.05}t${w * 0.55} ${-h * 0.08}v${h * 0.47}z" fill="#9ed39a"/>` +
      `<path d="M${x} ${y + h}v${-h * 0.16}q${w * 0.3} ${-h * 0.16} ${w * 0.6} 0t${w * 0.4} ${-h * 0.02}v${h * 0.18}z" fill="#7fc28a"/>` +
      `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${p.wood2}" stroke-width="12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${R}/>` +
      `<rect x="${x - 34}" y="${y + h + 12}" width="${w + 68}" height="26" rx="9" fill="${p.wood}" ${R}/>`;
  }
  const wallArt = (x, y, w, h, p) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fffaf0" ${R}/><circle cx="${x + w * 0.38}" cy="${y + h * 0.42}" r="${w * 0.2}" fill="${p.acc2}" opacity=".8"/><path d="M${x + 10} ${y + h - 10}l${w * 0.3} ${-h * 0.4} ${w * 0.25} ${h * 0.22} ${w * 0.15} ${-h * 0.14} ${w * 0.2} ${h * 0.32}z" fill="${p.acc}"/>`;
  const rug = (cx, cy, rx, ry, p) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${p.acc}" ${R}/><ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.82}" ry="${ry * 0.78}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="18 16" opacity=".7"/>`;

  const ROOMS = {
    study: (p) => base(p, true) + win(90, 150, 280, 250, p) + wallArt(620, 140, 150, 130, p) +
      `<rect x="560" y="340" width="380" height="24" rx="8" fill="${p.wood}" ${R}/><path d="M610 364v40M890 364v40" stroke="${L}" stroke-width="8"/>` +
      `<path d="M800 120l30 60 30-60z" fill="${p.acc2}" ${R}/><path d="M870 120l30 60 30-60z" fill="${p.acc}" ${R}/><path d="M780 120h170" stroke="${L}" stroke-width="5"/>` +
      rug(360, 1440, 330, 80, p) +
      `<rect x="40" y="1280" width="64" height="220" fill="${p.wood2}" ${R}/><rect x="640" y="1280" width="300" height="220" fill="${p.wood}" ${R}/><rect x="668" y="1310" width="244" height="80" rx="10" fill="${p.wall}" ${R}/><rect x="668" y="1404" width="244" height="80" rx="10" fill="${p.wall}" ${R}/><path d="M760 1350h60M760 1444h60" stroke="${L}" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M0 1200H1000V1284H0z" fill="${p.wood2}" ${R}/><path d="M70 700H930l70 500H0z" fill="${p.wood}" ${R}/><path d="M120 728H880" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".35"/>`,
    bedroom: (p) => base(p, true) + win(640, 140, 260, 250, p) + wallArt(110, 150, 130, 160, p) + wallArt(280, 190, 150, 120, p) +
      rug(500, 1450, 460, 70, p) +
      `<rect x="80" y="540" width="840" height="240" rx="46" fill="${p.wood}" ${R}/><path d="M150 600h700" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".3"/>` +
      `<path d="M80 740H920l62 530H18z" fill="#fffaf0" ${R}/><rect x="140" y="766" width="310" height="132" rx="48" fill="#fff" ${R}/><rect x="550" y="766" width="310" height="132" rx="48" fill="#fff" ${R}/>` +
      `<path d="M52 962H948l34 308H18z" fill="${p.acc}" ${R}/><path d="M52 962H948l6 56H46z" fill="${p.acc2}" ${R}/>` +
      `<rect x="10" y="1268" width="980" height="84" rx="18" fill="${p.wood2}" ${R}/>`,
    kitchen: (p) => {
      let tiles = '';
      for (let y = 80; y < 480; y += 80) tiles += `M0 ${y}H1000`;
      for (let x = 100; x < 1000; x += 100) tiles += `M${x} 0V478`;
      let ft = '';
      for (let x = 0; x <= 1000; x += 125) ft += `M${x} 1330V1500`;
      return base(p, false) + `<path d="${tiles}" stroke="${p.wall2}" stroke-width="5" fill="none"/>` + win(110, 130, 250, 240, p) +
        `<rect x="520" y="250" width="420" height="24" rx="8" fill="${p.wood}" ${R}/><path d="M570 274v36M890 274v36" stroke="${L}" stroke-width="8"/>` +
        `<path d="M560 110h340" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M640 110v50M740 110v70M840 110v50" stroke="${L}" stroke-width="6"/><circle cx="640" cy="186" r="28" fill="${p.acc2}" ${R}/><circle cx="740" cy="208" r="30" fill="${p.acc}" ${R}/><circle cx="840" cy="186" r="28" fill="${p.wood}" ${R}/>` +
        `<rect y="1330" width="1000" height="170" fill="${p.floor}"/><path d="${ft}M0 1415H1000" stroke="${p.floor2}" stroke-width="5"/>` +
        `<rect y="1186" width="1000" height="160" fill="${p.acc}" ${R}/><path d="M250 1196v140M500 1196v140M750 1196v140" stroke="${L}" stroke-width="5"/><g fill="${p.wood2}"><circle cx="210" cy="1262" r="11"/><circle cx="290" cy="1262" r="11"/><circle cx="710" cy="1262" r="11"/><circle cx="790" cy="1262" r="11"/></g>` +
        `<rect x="-10" y="684" width="1020" height="512" fill="#fbf5ea" ${R}/><rect y="690" width="1000" height="26" fill="#fff" opacity=".8"/><path d="M60 760l40 60M820 1080l50 70M140 1100l30 40M700 760l30 44" stroke="${p.wall2}" stroke-width="6" stroke-linecap="round"/>`;
    },
    playroom: (p) => base(p, true) + win(650, 150, 250, 240, p) +
      `<path d="M120 440a130 130 0 0 1 260 0" fill="none" stroke="${p.acc2}" stroke-width="30"/><path d="M152 440a98 98 0 0 1 196 0" fill="none" stroke="#ffe08a" stroke-width="30"/><path d="M184 440a66 66 0 0 1 132 0" fill="none" stroke="${p.acc}" stroke-width="30"/>` +
      `<g fill="#fff" opacity=".8"><circle cx="110" cy="444" r="34"/><circle cx="150" cy="452" r="26"/><circle cx="390" cy="444" r="34"/><circle cx="350" cy="452" r="26"/></g>` +
      `<path d="M470 150l12 26 28 4-20 20 5 28-25-13-25 13 5-28-20-20 28-4z" fill="#ffe08a" ${R}/><path d="M560 260l8 18 20 3-14 14 3 20-17-9-17 9 3-20-14-14 20-3z" fill="${p.acc2}" ${R}/>` +
      `<ellipse cx="500" cy="1010" rx="486" ry="350" fill="${p.acc}" ${R}/><ellipse cx="500" cy="1010" rx="410" ry="290" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="22 18" opacity=".75"/><ellipse cx="500" cy="1010" rx="300" ry="205" fill="${p.acc2}" opacity=".35"/>`,
    garden: (p) => {
      let fence = '', deck = '';
      for (let x = 10; x < 1000; x += 76) fence += `<path d="M${x} 664V450l28-30 28 30v214z" fill="#fffaf0" ${R}/>`;
      for (let y = 780; y < 1500; y += 100) deck += `M0 ${y}H1000`;
      let chk = '';
      for (let i = 1; i < 8; i++) chk += `M${90 + i * 102.5} 720L${30 + i * 117.5} 1280`;
      for (let i = 1; i < 5; i++) chk += `M${90 - i * 12} ${720 + i * 112}H${910 + i * 12}`;
      return `<rect width="1000" height="664" fill="${p.sky}"/><circle cx="820" cy="150" r="70" fill="#fff6c4"/><g fill="#fff" opacity=".9"><ellipse cx="230" cy="170" rx="110" ry="40"/><ellipse cx="300" cy="140" rx="70" ry="36"/><ellipse cx="620" cy="260" rx="90" ry="30"/></g>` +
        `<path d="M0 520q120-120 260-40t260-30 240 20 240-10v204H0z" fill="#8fd08f"/><path d="M0 560q160-80 320-20t340-20 340 10v134H0z" fill="#74bf7e"/>` + fence +
        `<rect y="560" width="1000" height="22" fill="#fffaf0" ${R}/><rect y="664" width="1000" height="836" fill="${p.wood}"/><path d="${deck}" stroke="${p.wood2}" stroke-width="6"/>` +
        `<path d="M90 720H910l60 560H30z" fill="#fffaf0" ${R}/><path d="${chk}" stroke="${p.acc2}" stroke-width="16" opacity=".45"/><path d="M90 720H910l60 560H30z" fill="none" ${R}/>`;
    },
  };
  function room(kind, pal) {
    if (SN.sceneAssets?.[kind]) return playRoom(kind, pal).svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
    return `<svg viewBox="0 0 1000 1500" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${(ROOMS[kind] || ROOMS.study)(PALS[pal % PALS.length])}</svg>`;
  }

  const SCENE_COLORS = [
    ['#efe7d3', '#d9c7a3', '#c9986b', '#76a888', '#b9634b', '#a5cdd2'],
    ['#e5eaf2', '#c3cddf', '#c39372', '#859fc0', '#c67f86', '#b5d7ec'],
    ['#edf0db', '#c9d2a6', '#ce9a69', '#78a48f', '#d6a352', '#afcfdc'],
    ['#f1e1da', '#dec0ba', '#d4a078', '#a2a6bf', '#d78675', '#b8d1dc'],
    ['#e9e3ed', '#d1c0d8', '#c59172', '#a18ebb', '#be795c', '#b0c3e1'],
    ['#f1e7cf', '#ddcaa0', '#d1a478', '#7eaba5', '#d19b5b', '#b4dae1'],
  ];
  const grain = (y, count, width) => Array.from({ length: count }, (_, i) => {
    const x = 25 + (i * 139) % 935;
    return `M${x} ${y + (i * 37) % 270}q${width / 3} -4 ${width} 0`;
  }).join('');
  const SCENE_DETAILS = {
    study: (p) => `<g stroke="#75503a" fill="none" opacity=".26"><path d="${grain(758, 19, 112)}" stroke-width="3"/><path d="M76 1182H924M95 742H905" stroke-width="4"/></g>
      <path d="M706 594V510l86-129" fill="none" stroke="${p.wood2}" stroke-width="12" stroke-linecap="round"/><path d="M745 414h119l-24-64h-71z" fill="${p.acc}" ${R}/><path d="M761 416h86" stroke="#f6dda1" stroke-width="8" stroke-linecap="round"/><ellipse cx="749" cy="600" rx="86" ry="12" fill="${p.wood2}" opacity=".65"/>`,
    bedroom: (p) => `<g fill="none" stroke="#fff8eb" stroke-width="4" opacity=".43"><path d="M130 1048H870M112 1114H888M95 1180H905M80 1246H920" stroke-dasharray="10 12"/><path d="M152 1019l-18 247M326 1019l-8 247M500 1019v247M674 1019l8 247M848 1019l18 247" opacity=".5"/></g>
      <path d="M592 134v260q-25 32-61 29l25-289zm334 0v260q25 32 61 29l-25-289z" fill="${p.acc2}" opacity=".77"/><path d="M539 130h440" stroke="${p.wood2}" stroke-width="10" stroke-linecap="round"/>`,
    kitchen: (p) => `<g fill="none" stroke="#a19385" opacity=".24"><path d="M-30 860c160-90 133 62 289 60s168-143 330-93 165 80 447 25M-30 866c160-90 133 62 289 60s168-143 330-93 165 80 447 25M-40 1130c161 14 218-33 339-20s213 57 364 21 165-2 360 26" stroke-width="3"/></g>
      <rect x="403" y="431" width="184" height="139" rx="24" fill="${p.wood}" ${R}/><path d="M440 478l18 21m105-23-20 25m-101 39 19-18m101 23-17-20" stroke="#fff3d8" stroke-width="7" stroke-linecap="round"/><path d="M495 480q-33 14-13 45t47-3q19-31-16-42" fill="${p.acc2}"/><path d="M499 486q-7-20 16-24" fill="none" stroke="${p.acc}" stroke-width="7"/>`,
    playroom: (p) => `<g fill="none" stroke="#fff9ee" opacity=".52"><ellipse cx="500" cy="1010" rx="447" ry="319" stroke-width="4"/><ellipse cx="500" cy="1010" rx="458" ry="330" stroke-width="10" stroke-dasharray="3 11"/></g>
      <path d="M64 493q435 174 872 0" fill="none" stroke="${p.wood2}" stroke-width="5"/>${[146, 254, 362, 470, 578, 686, 794].map((x, i) => { const y = 565 - Math.round((x - 500) ** 2 / 2300); return `<path d="M${x} ${y}h42l-21 45z" fill="${i % 2 ? p.acc2 : p.acc}" stroke="#fff4e3" stroke-width="3"/>`; }).join('')}`,
    garden: (p) => `<g stroke="#fff9ec" stroke-width="5" stroke-dasharray="12 10" opacity=".8" fill="none"><path d="M110 751H891l55 497H54z"/></g>
      <g fill="#fff5d6"><path d="M120 422q13-40 27 0 42-16 17 17 19 39-18 22-34 21-20-18-39-12-6-21zm618-45q17-34 30 4 35-16 19 15 25 29-15 24-24 30-26-8-38-5-8-24z"/></g>
      <g fill="${p.acc2}"><circle cx="141" cy="440" r="9"/><circle cx="759" cy="397" r="9"/></g><path d="M177 294q17-12 29 5 15-19 34-8m390-90q16-12 28 4 13-18 31-9" stroke="#557f79" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>`,
  };
  let roomSeq = 0;
  function playRoom(kind, pal) {
    const scene = SN.sceneAssets?.[kind];
    if (scene) {
      const width = scene.width || 2000;
      return { wall: scene.wall, accent: scene.accent, file: scene.file, svg: `<svg viewBox="0 0 ${width} 1500" xmlns="http://www.w3.org/2000/svg"><image href="${scene.file}" width="${width}" height="1500" preserveAspectRatio="none"/></svg>` };
    }
    const [wall, wall2, wood, acc, acc2, sky] = SCENE_COLORS[pal % SCENE_COLORS.length];
    const palette = { wall, wall2, wood, acc, acc2, sky, wood2: '#99684d', floor: '#bf9876', floor2: '#a78162' };
    const illustration = SN.panorama ? SN.panorama(kind, palette) : (ROOMS[kind] || ROOMS.study)(PALS[pal % PALS.length]);
    const colors = [...new Set([...illustration.matchAll(/fill="(#[a-f\d]{6})"/gi)].map(match => match[1]))];
    const id = `room-${++roomSeq}`;
    const fills = new Map(colors.map((color, i) => [color, `${id}-${i}`]));
    const shapes = illustration.replace(/fill="(#[a-f\d]{3,6})"/gi, (attr, color) => (
      fills.has(color) ? `fill="url(#${fills.get(color)})"` : attr
    ));
    const defs = [...fills].map(([color, name]) => material(name, color, '#815d4c')).join('');
    const outdoor = ['garden', 'campsite', 'market', 'greenhouse', 'beach'].includes(kind);
    return { wall: outdoor ? sky : wall, accent: acc, svg: `<svg viewBox="0 0 2000 1500" preserveAspectRatio="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${shapes}</svg>` };
  }

  /* ---------- biểu tượng ---------- */
  const st = (w) => `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const ICONS = {
    gear: `<g fill="currentColor"><circle cx="12" cy="12" r="7.4"/>${[0, 45, 90, 135].map((a) => `<rect x="9.8" y="1.4" width="4.4" height="21.2" rx="1.6" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="3.2" fill="var(--hole,#fff)"/>`,
    heart: `<path fill="#ff6b6b" stroke="#a83a3a" stroke-width="1.4" stroke-linejoin="round" d="M12 20.5s-8-5.3-8-11C4 6.4 6.4 4.4 9 4.4c1.5 0 2.5.7 3 1.6.5-.9 1.5-1.6 3-1.6 2.6 0 5 2 5 5.1 0 5.7-8 11-8 11z"/><path d="M7.4 8.2c.4-1 1.2-1.5 2.1-1.5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`,
    coin: `<circle cx="12" cy="12" r="9.6" fill="#ffcf4d" stroke="#b97a12" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#e9a92e" stroke-width="1.4"/><path fill="#fff6c4" d="M12 7.4l1.4 2.9 3.2.4-2.3 2.2.6 3.2L12 14.6l-2.9 1.5.6-3.2-2.3-2.2 3.2-.4z"/>`,
    star: `<path fill="#ffc94d" stroke="#c58a1a" stroke-width="1.4" stroke-linejoin="round" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z"/>`,
    star0: `<path fill="#d9d2c4" stroke="#b3aa99" stroke-width="1.4" stroke-linejoin="round" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9z"/>`,
    lock: `<path d="M7.5 10.5V7.6a4.5 4.5 0 0 1 9 0v2.9" ${st(2.6)}/><rect x="4.8" y="10" width="14.4" height="11" rx="2.8" fill="currentColor"/>`,
    back: `<path d="M15 4l-8 8 8 8" ${st(4.2)}/>`,
    close: `<path d="M6 6l12 12M18 6L6 18" ${st(3.8)}/>`,
    check: `<path d="M4.5 12.8l4.8 4.8L19.5 7" ${st(4)}/>`,
    help: `<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M9 9.4a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1-1.4 2" fill="none" stroke="var(--hole,#fff)" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.5" fill="var(--hole,#fff)"/>`,
    home: `<path fill="currentColor" d="M2.8 11.6L12 3.2l9.2 8.4-1.6 1.7-.6-.5V20a1 1 0 0 1-1 1h-3.8v-5.6H9.8V21H6a1 1 0 0 1-1-1v-7.2l-.6.5z"/>`,
    play: `<path fill="currentColor" d="M7 4.6v14.8a1 1 0 0 0 1.5.9l12-7.4a1 1 0 0 0 0-1.8l-12-7.4A1 1 0 0 0 7 4.600z"/>`,
    retry: `<path d="M19 12a7 7 0 1 1-2.2-5.1" ${st(3)}/><path fill="currentColor" d="M20.6 2.4v6.2h-6.2z"/>`,
    clock: `<circle cx="12" cy="12" r="8.6" ${st(2.6)}/><path d="M12 7.4V12l3 2" ${st(2.4)}/>`,
    search: `<circle cx="10.5" cy="10.5" r="6.2" fill="#cfeaf5" stroke="currentColor" stroke-width="2.8"/><path d="M15.4 15.4L21 21" ${st(3.6)}/>`,
    magnet: `<path fill="#ef6b6b" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M4 3.5h5.4V12a2.6 2.6 0 0 0 5.2 0V3.5H20V12a8 8 0 0 1-16 0z"/><path fill="#fffaf0" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M4 3.500h5.4v4H4zM14.6 3.500H20v4h-5.4z"/>`,
    undo: `<path d="M9 14L4 9l5-5" ${st(3)}/><path d="M4.500 9H14a5.6 5.6 0 0 1 0 11.2h-3.5" ${st(3)}/>`,
    music: `<path fill="currentColor" d="M9 4.6l10-2.2v12.300a3.200 3.200 0 1 1-2-3V6.600l-6 1.300v9.400a3.200 3.200 0 1 1-2-3z"/>`,
    sound: `<path fill="currentColor" d="M3 9.200h3.600L12 4.600v14.800l-5.400-4.600H3z"/><path d="M15.200 9a4.200 4.200 0 0 1 0 6M17.800 6.400a8 8 0 0 1 0 11.200" ${st(2.200)}/>`,
    vibrate: `<rect x="7.600" y="3.600" width="8.800" height="16.800" rx="2.200" fill="currentColor"/><path d="M4 8.400v7.200M1.600 10.200v3.600M20 8.400v7.200M22.400 10.200v3.600" ${st(2)}/>`,
    globe: `<circle cx="12" cy="12" r="9" ${st(2.200)}/><path d="M3 12h18M12 3c3.400 3 3.400 15 0 18M12 3c-3.400 3-3.400 15 0 18" ${st(1.800)}/>`,
    palette: `<path fill="currentColor" d="M12 2.800a9.200 9.200 0 1 0 0 18.400c1.600 0 2.200-1 2-2.200-.3-1.500.6-2.600 2.200-2.600h1.600a3.400 3.400 0 0 0 3.400-3.400C21.200 7 17.200 2.800 12 2.800z"/><g fill="var(--hole,#fff)"><circle cx="7.600" cy="11" r="1.500"/><circle cx="10.600" cy="7.200" r="1.500"/><circle cx="15.200" cy="7.600" r="1.500"/></g>`,
    eye: `<path d="M2.400 12c2.400-4.400 5.600-6.600 9.600-6.600s7.200 2.200 9.600 6.600c-2.400 4.400-5.600 6.600-9.600 6.600S4.800 16.400 2.400 12z" ${st(2.200)}/><circle cx="12" cy="12" r="3.200" fill="currentColor"/>`,
    spark: `<path fill="currentColor" d="M12 2l2.200 6.800L21 11l-6.800 2.200L12 20l-2.200-6.800L3 11l6.800-2.200z"/><circle cx="19" cy="4.600" r="1.600" fill="currentColor"/><circle cx="5" cy="19" r="1.400" fill="currentColor"/>`,
    chevron: `<path d="m6 9 6 6 6-6" ${st(2.800)}/>`,
    trash: `<path d="M4 6.400h16M9.400 6.400V4h5.200v2.400" ${st(2.200)}/><path fill="currentColor" d="M6 8.400h12l-1 11.200a1.600 1.600 0 0 1-1.600 1.400H8.600A1.600 1.600 0 0 1 7 19.600z"/>`,
    book: `<path fill="currentColor" d="M3 5.200c3-1.400 6-1.400 8.200.4v14c-2.200-1.600-5.200-1.800-8.200-.6zM21 5.200c-3-1.400-6-1.400-8.200.4v14c2.200-1.600 5.200-1.800 8.200-.6z"/>`,
    plus: `<path d="M12 5v14M5 12h14" ${st(4)}/>`,
    list: `<rect x="3" y="3.600" width="18" height="16.800" rx="3" fill="#fffaf0" stroke="#4b3527" stroke-width="1.600"/><path d="M3 8.400h18" stroke="#f6a95b" stroke-width="4.200"/><g fill="#f6a95b"><circle cx="7.400" cy="12.600" r="1.400"/><circle cx="7.400" cy="16.400" r="1.400"/></g><path d="M10.600 12.600h7M10.600 16.400h7" stroke="#f6a95b" stroke-width="2.200" stroke-linecap="round"/>`,
    noads: `<g stroke="#4b3527" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round"><rect x="3.600" y="6" width="16.800" height="12" rx="2.400" fill="#ffe08a"/><path fill="none" d="M7 15l2-6 2 6M7.700 13.200h2.600M13.500 9v6h1.200c3 0 3-6 0-6z"/><path d="M4.500 20.500l15-17" fill="none" stroke="#c4504a" stroke-width="2.600"/></g>`,
    gift: `<g stroke="#4b3527" stroke-width="1.500" stroke-linejoin="round"><path fill="#ffe08a" d="M12 6.600c-1.600-3.900-5.900-3.900-5.500-1.300.300 1.700 3.200 1.700 5.500 1.300zm0 0c1.600-3.900 5.900-3.900 5.500-1.300-.300 1.700-3.200 1.700-5.500 1.300z"/><rect x="4.200" y="10.500" width="15.600" height="10.300" rx="1.600" fill="#ff8f7a"/><rect x="3" y="6.600" width="18" height="4.600" rx="1.400" fill="#ffa695"/><path fill="#ffe08a" d="M10.300 6.600h3.400v14.200h-3.400z"/></g>`,
    photo: `<g stroke="#4b3527" stroke-width="1.500" stroke-linejoin="round"><rect x="8" y="5" width="13" height="14" rx="1.600" fill="#ffe08a" transform="rotate(12 14 12)"/><rect x="3" y="4" width="14" height="15" rx="1.600" fill="#fffaf0" transform="rotate(-8 10 12)"/><path fill="#84c98b" d="M5.200 15.800l3.400-4.200 2.600 2.600 1.800-1.600 2.400 2.600z" transform="rotate(-8 10 12)"/></g><circle cx="12.400" cy="8" r="1.500" fill="#f6a95b"/>`,
  };
  const PLAY_ICONS = {
    crate: `<path d="m3 7 9-4 9 4v10l-9 4-9-4z" fill="#cfad7d" stroke="#956538" stroke-width="1.6" stroke-linejoin="round"/><path d="m3 7 9 4 9-4m-9 4v10M7 5.3l10 4.4" stroke="#956538" fill="none" stroke-width="1.5"/><path d="M17.4 12.6v4.5m-2.2-2.2h4.4" stroke="#fff0bc" stroke-width="1.65" stroke-linecap="round"/>`,
    slotOpen: `<rect x="4" y="4" width="16" height="16" rx="4" fill="#708d7c" stroke="#497963" stroke-width="1.7"/><path d="M12 8v8m-4-4h8" stroke="#fff0bc" stroke-width="2" stroke-linecap="round"/>`,
    search: `<path d="m14 15 6 6" stroke="#235c54" stroke-width="4.2" stroke-linecap="round"/><circle cx="10" cy="10" r="6.2" fill="#c3ede5" stroke="#235c54" stroke-width="2.4"/><path d="M6.7 10a3.2 3.2 0 0 1 3.2-3.2M18 3v6m-3-3h6" stroke="#378a7a" stroke-width="1.7" stroke-linecap="round" fill="none"/>`,
    undo: `<path d="M10 4 3 10l7 6v-4h4a4 4 0 0 1 0 8h-3v-3h3a1 1 0 0 0 0-2h-1" fill="#ffdb8b" stroke="#84551d" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 10h4V7.3" fill="none" stroke="#fff4cd" stroke-width="1.3" stroke-linecap="round"/>`,
    magnet: `<path d="M4 5h5v8a3 3 0 0 0 6 0V5h5v8a8 8 0 0 1-16 0z" fill="#cc6766" stroke="#7d3939" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 5h5v4H4zm11 0h5v4h-5z" fill="#f6e8d3" stroke="#7d3939" stroke-width="1.5"/><path d="m12 2-2 3h2l-1 3 3-4h-2l1-2z" fill="#a46a29"/>`,
    gear: `<path d="m10 3-.8 2.3-2 .9L5 5.2l-2 3.4 1.7 1.8v2.2L3 14.4l2 3.4 2.2-.9 2 .9.8 2.2h4l.8-2.2 2-.9 2.2.9 2-3.4-1.7-1.8v-2.2L21 8.6l-2-3.4-2.2 1-2-.9L14 3z" fill="#ddb472" stroke="#504032" stroke-width="1.45" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="3.2" fill="#fff9e9" stroke="#504032" stroke-width="1.45"/>`,
    clock: `<circle cx="12" cy="12" r="9" ${st(1.8)}/><path d="M12 6.5V12l3.8 2.4M12 3v1.5M21 12h-1.5M12 21v-1.5M3 12h1.5" ${st(1.6)}/>`,
    coin: `<circle cx="12" cy="12" r="9.5" fill="#f2c36c" stroke="#855d2a" stroke-width="1.5"/><circle cx="12" cy="12" r="6.9" fill="none" stroke="#fff0bf" stroke-width="1.3"/><path d="m12 6.6 1.5 3.8 3.9 1.6-3.9 1.6-1.5 3.8-1.5-3.8L6.6 12l3.9-1.6z" fill="#fff5d3"/>`,
    plus: `<rect x="4" y="4" width="16" height="16" rx="5" ${st(1.7)}/><path d="M12 8.1v7.8m-3.9-3.9h7.8" ${st(2.2)}/>`,
    check: `<path d="m5 12 4.4 4.4 9.6-9.6" ${st(2.8)}/>`,
  };
  let iconSeq = 0;
  function icon(name, inGame = false) {
    const raw = (inGame && PLAY_ICONS[name]) || ICONS[name] || '';
    const id = `interface-${++iconSeq}`;
    const colors = [...new Set([...raw.matchAll(/fill="(#[a-f\d]{6})"/gi)].map(match => match[1]))];
    const fills = new Map(colors.map((color, index) => [color, `${id}-${index}`]));
    const defs = [...fills].map(([color, key]) => material(key, color)).join('');
    const shapes = raw.replace(/fill="(#[a-f\d]{6})"/gi, (attr, color) => fills.has(color) ? `fill="url(#${fills.get(color)})"` : attr);
    return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${shapes}</svg>`;
  }

  /* ---------- linh vật và tên game ---------- */
  const catHead = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-44 8c-8-44 0-66 6-72l22 22c10-4 22-4 32 0l22-22c6 6 14 28 6 72z" fill="#f7b267" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M-36-50l14 14M36-50L22-36" stroke="#f9d3a4" stroke-width="7" stroke-linecap="round"/><path d="M-9-40v12M0-43v14M9-40v12" stroke="#e08c3c" stroke-width="5" stroke-linecap="round"/><path d="M-26-12q7-9 14 0M12-12q7-9 14 0" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M-5-2h10l-5 6z" fill="#e8698a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><g fill="#ff9d8a" opacity=".6"><circle cx="-30" cy="0" r="7"/><circle cx="30" cy="0" r="7"/></g></g>`;
  const cat = () => `<svg viewBox="-60 -80 120 100" xmlns="http://www.w3.org/2000/svg">${catHead(0, 0, 1)}</svg>`;

  let logoSeq = 0;
  function logo() {
    const gid = 'lg' + ++logoSeq; // mỗi logo một id riêng: dùng chung id thì bản nằm trong màn đang ẩn làm mất màu chữ
    const font = `font-family="'Baloo 2','Nunito','Segoe UI',system-ui,sans-serif" font-weight="800" font-size="150" text-anchor="middle"`;
    const words = `<text x="205" y="150" ${font}>Snug</text><text x="290" y="285" ${font}>Nook</text>`;
    return `<svg viewBox="0 0 540 340" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--logo1,#ffb09f)"/><stop offset="1" style="stop-color:var(--logo2,#ff7a63)"/></linearGradient></defs>` +
      `<g stroke-linejoin="round" stroke-linecap="round"><g fill="#fff" stroke="#fff" stroke-width="40">${words}<circle cx="428" cy="92" r="70"/><circle cx="92" cy="246" r="34"/></g>` +
      `<g fill="none" stroke="${O}" stroke-width="15">${words}</g><g fill="url(#${gid})">${words}</g>` +
      `<g fill="none" stroke="#fff" stroke-width="7" opacity=".75"><path d="M122 62q10-12 26-12M214 200q10-10 24-10"/></g></g>` +
      `${catHead(428, 96, 0.92)}<path d="M366 100h124l-12 58h-100z" fill="#d9a066" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M384 118l-6 30M408 118l-2 32M448 118l2 32M472 118l6 30" stroke="#b97f45" stroke-width="5" stroke-linecap="round"/><rect x="356" y="92" width="144" height="22" rx="11" fill="#eab97e" stroke="${O}" stroke-width="7"/>` +
      `<path d="M92 216l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#ffd56b" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>` +
      `<path d="M130 312q150-34 300-8" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/><path d="M130 312q150-34 300-8" fill="none" style="stroke:var(--logo3,#6cc6a4)" stroke-width="12" stroke-linecap="round"/></svg>`;
  }

  SN.art = { item, room, playRoom, icon, logo, cat, PALS, ITEMS };
})();
