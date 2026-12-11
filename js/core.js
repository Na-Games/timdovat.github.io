/*
 * core.js — luật chơi thuần (không đụng DOM), chạy được cả trong trình duyệt lẫn Node để kiểm thử.
 *  - genLevel(n): sinh màn chơi cố định theo số màn (cùng số màn luôn ra cùng bố cục).
 *  - Engine: trạng thái một ván (đồ trong phòng, hộp, khay chờ) và mọi luật: đè nhau, vào hộp, vào khay,
 *    đóng hộp, dọn bớt khay, gợi ý, nam châm, hoàn tác, hồi sinh.
 */
(function (root) {
  'use strict';
  const SN = (root.SN = root.SN || {});
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // loại đồ: [nhóm, bán trục ngang, bán trục dọc (tỉ lệ theo cạnh ô vẽ), hệ số cỡ]
  const TYPES = {
    book: ['books', 0.34, 0.4, 1], openbook: ['books', 0.45, 0.3, 1.12], magazine: ['books', 0.31, 0.42, 1.02],
    chips: ['snacks', 0.31, 0.38, 1], lollipop: ['snacks', 0.24, 0.42, 0.95], cookie: ['snacks', 0.36, 0.36, 0.8],
    sweater: ['clothes', 0.45, 0.33, 1.25], shorts: ['clothes', 0.38, 0.29, 1.1], sock: ['clothes', 0.25, 0.38, 0.9],
    car: ['toys', 0.44, 0.26, 1], duck: ['toys', 0.38, 0.36, 0.95], ball: ['toys', 0.36, 0.36, 0.85],
    phone: ['gadgets', 0.22, 0.42, 0.95], headphones: ['gadgets', 0.38, 0.38, 1.05], gamepad: ['gadgets', 0.45, 0.26, 1],
    pencil: ['stationery', 0.45, 0.11, 1], ruler: ['stationery', 0.45, 0.14, 1.1], scissors: ['stationery', 0.3, 0.42, 0.95],
    pot: ['plants', 0.3, 0.42, 1.05], cactus: ['plants', 0.26, 0.42, 1], flower: ['plants', 0.24, 0.44, 1.05],
    mug: ['cups', 0.36, 0.29, 0.9], teapot: ['cups', 0.44, 0.3, 1.05], bottle: ['cups', 0.17, 0.45, 1],
    polaroid: ['photos', 0.32, 0.4, 0.95], frame: ['photos', 0.36, 0.4, 1.05], film: ['photos', 0.2, 0.46, 1],
    cap: ['hats', 0.42, 0.26, 1], sunhat: ['hats', 0.46, 0.26, 1.15], beanie: ['hats', 0.34, 0.36, 0.95],
    glasses: ['accs', 0.44, 0.16, 0.95], keys: ['accs', 0.26, 0.42, 0.9], bag: ['accs', 0.37, 0.42, 1.1],
    apple: ['fruit', 0.33, 0.35, 0.8], banana: ['fruit', 0.42, 0.22, 0.95], berry: ['fruit', 0.31, 0.36, 0.8],
  };
  const CATS = {
    books: { color: '#7fb4e8', icon: 'book' }, snacks: { color: '#f6a95b', icon: 'chips' },
    clothes: { color: '#f4a3bd', icon: 'sweater' }, toys: { color: '#f7cf5e', icon: 'duck' },
    gadgets: { color: '#9aa7d8', icon: 'gamepad' }, stationery: { color: '#7fd6c2', icon: 'pencil' },
    plants: { color: '#84c98b', icon: 'pot' }, cups: { color: '#d9a98a', icon: 'mug' },
    photos: { color: '#c3a6ef', icon: 'polaroid' }, hats: { color: '#f29c8c', icon: 'cap' },
    accs: { color: '#a8c7d8', icon: 'bag' }, fruit: { color: '#ef8f8f', icon: 'apple' },
  };
  const CAT_TYPES = {};
  for (const t in TYPES) (CAT_TYPES[TYPES[t][0]] = CAT_TYPES[TYPES[t][0]] || []).push(t);

  // phòng: nhóm đồ hợp chủ đề + vùng rải đồ [tâm x, tâm y, bán trục x, bán trục y] trên khung 1000 x 1500
  const ROOMS = {
    study: { cats: ['books', 'stationery', 'gadgets', 'photos', 'snacks', 'cups'], zone: [500, 955, 375, 185] },
    bedroom: { cats: ['clothes', 'hats', 'accs', 'toys', 'books', 'gadgets'], zone: [500, 1010, 375, 200] },
    kitchen: { cats: ['cups', 'fruit', 'snacks', 'plants', 'books', 'accs'], zone: [500, 945, 395, 185] },
    playroom: { cats: ['toys', 'stationery', 'snacks', 'hats', 'clothes', 'photos'], zone: [500, 1005, 380, 235] },
    garden: { cats: ['plants', 'fruit', 'hats', 'cups', 'toys', 'accs'], zone: [500, 1000, 375, 210] },
  };
  const ROOM_ORDER = ['study', 'bedroom', 'kitchen', 'playroom', 'garden'];
  const TOTAL_LEVELS = 2000;
  const CLASSIC_LEVELS = 48; // 48 màn đầu giữ nguyên công thức cũ để không đổi bố cục và kỷ lục đã lưu
  const COVER_POINTS = 4; // số điểm mẫu (trên 13) bị che thì coi là bị đè

  // 13 điểm mẫu trong hình elip đơn vị: tâm, 8 điểm vòng trong, 4 điểm gần mép
  const SAMPLE = [[0, 0]];
  for (let i = 0; i < 8; i++) SAMPLE.push([0.6 * Math.cos((i * Math.PI) / 4), 0.6 * Math.sin((i * Math.PI) / 4)]);
  SAMPLE.push([0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]);

  function setPts(it) {
    const a = (it.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const rx = it.rx * it.size, ry = it.ry * it.size;
    it.c = c; it.s = s; it.ax = rx * 0.95; it.ay = ry * 0.95;
    it.pts = SAMPLE.map(([u, v]) => [it.x + u * rx * c - v * ry * s, it.y + u * rx * s + v * ry * c]);
    it.reach = Math.max(rx, ry);
  }
  function inside(B, p) {
    const dx = p[0] - B.x, dy = p[1] - B.y;
    if (Math.abs(dx) > B.reach || Math.abs(dy) > B.reach) return false;
    const lx = dx * B.c + dy * B.s, ly = -dx * B.s + dy * B.c;
    return (lx * lx) / (B.ax * B.ax) + (ly * ly) / (B.ay * B.ay) <= 1;
  }
  function shuffle(arr, r) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  // Thông số độ khó của một màn: số đồ, số nhóm, số lần thử vị trí khi rải (ít = chồng đống hơn), sức chứa hộp, độ đào.
  // Màn 1-48: đường cong học chơi. Từ màn 49: mỗi 10 màn là một đợt sóng (dễ thở -> căng dần -> màn lớn ở số tròn chục),
  // và cứ mỗi 200 màn cả đợt sóng lại nhích khó lên một bậc. Thông số lấy từ hạt giống riêng nên luôn cố định theo số màn.
  const WAVE = [0.1, 0.25, 0.4, 0.3, 0.5, 0.65, 0.45, 0.75, 0.85, 1];
  function plan(n) {
    if (n <= CLASSIC_LEVELS) {
      const total = Math.min(64, Math.round(8 + 3.2 * Math.pow(n - 1, 0.85)));
      return { total, nc: clamp(Math.round(total / 5.2), 2, 10), tries: clamp(12 - n, 2, 10), cap: n <= 6 ? 4 : n <= 18 ? 5 : 6, dig: n <= 10 ? 0 : 1, tier: 0, big: false };
    }
    const r = rng(n * 104729 + 71);
    const tier = Math.min(9, Math.floor((n - CLASSIC_LEVELS - 1) / 200)); // 0..9
    const pos = (n - 1) % 10, big = pos === 9;
    const d = clamp(WAVE[pos] * 0.72 + (tier / 9) * 0.28 + (r() - 0.5) * 0.12, 0, 1);
    const total = Math.round(38 + d * 26 + (big ? 4 + Math.floor(tier / 3) * 2 : 0)); // 38..74
    const nc = clamp(Math.round(total / (6.6 - d * 1.6)) + (r() < 0.25 ? 1 : 0), 6, 12);
    return { total, nc, tries: d < 0.3 ? 5 : d < 0.6 ? 3 : 2, cap: d < 0.25 ? 5 : 6, dig: 1, tier, big, d };
  }

  // Kiểu phòng: 48 màn đầu luân phiên đều; về sau mỗi chục màn lệch thêm một phòng để màn lớn không rơi mãi vào một phòng.
  const kindOf = (n) => ROOM_ORDER[(n - 1 + (n > CLASSIC_LEVELS ? Math.floor((n - 1) / 10) : 0)) % ROOM_ORDER.length];

  function genLevel(n) {
    const P = plan(n);
    const r = rng(n * 7919 + 13);
    const kind = kindOf(n);
    const room = ROOMS[kind];
    const total = P.total;
    const nc = P.nc;
    const fav = shuffle(room.cats.slice(), r);
    const rest = shuffle(Object.keys(CATS).filter((c) => !fav.includes(c)), r);
    const cats = fav.concat(rest).slice(0, nc);
    const counts = cats.map(() => Math.floor(total / nc));
    for (let i = 0; i < total - Math.floor(total / nc) * nc; i++) counts[i % nc]++;

    const base = total <= 20 ? 188 : total <= 40 ? 168 : total <= 64 ? 150 : 142;
    const items = [];
    cats.forEach((cat, ci) => {
      for (let k = 0; k < counts[ci]; k++) {
        const types = CAT_TYPES[cat];
        const type = types[Math.floor(r() * types.length)];
        const T = TYPES[type];
        items.push({ type, cat, col: Math.floor(r() * 3), rx: T[1], ry: T[2], size: Math.round(base * T[3] * (0.93 + r() * 0.14)) });
      }
    });
    shuffle(items, r);
    // rải đồ: màn đầu thử nhiều vị trí và chọn chỗ thoáng nhất, màn sau thử ít dần nên đồ chồng đống hơn
    const tries = P.tries;
    // màn nhiều đồ thì nới vùng rải ra một chút cho đỡ chật
    const grow = 1 + clamp((total - 20) / 250, 0, total <= 64 ? 0.12 : 0.14);
    const zx = room.zone[0], zy = room.zone[1], zrx = room.zone[2] * grow, zry = room.zone[3] * grow;
    items.forEach((it, i) => {
      let best = null, bestD = -1;
      for (let t = 0; t < tries; t++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r());
        const x = zx + Math.cos(a) * d * zrx, y = zy + Math.sin(a) * d * zry;
        let md = 1e9;
        for (let j = 0; j < i; j++) md = Math.min(md, Math.hypot(items[j].x - x, items[j].y - y));
        if (md > bestD) { bestD = md; best = [x, y]; }
      }
      it.id = i; it.z = i + 1;
      it.x = Math.round(best[0]); it.y = Math.round(best[1]);
      it.rot = Math.round(r() * 64 - 32);
      it.ox = it.x; it.oy = it.y; it.oz = it.z;
    });
    return {
      n, kind, pal: (n * 5 + Math.floor((n - 1) / 5)) % 6, cats, total, items,
      cap: P.cap,
      dig: P.dig, // số món bị đè tối đa mà một hộp bắt phải bới ra
      t3: Math.round(total * 2.6 + 15), t2: Math.round(total * 4.2 + 25),
    };
  }

  class Engine {
    constructor(level) {
      this.lv = level;
      this.items = new Map();
      level.items.forEach((src) => { const it = Object.assign({}, src); setPts(it); this.items.set(it.id, it); });
      this.scene = new Set(this.items.keys());
      this.tray = [];            // đồ lấy nhầm, theo thứ tự vào khay
      this.boxes = [null, null, null];
      this.slots = 2;            // số hộp đang mở được (hộp thứ ba phải mở khoá)
      this.traySlots = 5;        // số ô khay dùng được (tối đa 7)
      this.zTop = level.items.length + 1;
      this.r = rng(level.n * 31 + 5);
      this.blk = new Map();      // id bị đè -> danh sách id đang đè lên
      this.recalc();
      for (let s = 0; s < this.slots; s++) this.spawn(s);
    }

    recalc() {
      const arr = [...this.scene].map((id) => this.items.get(id));
      this.blk = new Map();
      for (const A of arr) {
        let cov = 0; const by = new Set();
        for (const p of A.pts) {
          let hit = false;
          for (const B of arr) if (B.z > A.z && inside(B, p)) { hit = true; by.add(B.id); }
          if (hit) cov++;
        }
        if (cov >= COVER_POINTS) this.blk.set(A.id, [...by]);
      }
    }
    isFree(id) { return this.scene.has(id) && !this.blk.has(id); }
    count(cat) {
      let n = 0;
      for (const id of this.scene) if (this.items.get(id).cat === cat) n++;
      for (const it of this.tray) if (it.cat === cat) n++;
      return n;
    }
    // số đồ của nhóm chưa có hộp nào nhận
    remaining(cat) {
      let n = this.count(cat);
      for (const b of this.boxes) if (b && b.cat === cat && b.state === 'open') n -= b.cap - b.count;
      return n;
    }
    openBoxFor(cat) { return this.boxes.findIndex((b) => b && b.state === 'open' && b.cat === cat && b.count < b.cap); }

    // Chọn nhóm cho hộp mới: ưu tiên nhóm đang nằm ở khay, rồi nhóm có nhiều đồ lấy được ngay.
    spawn(slot) {
      const cands = Object.keys(CATS).filter((c) => this.remaining(c) > 0);
      if (!cands.length) { this.boxes[slot] = null; return null; }
      const active = this.boxes.filter((b) => b && b.state === 'open').map((b) => b.cat);
      let best = null, bestS = -1e9, bestReach = 0;
      for (const c of cands) {
        let free = 0;
        for (const id of this.scene) if (!this.blk.has(id) && this.items.get(id).cat === c) free++;
        const inTray = this.tray.filter((it) => it.cat === c).length;
        // đồ đã có hộp khác cùng nhóm nhận thì không tính lại
        const reach = Math.min(this.remaining(c), free + inTray);
        const s = inTray * 5 + reach * 2 + this.r() - (active.includes(c) ? 100 : 0);
        if (s > bestS) { bestS = s; best = c; bestReach = reach; }
      }
      // Sức chứa không vượt quá số món lấy được ngay cộng "độ đào" của màn: người chơi cẩn thận luôn có đường thắng,
      // màn càng cao càng phải bới thêm đồ bị đè (và tạm để đồ khác vào khay).
      const rem = this.remaining(best);
      const want = rem <= this.lv.cap + 2 ? rem : this.lv.cap;
      const box = { cat: best, cap: clamp(Math.min(want, bestReach + this.lv.dig), 1, rem), count: 0, state: 'open' };
      this.boxes[slot] = box;
      return box;
    }
    // Hộp vừa tới hút các món cùng nhóm đang nằm ở khay.
    absorb(slot) {
      const b = this.boxes[slot], ids = [];
      if (!b) return ids;
      for (let i = 0; i < this.tray.length && b.count < b.cap; ) {
        if (this.tray[i].cat === b.cat) { ids.push(this.tray[i].id); this.tray.splice(i, 1); b.count++; } else i++;
      }
      if (b.count >= b.cap) b.state = 'closing';
      return ids;
    }

    tap(id) {
      if (!this.scene.has(id)) return null;
      if (this.blk.has(id)) return { type: 'blocked', by: this.blk.get(id) };
      const it = this.items.get(id);
      const slot = this.openBoxFor(it.cat);
      if (slot < 0 && this.tray.length >= this.traySlots) return { type: 'full' };
      this.scene.delete(id);
      this.recalc();
      if (slot >= 0) {
        const b = this.boxes[slot];
        b.count++;
        if (b.count >= b.cap) b.state = 'closing';
        return { type: 'box', slot, done: b.state === 'closing' };
      }
      this.tray.push(it);
      return { type: 'tray', index: this.tray.length - 1 };
    }

    // Gọi sau khi hộp đầy đã đóng xong: thay hộp mới, hút đồ từ khay, rồi dọn bớt một món khỏi khay.
    replace(slot) {
      this.boxes[slot] = null;
      const box = this.spawn(slot);
      const absorbed = this.absorb(slot);
      let tossed = null;
      if (this.tray.length) {
        const it = this.tray.shift();
        it.z = ++this.zTop;
        this.scene.add(it.id);
        this.recalc();
        tossed = it.id;
      }
      return { box, absorbed, tossed };
    }

    unlockBox() {
      if (this.slots >= 3) return null;
      this.slots = 3;
      const box = this.spawn(2);
      return { box, absorbed: this.absorb(2) };
    }
    unlockTray() { if (this.traySlots >= 7) return false; this.traySlots++; return true; }

    hint() {
      const want = this.boxes.filter((b) => b && b.state === 'open' && b.count < b.cap).map((b) => b.cat);
      const free = [...this.scene].filter((id) => !this.blk.has(id)).sort((a, b) => this.items.get(b).z - this.items.get(a).z);
      const direct = free.find((id) => want.includes(this.items.get(id).cat));
      if (direct !== undefined) return direct;
      // không có món đúng nhóm nào lấy được: chỉ món đang đè lên món đúng nhóm
      let pick = null, depth = 1e9;
      for (const [id, by] of this.blk) {
        if (!want.includes(this.items.get(id).cat)) continue;
        const f = by.filter((b) => !this.blk.has(b));
        if (f.length && by.length < depth) { depth = by.length; pick = f[0]; }
      }
      if (pick !== null) return pick;
      return free.length ? free[0] : null;
    }
    magnet() {
      let slot = -1, room = 0;
      this.boxes.forEach((b, i) => { if (b && b.state === 'open' && b.cap - b.count > room) { room = b.cap - b.count; slot = i; } });
      if (slot < 0) return null;
      const b = this.boxes[slot];
      const ids = [...this.scene].filter((id) => this.items.get(id).cat === b.cat)
        .sort((x, y) => (this.blk.has(x) - this.blk.has(y)) || this.items.get(y).z - this.items.get(x).z)
        .slice(0, Math.min(3, room));
      if (!ids.length) return null;
      ids.forEach((id) => { this.scene.delete(id); b.count++; });
      if (b.count >= b.cap) b.state = 'closing';
      this.recalc();
      return { slot, ids, done: b.state === 'closing' };
    }
    undo() {
      if (!this.tray.length) return null;
      const it = this.tray.pop();
      this.scene.add(it.id);
      this.recalc();
      return it.id;
    }
    revive() {
      const ids = this.tray.map((it) => it.id);
      this.tray.forEach((it) => { it.z = ++this.zTop; this.scene.add(it.id); });
      this.tray = [];
      this.recalc();
      return ids;
    }

    closing() { return this.boxes.some((b) => b && b.state === 'closing'); }
    isWin() { return this.scene.size === 0 && this.tray.length === 0; }
    isFail() { return this.tray.length >= this.traySlots && !this.closing(); }
  }

  SN.core = { rng, TYPES, CATS, CAT_TYPES, ROOMS, ROOM_ORDER, TOTAL_LEVELS, kindOf, genLevel, Engine, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
