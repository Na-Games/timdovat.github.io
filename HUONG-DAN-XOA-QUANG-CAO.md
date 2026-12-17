# Bán gói "Xoá quảng cáo" (~5 USD) qua Google Play Billing

Gói mua **một lần**, không hết hạn.

| Loại quảng cáo | Chưa mua | Đã mua |
|---|---|---|
| Banner (LevelPlay + AdMob dự phòng) | Hiện | **Tắt** |
| Interstitial (qua màn, về Trang chủ, chơi lại, chọn màn, đóng album) | Hiện | **Tắt** |
| Rewarded (nhân xu, hồi tim, gợi ý, hộp quà...) | Hiện | **Vẫn giữ** |

Ba giá trị phải khớp tuyệt đối:

| Mục | Giá trị |
|---|---|
| Tên gói ứng dụng | `com.NaGameStudio.SnugNook` |
| Product ID | `remove_ads` |
| Loại | One-time product, kiểu **Buy** |

Menu trên Play Console thỉnh thoảng đổi tên. Không thấy đúng mục thì dùng ô tìm kiếm ở đầu trang.

---

## Phần 1. Chuẩn bị tài khoản

1. Có **tài khoản nhà phát triển Google Play** (https://play.google.com/console, phí một lần 25 USD).
2. **Tạo hồ sơ thanh toán (payments profile)** và liên kết với tài khoản nhà phát triển. Không có hồ sơ này thì không tạo được sản phẩm trả phí. Vào **Play Console → Setup → Payments profile** (hoặc mục *Monetize*, Console sẽ nhắc tạo), điền tên, địa chỉ, tài khoản ngân hàng nhận tiền, thông tin thuế.
3. **Tạo ứng dụng** (nếu chưa): **All apps → Create app** → tên *Snug Nook*, chọn *Game*, *Free*.

   Giữ ứng dụng **Free**. Tiền thu từ mua trong ứng dụng, không phải bán app.

> Tên gói `com.NaGameStudio.SnugNook` sẽ cố định vĩnh viễn sau lần tải lên đầu tiên. Muốn đổi thì đổi ngay bây giờ trong `apk/android/app/build.gradle.kts`.

## Phần 2. Build AAB và tải lên kênh Internal testing

Phải tải lên một bản **có thư viện Billing** trước, Console mới cho tạo sản phẩm.

1. Chạy trong thư mục game:

   ```
   build-apk.bat aab -VersionCode 2 -VersionName 1.1
   ```

   `VersionCode` phải lớn hơn mọi bản đã tải lên Play trước đó.
2. Lần đầu, script hỏi mật khẩu để tạo **khoá ký**. Sau đó sao lưu `snugnook.jks` và `keystore.properties` (trong `apk\signing`) ra nơi khác, kèm mật khẩu. Nếu bạn đã từng tải app này lên Play bằng khoá khác, hãy chép khoá cũ vào `apk\signing` trước khi build.
3. File nằm ở `apk\out\SnugNook-release.aab`.
4. **Play Console → chọn app → Test and release → Testing → Internal testing → Create new release** → kéo file `.aab` vào → **Save** → **Review release** → **Start rollout**.
5. Tab **Testers**: tạo danh sách email, thêm Gmail của bạn → Save → sao chép **link tham gia**, mở trên điện thoại, bấm chấp nhận rồi cài từ Play.

## Phần 3. Tạo sản phẩm trên Play Console

1. **Monetize with Play → Products → One-time products → Create one-time product**.
2. Điền:
   - **Product ID:** `remove_ads` (không sửa, không dùng lại được sau khi tạo)
   - **Name:** `Remove Ads`
   - **Description:** `Removes banner and full-screen ads forever. Optional reward videos remain available.`
3. Bấm **Next**, tạo **Purchase option**:
   - **Purchase option ID:** `buy`
   - **Purchase type:** **Buy** (không chọn Rent)
4. **Availability and pricing:** để tất cả quốc gia, đặt giá **USD 4.99**. Console tự quy đổi sang tiền từng nước; bạn có thể chỉnh riêng giá Việt Nam.
5. Bấm **Activate**. Sản phẩm ở trạng thái *Draft* hoặc *Inactive* thì app không đọc được.

Game không ghi cứng giá: nút mua hiện đúng giá Google Play trả về. Đổi giá trên Console không cần build lại.

## Phần 4. Cài tài khoản thử (mua không mất tiền)

1. Ở trang ngoài cùng của Play Console (không ở trong app nào): **Settings → License testing** (bản mới có thể nằm ở *Manage account → Play apps settings → Monetization settings → License testing*).
2. Chọn hoặc tạo danh sách email gồm Gmail đăng nhập trên điện thoại thử → **Save changes**.
3. Trên điện thoại, tài khoản đó khi mua sẽ thấy các **thẻ thử** (luôn duyệt / luôn từ chối / duyệt chậm), không bị trừ tiền.

### Kịch bản kiểm tra

| # | Thao tác | Kết quả đúng |
|---|---|---|
| 1 | Mở app | Có banner, trang chủ có nút **Xoá QC**, nút mua hiện giá |
| 2 | Bấm mua rồi huỷ | Không đổi gì |
| 3 | Mua bằng thẻ "luôn từ chối" | Quảng cáo vẫn còn |
| 4 | Mua bằng thẻ "luôn duyệt" | Banner biến mất ngay, nút Xoá QC ẩn |
| 5 | Qua vài màn, đang chơi thì về Trang chủ | Không còn interstitial |
| 6 | Bấm nút xem quảng cáo nhận thưởng | Rewarded vẫn chạy, vẫn được thưởng |
| 7 | Tắt mạng, mở lại app | Vẫn không có quảng cáo |
| 8 | Gỡ app, cài lại, mở khi có mạng | Quảng cáo tự tắt (nếu chưa, bấm **Khôi phục giao dịch**) |
| 9 | Hoàn tiền đơn trong **Order management**, nhớ chọn thu hồi quyền (*remove entitlement*) | Mở lại app sau một lúc, quảng cáo hiện lại |

Muốn mua thử lại từ đầu: hoàn tiền và thu hồi quyền như bước 9.

Xem log khi có lỗi (cắm USB, bật gỡ lỗi):

```
adb logcat -s SnugNookBilling SnugNookAds
```

## Phần 5. ironSource / LevelPlay: không phải cài gì

Việc xoá quảng cáo làm hoàn toàn trong app: người đã mua thì app **không yêu cầu** banner và interstitial nữa. LevelPlay không biết và không cần biết ai đã mua.

- **Không tắt** ad unit Banner hay Interstitial trên dashboard: làm vậy là tắt cho **mọi** người chơi.
- Giữ nguyên ad unit Rewarded.
- App key và ad unit ID không đổi. AdMob cũng không phải cài thêm.
- Khi tự thử quảng cáo, thêm điện thoại của bạn vào **Test devices** của LevelPlay và AdMob để tránh bị tính là click không hợp lệ.
- Sau khi bán, doanh thu quảng cáo banner + interstitial sẽ giảm theo số người mua. Đó là bình thường.

## Phần 6. Code đã làm sẵn (để bạn hiểu và sửa)

| File | Việc làm |
|---|---|
| `apk/android/gradle/libs.versions.toml`, `app/build.gradle.kts` | Thêm `com.android.billingclient:billing:9.2.1`. Quyền `BILLING` được thư viện tự thêm vào manifest |
| `apk/.../BillingManager.kt` (mới) | Kết nối Play, lấy giá, mua, xác nhận đơn (acknowledge), khôi phục, thu hồi khi hoàn tiền |
| `apk/.../AdsBridge.kt` | Đã mua thì gỡ banner, không tải interstitial; rewarded giữ nguyên |
| `apk/.../MainActivity.kt` | Gắn cầu nối `SNBilling`, hỏi lại Play mỗi lần quay lại app |
| `js/iap.js` (mới) | Cầu nối phía game |
| `js/ads.js` | Chặn interstitial khi đã mua |
| `js/app.js` | Nút **Xoá QC** ở trang chủ và trong Cài đặt, màn hình mua, nút Khôi phục |
| `js/art.js`, `css/style.css`, `js/i18n*.js` | Biểu tượng, giao diện, chữ cho 14 ngôn ngữ |

Vài điểm cần biết:

- Google **tự hoàn tiền** nếu đơn không được xác nhận trong 3 ngày. Code xác nhận ngay khi mua, và thử lại ở lần mở app sau nếu trước đó lỗi.
- Kết quả mua được kiểm tra ngay trên máy, không qua máy chủ. Người dùng máy đã root có thể giả mạo; với game nhỏ thường chấp nhận được.
- Xem thử giao diện trên trình duyệt: mở `index.html?demoiap=1`.

## Phần 7. Phát hành chính thức

1. **App content:** khai *Contains ads = Yes* (vẫn có quảng cáo), điền **Privacy policy**, **Data safety** (có dùng Advertising ID), xếp hạng nội dung, đối tượng người dùng.
2. **Tài khoản cá nhân tạo sau 13/11/2023:** trước khi được phát hành công khai phải chạy **Closed testing** với ít nhất **12 người tham gia liên tục 14 ngày**, sau đó mới xin **Production access**.
3. Lên **Production → Create new release** → chọn bản AAB đã thử → rollout.
4. Trang cửa hàng sẽ tự hiện nhãn *In-app purchases*.

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân hay gặp |
|---|---|
| Bấm mua báo "Cửa hàng chưa sẵn sàng" | Sản phẩm chưa **Activate**, sai Product ID, app chưa lên kênh test nào, hoặc vừa tạo xong (chờ vài giờ) |
| Nút mua không có giá | Như trên |
| "Item not available" | Gmail trên máy chưa tham gia test, hoặc bản cài khác tên gói |
| Không thấy thẻ thử, bị tính tiền thật | Gmail chưa có trong **License testing**. Dừng lại, không bấm mua |
| Cài bản Play bị lỗi xung đột | Gỡ bản debug đã cài qua USB trước (khác khoá ký) |
