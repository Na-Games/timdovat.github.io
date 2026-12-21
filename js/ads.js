/*
 * ads.js — kịch bản quảng cáo (interstitial + rewarded). Banner do vỏ Android tự đặt ở đáy màn hình.
 * Chỉ chạy trong app Android (có cầu nối window.SNAds, xem apk/.../AdsBridge.kt). Mở bằng trình duyệt thì
 * không có cầu nối: mọi nút quảng cáo tự ẩn và game chạy như cũ.
 * Muốn quảng cáo dày hay thưa hơn: chỉ cần sửa bảng CFG bên dưới.
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  const store = SN.store;
  const N = window.SNAds || null;

  const CFG = {
    inter: {
      // người mới được miễn ở mọi điểm (xem minUnlocked); điểm trong `always` thì bỏ qua thời gian chờ gapSec
      always: ['win', 'home', 'album', 'levels'],
      minUnlocked: 3,   // người mới: chưa qua màn 2 (chưa mở tới màn 3) thì không hiện ở đâu cả
      gapSec: 45,       // các điểm còn lại: cách quảng cáo toàn màn hình trước ít nhất chừng này giây
      // điểm hiện: đổi thành false để tắt riêng từng điểm
      places: {
        win: true,      // bấm "Màn tiếp" / "Trang chủ" sau khi thắng
        home: true,     // đang chơi mà về Trang chủ (từ Cài đặt hoặc từ hộp thua)
        fail: true,     // bấm "Chơi lại" sau khi thua
        quit: true,     // bấm "Chơi lại" giữa chừng từ Cài đặt
        pick: true,     // chọn màn từ danh sách Cấp độ
        album: true,    // đóng Album về trang chủ
        levels: true,   // từ danh sách Cấp độ về trang chủ
      },
    },
    reward: {
      dayCap: 40,         // tổng lượt rewarded mỗi ngày
      winMul: 2,         // thắng: xem quảng cáo để nhân xu thưởng
      revivePerLevel: 2,  // dọn khay miễn phí mỗi ván
      boxPerLevel: 1,     // mở hộp thứ ba miễn phí mỗi ván
      slotPerLevel: 1,    // mở ô khay miễn phí mỗi ván
      coins: 50,          // xu miễn phí mỗi lượt
      giftEvery: 5,       // cứ thắng màn chia hết cho số này thì hộp quà mở được ngay, khỏi chờ
      giftPerDay: 5,      // số lần mở hộp quà mỗi ngày (hộp quà luôn hiện ở trang chủ)
      giftCooldownMin: 10, // mở quà xong, chờ chừng này phút mới mở được lần kế (hộp quà thắng mốc màn thì khỏi chờ)
      // hộp quà: bốc ngẫu nhiên 1 món theo trọng số w (w càng lớn càng dễ ra)
      giftPool: [
        { w: 22, coins: 20 },
        { w: 18, coins: 50 },
        { w: 8, coins: 100 },
        { w: 3, coins: 200 },
        { w: 12, hint: 1 },
        { w: 12, undo: 1 },
        { w: 10, magnet: 1 },
        { w: 6, heart: 1 },
        { w: 5, hint: 1, undo: 1 },
        { w: 4, hint: 2, magnet: 1 },
      ],
      coinsPerDay: 8,
      coinsGapSec: 180,
    },
  };

  let lastFull = Date.now();           // lần gần nhất có quảng cáo toàn màn hình (không hiện ngay lúc mở app)
  let lv = { revive: 0, box: 0, slot: 0 };
  let pendInter = null, pendReward = null;

  function day() {
    const k = new Date().toDateString();
    let a = store.d.ads;
    if (!a || a.day !== k) a = store.d.ads = { day: k, n: 0, coins: 0, coinTs: (a && a.coinTs) || 0 };
    return a;
  }
  const ready = (type) => { try { return !!N && N.isReady(type); } catch (e) { return false; } };
  const coinsWaitMs = () => Math.max(0, CFG.reward.coinsGapSec * 1000 - (Date.now() - day().coinTs));
  const giftLeft = () => Math.max(0, CFG.reward.giftPerDay - (day().gifts || 0));
  const giftWaitMs = () => (store.d.gift ? 0 : Math.max(0, CFG.reward.giftCooldownMin * 60000 - (Date.now() - (store.d.giftTs || 0))));

  const A = {
    CFG,
    on: !!N,
    newLevel() { lv = { revive: 0, box: 0, slot: 0 }; },
    coinsLeft: () => Math.max(0, CFG.reward.coinsPerDay - day().coins),
    coinsWaitMs,
    giftLeft,
    giftWaitMs,

    /* Còn lượt cho vị trí này không (chưa xét quảng cáo đã tải xong hay chưa). */
    allowed(place) {
      if (!N || day().n >= CFG.reward.dayCap) return false;
      if (place === 'revive') return lv.revive < CFG.reward.revivePerLevel;
      if (place === 'box') return lv.box < CFG.reward.boxPerLevel;
      if (place === 'slot') return lv.slot < CFG.reward.slotPerLevel;
      if (place === 'coins') return A.coinsLeft() > 0 && coinsWaitMs() === 0;
      if (place === 'gift') return giftLeft() > 0 && giftWaitMs() === 0;
      return true; // win, heart, hint, undo, magnet
    },
    /* Có nên hiện nút "xem quảng cáo" ở vị trí này không. */
    canReward: (place) => A.allowed(place) && ready('reward'),

    /* Hiện rewarded. cb(true) chỉ khi người chơi xem hết. */
    reward(place, cb) {
      if (pendReward || pendInter) return;          // đang mở quảng cáo khác: bỏ qua cú chạm thừa
      if (!A.canReward(place)) return cb(false);
      pendReward = { place, cb };
      N.showRewarded(place);
    },

    /* Hiện interstitial nếu đủ điều kiện rồi chạy next(); không đủ thì chạy next() ngay. */
    inter(place, next) {
      const c = CFG.inter;
      if (pendInter || pendReward) return;          // đang mở quảng cáo: bỏ qua cú chạm thừa
      if (SN.iap && SN.iap.owned()) return next();   // đã mua "Xoá quảng cáo" (rewarded vẫn giữ)
      if (!N || !c.places[place] || store.d.unlocked < c.minUnlocked || !ready('inter')) return next();
      if (!c.always.includes(place) && Date.now() - lastFull < c.gapSec * 1000) return next();
      pendInter = next;
      N.showInterstitial(place);
    },

    /* Vỏ Android gọi lại khi quảng cáo đóng. */
    _native(event, place, ok) {
      if (event === 'interClosed' && pendInter) {
        const next = pendInter; pendInter = null;
        if (ok) lastFull = Date.now();
        next();
      } else if (event === 'rewardClosed' && pendReward) {
        const p = pendReward; pendReward = null;
        if (ok) {
          const a = day();
          a.n++;
          if (p.place in lv) lv[p.place]++;
          if (p.place === 'coins') { a.coins++; a.coinTs = Date.now(); }
          if (p.place === 'gift') a.gifts = (a.gifts || 0) + 1;
          store.save();
          lastFull = Date.now();
        }
        p.cb(!!ok);
      }
    },
  };

  // banner đè lên đáy màn hình: vỏ Android báo chiều cao (px), các nút ở đáy nâng lên đúng chừng đó
  A._bannerH = (h) => document.documentElement.style.setProperty('--ad-h', (Math.max(0, +h) || 0) + 'px');
  if (N) {
    document.documentElement.classList.add('native-ads');
    try { if (N.bannerHeight) A._bannerH(N.bannerHeight()); } catch (e) { /* vỏ cũ chưa có hàm này */ }
  }
  SN.ads = A;
})();
