# Snug Nook — hướng dẫn và phân tích thiết kế

Game tìm và xếp đồ vật viết bằng HTML, CSS, JavaScript thuần (không cần cài gì, không cần máy chủ).

> Các ảnh trong tài liệu yêu cầu là ảnh chụp game của hãng khác, nên game này **không sao chép** tên, nhân vật hay hình vẽ của họ. Tên game, linh vật (mèo trong giỏ), toàn bộ hình đồ vật, phòng và âm thanh đều được làm mới. Luật chơi và bố cục các màn hình thì theo đúng mô tả trong tài liệu.

## 1. Cách chạy

Mở tệp `index.html` bằng Chrome, Edge, Firefox hoặc Safari. Trên điện thoại: chép cả thư mục lên một nơi lưu trữ web bất kỳ rồi mở đường dẫn.

Để mở game từ màn hình chính mà không thấy thanh địa chỉ, hãy cài trang web bằng menu trình duyệt rồi mở biểu tượng Snug Nook. Nếu chơi trong tab, game xin vào toàn màn hình ở lần chạm đầu tiên trên trình duyệt có hỗ trợ.

Tham số thử nhanh (thêm vào sau `index.html`):

| Tham số | Tác dụng |
| --- | --- |
| `?lv=12` | Vào thẳng màn 12 |
| `?lv=3&auto=200` | Máy tự chơi màn 3, mỗi 200 ms chạm một lần |
| `?scr=home` / `levels` / `album` | Mở thẳng một màn hình |
| `?m=settings` / `win` / `fail` / `stars` / `how` | Mở sẵn một hộp thoại |
| `?lang=vi&theme=night` | Đổi ngôn ngữ, giao diện màu |

## 2. Các màn hình

| Màn | Nội dung |
| --- | --- |
| Tải | Logo, thanh tiến trình có mèo chạy, mẹo chơi. **Lần đầu mở game** thì vào thẳng màn 1 kèm hướng dẫn; các lần sau về trang chủ. |
| Trang chủ | Cài đặt, tim và giờ hồi tim, xu, tổng số sao, nút Cấp độ / Chơi / Album. |
| Cài đặt | Nhạc nền, âm thanh, rung, ngôn ngữ (14 thứ tiếng: Anh, Việt, Hàn, Nhật, Trung, Pháp, Đức, Tây Ban Nha, Bồ Đào Nha, Hà Lan, Indonesia, Nga, Ý, Thổ Nhĩ Kỳ; mặc định tiếng Anh), 4 giao diện màu, làm mờ đồ bị đè, hiện đồng hồ, giảm hiệu ứng, biểu tượng khay to, cách chơi, xóa tiến trình. Mở trong lúc chơi thì có thêm Trang chủ / Chơi lại / Tiếp tục. |
| Cấp độ | 2000 màn, 12 màn một trang (167 trang), có sao và kỷ lục thời gian; bấm Tiếp / Trước thì lật trang, nút « » nhảy 10 trang. Mở ra là tới ngay trang của màn đang chơi. Nút `?` giải thích cách tính sao. |
| Album | Sổ còng 8 trang, mỗi trang 6 ảnh; qua màn nào mở ảnh phòng đã dọn của màn đó. Lật trang kiểu gấp mở sách. |
| Chơi | Phòng, đống đồ, 2 hộp yêu cầu (hộp thứ ba mở bằng xu), khay chờ 5 ô (thêm 2 ô mở bằng xu), ba trợ giúp. |
| Thắng / Thua | Ảnh phòng sạch, thời gian, sao, xu thưởng / dọn khay bằng xu, chơi lại, về trang chủ. |

## 3. Luật chơi và các logic liên quan

