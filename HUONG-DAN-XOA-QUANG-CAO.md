# Bán gói "Xoá quảng cáo" (~5 USD) qua Google Play Billing

Gói mua **một lần**, không hết hạn.

| Loại quảng cáo | Chưa mua | Đã mua |
|---|---|---|
| Quảng cáo biểu ngữ ở đáy (LevelPlay, AdMob dự phòng) | Hiện | **Tắt** |
| Quảng cáo toàn màn hình (qua màn, về Trang chủ, chơi lại, chọn màn, đóng Album) | Hiện | **Tắt** |
| Video nhận thưởng (nhân xu, hồi tim, gợi ý, hộp quà...) | Hiện | **Vẫn giữ** |

Ba giá trị phải khớp tuyệt đối:

| Mục | Giá trị |
|---|---|
| Tên gói ứng dụng | `com.NaGameStudio.SnugNook` |
| Mã sản phẩm | `remove_ads` |
| Loại | Sản phẩm tính phí một lần, loại giao dịch **Mua** |

## Menu bên trái của Play Console

| Menu trên màn hình của bạn | Dùng ở phần |
|---|---|
| **Quản lý tài khoản** (chung cho cả tài khoản) | 1, 4 |
| **Kiểm thử và phát hành** (trong app) | 2, 7 |
| **Kiếm tiền qua Play** (trong app) | 3 |
| **Theo dõi và cải thiện** (trong app) | 7 |

Tên mục con bên dưới lấy theo trang trợ giúp tiếng Việt của Google, có chỗ có thể lệch vài chữ so với màn hình (ví dụ "Thử nghiệm" thay cho "Kiểm thử"). Không thấy thì dùng ô tìm kiếm ở đầu trang.

Mục **Được bảo vệ bằng Play** (kể cả "bảo vệ của Play Billing" đang ghi 0/4) **không bắt buộc**, bạn bỏ qua được.

---

## Phần 1. Hồ sơ thanh toán

Không có hồ sơ thanh toán thì không bán được sản phẩm.

1. **Quản lý tài khoản → Cài đặt ứng dụng Play → Cài đặt kiếm tiền → Hồ sơ thanh toán**.
2. Nếu chưa có: bấm **Tạo hồ sơ thanh toán**, điền tên, địa chỉ, thông tin nhận tiền và thuế, rồi **Gửi**.

Ứng dụng vẫn để **Miễn phí**: tiền thu từ mua trong ứng dụng, không phải bán app.

> Tên gói `com.NaGameStudio.SnugNook` cố định vĩnh viễn sau lần tải lên đầu tiên.

## Phần 2. Build AAB và tải lên kênh thử nghiệm nội bộ

Phải tải lên một bản **có thư viện Billing** trước, Console mới cho tạo sản phẩm.

1. Chạy trong thư mục game (khoá ký đã có sẵn trong `apk\signing`, xem [BUILD-AAB.md](BUILD-AAB.md)):

   ```
   build-apk.bat aab -VersionCode 2 -VersionName 1.1
   ```

   `VersionCode` phải **lớn hơn** mọi bản đã tải lên trước đó.
2. File nằm ở `apk\out\SnugNook-release.aab`.
3. Trong app Snug Nook: **Kiểm thử và phát hành → Thử nghiệm → Thử nghiệm nội bộ**.
4. Tạo bản phát hành mới, kéo file `.aab` vào, lưu, xem lại rồi phát hành.
5. Thẻ **Người thử nghiệm**: **Tạo danh sách email**, thêm Gmail của bạn → **Lưu thay đổi** → **Sao chép liên kết có thể chia sẻ**. Mở liên kết trên điện thoại, chấp nhận tham gia rồi cài game từ CH Play.

## Phần 3. Tạo sản phẩm

1. **Kiếm tiền qua Play → Sản phẩm → Sản phẩm tính phí một lần** → **Tạo sản phẩm tính phí một lần**.
2. Điền:
   - **Mã sản phẩm:** `remove_ads` (không sửa, không dùng lại được sau khi tạo)
   - **Tên:** `Xoá quảng cáo`
   - **Mô tả:** `Xoá vĩnh viễn quảng cáo biểu ngữ và toàn màn hình. Video nhận thưởng vẫn còn.`
3. Bấm **Tiếp theo**, tạo lựa chọn mua:
   - **Mã lựa chọn mua:** `buy`
   - **Loại giao dịch mua:** **Mua** (không chọn **Thuê**)
4. Phần **Tình trạng còn hàng và giá**: để tất cả quốc gia, **Đặt giá** **4,99 USD**. Console tự quy đổi sang tiền từng nước; bạn có thể chỉnh riêng giá Việt Nam.
5. Bấm **Kích hoạt**. Sản phẩm chưa kích hoạt thì app không đọc được.

Tên và mô tả ở trên là ngôn ngữ mặc định người mua thấy trên hộp thanh toán. Nếu trang cửa hàng của bạn lấy tiếng Anh làm mặc định, dùng `Remove Ads` và `Removes banner and full-screen ads forever. Optional reward videos remain available.`

Game không ghi cứng giá: nút mua hiện đúng giá Google Play trả về. Đổi giá trên Console không cần build lại.

## Phần 4. Cài tài khoản thử (mua không mất tiền)

1. **Quản lý tài khoản → Cài đặt ứng dụng trên Play → Cài đặt tính năng kiếm tiền → Kiểm thử giấy phép**.
2. Chọn hoặc **Tạo danh sách** email có Gmail đang đăng nhập trên điện thoại thử → **Lưu thay đổi**.
3. Khi mua bằng tài khoản đó, hộp thanh toán hiện các **thẻ thử** (luôn duyệt / luôn từ chối / duyệt chậm) và không trừ tiền.

