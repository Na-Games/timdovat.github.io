/*
 * iap.js — mua "Xoá quảng cáo". Trong app Android nói chuyện với Google Play qua window.SNBilling
 * (apk/.../BillingManager.kt). Mở bằng trình duyệt thì không có cầu nối: nút mua tự ẩn.
 * Xem thử giao diện trên trình duyệt: thêm ?demoiap=1 vào địa chỉ.
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  let N = window.SNBilling || null;
  const listeners = [];

  const I = {
    owned() { try { return !!N && N.isAdFree(); } catch (e) { return false; } },
    price() { try { return (N && N.getPrice()) || ''; } catch (e) { return ''; } },
    buy() { if (N) N.buy(); },
    restore() { if (N) N.restore(); },
    /* fn(event): changed | bought | restored | nothing | pending | unavailable | error */
    listen(fn) { listeners.push(fn); },
    _native(event) { listeners.forEach((fn) => fn(event)); },
  };

  if (!N && /[?&]demoiap=1/.test(location.search)) {
    let free = false;
    N = {
      isAdFree: () => free,
      getPrice: () => '$4.99',
      buy: () => setTimeout(() => { free = true; I._native('changed'); I._native('bought'); }, 600),
      restore: () => setTimeout(() => I._native(free ? 'restored' : 'nothing'), 300),
    };
  }
  I.on = !!N;
  SN.iap = I;
})();