1. **Hộp yêu cầu.** Mỗi hộp nhận đúng một nhóm đồ với số lượng ghi trên hộp. Chạm một món đúng nhóm thì nó bay vào hộp.
2. **Đồ đè nhau.** Game xét phần hình thực của từng món theo thứ tự xếp, kể cả góc xoay và các khoảng trong suốt. Món bị đè vẫn nằm yên nếu chạm vào phần đang lộ, đồng thời game nháy sáng món nằm trên. Chạm vào một vùng trống không nhặt món ở gần đó.
3. **Khay chờ.** Món lấy được nhưng không hộp nào nhận sẽ vào khay. Khay đầy là thua.
4. **Đầy hộp.** Hộp đầy thì đóng nắp bay đi, hộp mới tới và làm hai việc: tự hút các món cùng nhóm đang nằm ở khay, rồi **dọn bớt một món** cũ nhất khỏi khay (trả về trên cùng đống đồ). Đây là cách hiểu câu "khi hộp đầy thì hàng chứa đồ sai sẽ xóa bỏ đi một phần" trong tài liệu: món không bị xóa hẳn vì màn chỉ kết thúc khi mọi món đã vào hộp.
5. **Chọn hộp mới.** Game ưu tiên nhóm đang nằm ở khay, rồi nhóm có nhiều món lấy được ngay. Khi chọn được một nhóm, game đặt sức chứa theo số món cùng nhóm đang lấy được hoặc đã ở khay, với tối thiểu một ô.
6. **Thắng.** Phòng hết đồ và khay trống. Sao tính theo thời gian, mốc riêng từng màn (càng nhiều đồ càng rộng).
7. **Tim.** Tối đa 5, hồi 1 tim mỗi 20 phút (tính cả lúc tắt game). Thua rồi chơi lại, hoặc bỏ màn giữa chừng, mất 1 tim. Hết tim thì chờ hoặc nạp đầy bằng 100 xu.
8. **Xu.** Thắng màn được 15 + 10 × số sao + điểm chuỗi (tối đa 15). Xu dùng để mở hộp thứ ba (80), mở thêm ô khay (50), dọn khay khi thua (60), mua trợ giúp khi hết lượt.
9. **Trợ giúp.** Gợi ý (chỉ một nước đi tốt), Hoàn tác (trả món vừa vào khay về chỗ cũ), Nam châm (hút 3 món vào hộp, kể cả món đang bị đè).
10. **Chuỗi.** Lấy đúng liên tiếp trong 2,6 giây thì tăng chuỗi, tiếng nhặt cao dần và hiện lời khen ở chuỗi 3, 5, 8, 12.

## 4. Độ khó

| Màn | Số đồ | Số nhóm | Sức chứa hộp | Ghi chú |
| --- | --- | --- | --- | --- |
| 1 | 8 | 2 | 4 | Có hướng dẫn, đồ rải thưa |
| 5 | 18 | 3 | 4 | Bắt đầu có đồ đè nhau |
| 10 | 29 | 6 | 5 | |
| 20 | 47 | 9 | 6 | Phải bới đồ bị đè |
| 30–48 | 64 | 10 | 6 | Đống đồ dày nhất |
| 49–2000, màn thường | 38–63 | 6–12 | 5–6 | Mỗi 10 màn là một đợt: mở đầu dễ thở, căng dần |
| 49–2000, màn tròn chục | 59–74 | 11–12 | 6 | Màn lớn kết thúc mỗi đợt |

Từ màn 49, cứ mỗi 200 màn cả đợt sóng nhích khó lên một bậc (10 bậc). Công thức nằm ở hàm `plan` trong `js/core.js`.

Mỗi màn sinh từ một hạt giống cố định nên lần nào chơi lại cũng ra cùng bố cục trong bản hiện tại. Các màn luân phiên 16 bối cảnh với 6 bảng màu, cùng 119 kiểu đồ thuộc 20 nhóm. Màn hướng dẫn dùng bộ đồ ban đầu, còn đồ mới xuất hiện từ màn 2.

**Kết quả kiểm thử bằng máy tự chơi** (chạy luật chơi trực tiếp):

- Với luật chồng đồ và sức chứa hiện tại, máy đi theo gợi ý thắng 2.000/2.000 màn.
- Trước khi đổi luật chồng đồ, thử máy chạm bừa 1 trong 8 lần ở các màn 6, 12, 18, 24, 30, 36, 42 và 48 (mỗi màn 30 ván) cho tỉ lệ thắng 77–100% tùy màn.
- Trên trình duyệt Chrome chạy ngầm: máy tự chơi qua giao diện thật ở màn 1 và màn 14 đều tới hộp thoại thắng, không có lỗi JavaScript.

Chưa kiểm được bằng máy: cảm giác chạm, chụm hai ngón để phóng to và hiệu ứng lật trang trên điện thoại thật, cùng âm thanh. Các phần này cần bạn mở lên thử tay.

## 5. Điểm nâng cấp so với bản mẫu

- Mọi thứ đều mua được bằng xu trong game (mở hộp thứ ba, mở ô khay, dọn khay); trong app Android có thêm lựa chọn xem quảng cáo, xem mục 8.
- Thêm trợ giúp Hoàn tác và Nam châm, chuỗi và lời khen.
- Làm mờ nhẹ món đang bị đè để dễ nhìn (tắt được trong Cài đặt).
- 4 giao diện màu, chế độ giảm hiệu ứng, phóng to bằng chụm ngón hoặc lăn chuột.
- Hộp hiện cả biểu tượng lẫn tên nhóm nên đổi ngôn ngữ vẫn dễ đọc.

## 6. Cấu trúc mã nguồn