### Kịch bản kiểm tra

| # | Thao tác | Kết quả đúng |
|---|---|---|
| 1 | Mở app | Có quảng cáo ở đáy, trang chủ có nút **Xoá QC**, màn hình mua hiện giá |
| 2 | Bấm mua rồi huỷ | Không đổi gì |
| 3 | Mua bằng thẻ "luôn từ chối" | Quảng cáo vẫn còn |
| 4 | Mua bằng thẻ "luôn duyệt" | Quảng cáo ở đáy biến mất ngay, nút Xoá QC ẩn |
| 5 | Qua vài màn, đang chơi thì về Trang chủ | Không còn quảng cáo toàn màn hình |
| 6 | Bấm nút xem video nhận thưởng | Video vẫn chạy, vẫn được thưởng |
| 7 | Tắt mạng, mở lại app | Vẫn không có quảng cáo |
| 8 | Gỡ app, cài lại, mở khi có mạng | Quảng cáo tự tắt (nếu chưa, bấm **Khôi phục giao dịch**) |
| 9 | Hoàn tiền đơn và thu hồi quyền (xem dưới) | Mở lại app sau một lúc, quảng cáo hiện lại |

**Hoàn tiền để thử lại:** **Quản lý tài khoản → Quản lý đơn đặt hàng ứng dụng trên Play** → mở đơn → **Hoàn tiền**. Nếu hộp hoàn tiền có ô thu hồi quyền của người mua thì đánh dấu; không thu hồi thì quảng cáo vẫn tắt.

Xem log khi có lỗi (cắm USB, bật gỡ lỗi):

```
adb logcat -s SnugNookBilling SnugNookAds
```

## Phần 5. ironSource / LevelPlay: không phải cài gì

Việc xoá quảng cáo làm hoàn toàn trong app: người đã mua thì app **không yêu cầu** quảng cáo biểu ngữ và toàn màn hình nữa.

- **Không tắt** ad unit Banner hay Interstitial trên trang quản trị LevelPlay: làm vậy là tắt cho **mọi** người chơi.
- Giữ nguyên ad unit Rewarded.
- App key và ad unit ID không đổi. AdMob cũng không phải cài thêm.
- Khi tự thử quảng cáo, thêm điện thoại của bạn vào **Test devices** của LevelPlay và AdMob để không bị tính là bấm không hợp lệ.

## Phần 6. Code đã làm sẵn

| File | Việc làm |
|---|---|
| `apk/android/gradle/libs.versions.toml`, `app/build.gradle.kts` | Thêm `com.android.billingclient:billing:9.2.1`. Quyền `BILLING` tự được thêm vào manifest |
| `apk/.../BillingManager.kt` | Kết nối Play, lấy giá, mua, xác nhận đơn, khôi phục, thu hồi khi hoàn tiền |
| `apk/.../AdsBridge.kt` | Đã mua thì gỡ quảng cáo ở đáy, không tải quảng cáo toàn màn hình; video thưởng giữ nguyên |
| `apk/.../MainActivity.kt` | Gắn cầu nối `SNBilling`, hỏi lại Play mỗi lần quay lại app |
| `js/iap.js` | Cầu nối phía game |
| `js/ads.js` | Chặn quảng cáo toàn màn hình khi đã mua |
| `js/app.js` | Nút **Xoá QC** ở trang chủ và trong Cài đặt, màn hình mua, nút Khôi phục |
| `js/art.js`, `css/style.css`, `js/i18n*.js` | Biểu tượng, giao diện, chữ cho 14 ngôn ngữ |

- Google **tự hoàn tiền** nếu đơn không được xác nhận trong 3 ngày. Code xác nhận ngay khi mua, và thử lại ở lần mở app sau nếu trước đó lỗi.
- Kết quả mua được kiểm tra ngay trên máy, không qua máy chủ. Máy đã root có thể giả mạo; với game nhỏ thường chấp nhận được.
- Xem thử giao diện trên trình duyệt: mở `index.html?demoiap=1`.

## Phần 7. Phát hành công khai

1. **Theo dõi và cải thiện → Chính sách và chương trình → Nội dung ứng dụng**, khai đủ các mục:
   - **Chính sách quyền riêng tư:** `https://na-games.github.io/timdovat.github.io/privacy.html`
   - Quảng cáo: chọn **Có** (app vẫn có quảng cáo)
   - An toàn dữ liệu: có dùng mã quảng cáo (khai khớp với trang chính sách)
   - Xếp hạng nội dung, đối tượng người dùng
2. **Tài khoản cá nhân tạo sau 13/11/2023:** phải chạy thử nghiệm kín với ít nhất **12 người tham gia liên tục 14 ngày**, sau đó bấm **Đăng ký phát hành công khai** ở **Trang tổng quan**.
3. **Kiểm thử và phát hành → Phát hành công khai** → tạo bản phát hành → chọn bản AAB đã thử → phát hành.

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân hay gặp |
|---|---|
| Bấm mua báo "Cửa hàng chưa sẵn sàng" | Sản phẩm chưa **Kích hoạt**, sai mã sản phẩm, app chưa lên kênh thử nào, hoặc vừa tạo xong (chờ vài giờ) |
| Nút mua không có giá | Như trên |
| "Mặt hàng không có sẵn" | Gmail trên máy chưa tham gia thử nghiệm, hoặc bản cài khác tên gói |
| Không thấy thẻ thử, bị tính tiền thật | Gmail chưa có trong **Kiểm thử giấy phép**. Dừng lại, không bấm mua |
| Cài bản từ CH Play bị lỗi xung đột | Gỡ bản debug đã cài qua USB trước (khác khoá ký) |
