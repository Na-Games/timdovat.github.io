# Build file AAB để đưa lên CH Play (Windows)

## 1. Lấy code

`git clone` repo này. Khoá ký đã nằm sẵn trong `apk\signing\` (`snugnook.jks` và `keystore.properties`), không cần làm gì thêm.

Nếu script hỏi mật khẩu để tạo **khoá mới** nghĩa là thiếu 2 file trên. Đừng tạo: CH Play sẽ từ chối file AAB ký bằng khoá khác. Bấm `Ctrl+C` rồi lấy lại 2 file.

## 2. Build

Chạy trong thư mục gốc của game:

```
build-apk.bat aab -VersionCode 2 -VersionName 1.1
```

- `VersionCode` phải **lớn hơn** mọi bản đã tải lên CH Play. Xem số hiện tại trên Play Console; mỗi máy chỉ tự nhớ số của riêng nó.
- Lần đầu cần mạng: script tự cài JDK 21 và Android SDK nếu thiếu (qua `winget`), rồi tải thư viện.
- Kết quả: `apk\out\SnugNook-release.aab`

Nếu máy đã từng build bằng khoá khác, xoá `snugnook.jks` và `keystore.properties` trong `%LOCALAPPDATA%\snugnook-apk` trước khi build.

## 3. Đưa lên CH Play

Play Console → chọn app → **Test and release** → chọn kênh (Internal testing trước) → **Create new release** → kéo file `.aab` vào.

Cài đặt gói mua "Xoá quảng cáo": xem [HUONG-DAN-XOA-QUANG-CAO.md](HUONG-DAN-XOA-QUANG-CAO.md).