| Tệp | Vai trò |
| --- | --- |
| `index.html` | Khung các màn hình |
| `css/style.css` | Toàn bộ giao diện; kích thước tính theo bề ngang khung game nên co giãn mọi màn hình |
| `js/core.js` | Luật chơi thuần (sinh màn, đè nhau, hộp, khay, trợ giúp); không đụng giao diện nên kiểm thử được riêng |
| `js/game.js` | Màn chơi: dựng phòng, nhận chạm / kéo / phóng to, diễn hoạt |
| `js/app.js` | Khởi động, chuyển màn, trang chủ, cấp độ, album, cài đặt, hộp thoại |
| `js/art.js` | Hình vẽ SVG: đồ vật, phòng, biểu tượng, logo, linh vật |
| `js/i18n.js` | Chữ của 5 ngôn ngữ gốc (Anh, Việt, Hàn, Nhật, Trung) |
| `js/i18n-more.js` | Chữ của 9 ngôn ngữ thêm sau (Pháp, Đức, Tây Ban Nha, Bồ Đào Nha, Hà Lan, Indonesia, Nga, Ý, Thổ Nhĩ Kỳ) |
| `js/store.js` | Lưu cài đặt, tiến trình, tim, xu vào trình duyệt |
| `js/ads.js` | Kịch bản quảng cáo: khi nào hiện interstitial, giới hạn rewarded (bảng `CFG`) |
| `js/audio.js` | Nhạc nền và hiệu ứng tiếng tự tổng hợp, rung |
| `js/fx.js` | Pháo giấy, lấp lánh, đồ vật bay |

Thêm kiểu đồ mới: khai báo kích thước ở `TYPES` trong `core.js` và hình vẽ ở `ITEMS` trong `art.js`. Thêm ngôn ngữ: thêm một khối `add(...)` vào `i18n-more.js` (thiếu khoá nào thì game tự dùng tiếng Anh). Chỉnh độ khó: hàm `genLevel` trong `core.js`.

## 7. Lưu ý

- Phông chữ Baloo 2 tải từ Google Fonts; không có mạng thì game dùng phông sẵn của máy, vẫn chơi bình thường.
- Tiến trình lưu trong trình duyệt của từng máy, chưa đồng bộ giữa các thiết bị.
- Các tham số thử ở mục 1 (kể cả tự chơi) nên gỡ trước khi phát hành thật.

## 8. Quảng cáo (chỉ trong app Android)

App dùng Unity LevelPlay với hai mạng ironSource và Unity Ads. Mã ứng dụng và ba mã đơn vị quảng cáo nằm cuối tệp `apk/android/app/src/main/java/com/lanh/snugnook/AdsBridge.kt`. Bản web không có quảng cáo: các nút quảng cáo tự ẩn.

| Loại | Kịch bản |
| --- | --- |
| Banner | Ở đáy màn hình, ngoài khung game, hiện ở mọi màn. Ưu tiên banner LevelPlay; khi LevelPlay không có quảng cáo thì hiện banner Google AdMob (mã ứng dụng AdMob nằm trong `AndroidManifest.xml`, mã banner ở cuối `AdsBridge.kt`). Chưa có quảng cáo nào thì vùng banner ẩn. |
| Dự phòng toàn màn hình | Khi LevelPlay tải lỗi (vd `No fill`), app tải quảng cáo xen kẽ / có tặng thưởng của AdMob để thay. |
| Interstitial | Người mới được miễn cho tới khi qua màn 2. Sau đó luôn hiện (nếu quảng cáo đã tải xong) khi qua một màn, khi đang chơi mà về Trang chủ, và khi từ Cấp độ / Album về Trang chủ. Chơi lại, chọn màn từ danh sách Cấp độ: thêm điều kiện cách quảng cáo trước tối thiểu 45 giây. |
| Rewarded | Nút xanh có nhãn AD, luôn đi kèm nút trả xu. Nhân 3 xu khi thắng; dọn khay khi thua (2 lần mỗi ván); +1 tim; trợ giúp hết lượt; mở hộp thứ ba và ô khay (mỗi loại 1 lần mỗi ván); +50 xu ở nút "+" cạnh số xu và khi thiếu xu (8 lần mỗi ngày, cách nhau 3 phút); hộp quà ở trang chủ sau mỗi màn chia hết cho 5 (100 xu hoặc 1 nam châm). Tổng cộng tối đa 40 lượt mỗi ngày. |

Muốn quảng cáo dày hay thưa hơn: sửa bảng `CFG` ở đầu `js/ads.js`. Thưởng chỉ được trả khi người chơi xem hết quảng cáo.

Chưa có: hộp thoại xin đồng ý quảng cáo cho người chơi châu Âu (GDPR), quảng cáo mở app và banner chữ nhật lớn (hai loại sau cần tạo thêm đơn vị quảng cáo trên LevelPlay).
