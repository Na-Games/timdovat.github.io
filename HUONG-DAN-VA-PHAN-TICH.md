# Snug Nook — hướng dẫn và phân tích thiết kế

Game tìm và xếp đồ vật viết bằng HTML, CSS, JavaScript thuần (không cần cài gì, không cần máy chủ).

> Các ảnh trong tài liệu yêu cầu là ảnh chụp game của hãng khác, nên game này **không sao chép** tên, nhân vật hay hình vẽ của họ. Tên game, linh vật (mèo trong giỏ), toàn bộ hình đồ vật, phòng và âm thanh đều được làm mới. Luật chơi và bố cục các màn hình thì theo đúng mô tả trong tài liệu.

## 1. Cách chạy

Mở tệp `index.html` bằng Chrome, Edge, Firefox hoặc Safari. Trên điện thoại: chép cả thư mục lên một nơi lưu trữ web bất kỳ rồi mở đường dẫn.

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
| Cài đặt | Nhạc nền, âm thanh, rung, ngôn ngữ (Anh, Việt, Hàn, Nhật, Trung; mặc định tiếng Anh), 4 giao diện màu, làm mờ đồ bị đè, hiện đồng hồ, giảm hiệu ứng, biểu tượng khay to, toàn màn hình, cách chơi, xóa tiến trình. Mở trong lúc chơi thì có thêm Trang chủ / Chơi lại / Tiếp tục. |
| Cấp độ | 2000 màn, 12 màn một trang (167 trang), có sao và kỷ lục thời gian; bấm Tiếp / Trước thì lật trang, nút « » nhảy 10 trang. Mở ra là tới ngay trang của màn đang chơi. Nút `?` giải thích cách tính sao. |
| Album | Sổ còng 8 trang, mỗi trang 6 ảnh; qua màn nào mở ảnh phòng đã dọn của màn đó. Lật trang kiểu gấp mở sách. |
| Chơi | Phòng, đống đồ, 2 hộp yêu cầu (hộp thứ ba mở bằng xu), khay chờ 5 ô (thêm 2 ô mở bằng xu), ba trợ giúp. |
| Thắng / Thua | Ảnh phòng sạch, thời gian, sao, xu thưởng / dọn khay bằng xu, chơi lại, về trang chủ. |

## 3. Luật chơi và các logic liên quan

1. **Hộp yêu cầu.** Mỗi hộp nhận đúng một nhóm đồ với số lượng ghi trên hộp. Chạm một món đúng nhóm thì nó bay vào hộp.
2. **Đồ đè nhau.** Món nào bị món khác đè thì không lấy được; chạm vào nó sẽ lắc và các món đang đè nháy sáng. Cách tính: mỗi món được xấp xỉ bằng một hình elip xoay, lấy 13 điểm mẫu bên trong; nếu từ 4 điểm trở lên nằm dưới các món xếp trên thì món đó bị coi là bị đè.
3. **Khay chờ.** Món lấy được nhưng không hộp nào nhận sẽ vào khay. Khay đầy là thua.
4. **Đầy hộp.** Hộp đầy thì đóng nắp bay đi, hộp mới tới và làm hai việc: tự hút các món cùng nhóm đang nằm ở khay, rồi **dọn bớt một món** cũ nhất khỏi khay (trả về trên cùng đống đồ). Đây là cách hiểu câu "khi hộp đầy thì hàng chứa đồ sai sẽ xóa bỏ đi một phần" trong tài liệu: món không bị xóa hẳn vì màn chỉ kết thúc khi mọi món đã vào hộp.
5. **Chọn hộp mới.** Hộp không theo danh sách cố định mà được chọn theo tình hình: ưu tiên nhóm đang nằm ở khay, rồi nhóm có nhiều món lấy được ngay. Sức chứa hộp không vượt quá số món lấy được ngay cộng "độ đào" của màn (màn 1–10: 0, sau đó: 1). Nhờ vậy 10 màn đầu luôn có đường thắng mà không cần dùng khay.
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

Từ màn 49, cứ mỗi 200 màn cả đợt sóng nhích khó lên một bậc (10 bậc), và kiểu phòng lệch đi một phòng sau mỗi chục màn. 48 màn đầu giữ nguyên bố cục cũ nên kỷ lục đã lưu không đổi. Công thức nằm ở hàm `plan` trong `js/core.js`.

Mỗi màn sinh từ một hạt giống cố định nên lần nào chơi lại cũng ra cùng bố cục. Năm kiểu phòng luân phiên (bàn học, phòng ngủ, bếp, phòng chơi, dã ngoại) với 6 bảng màu; 12 nhóm đồ, 36 kiểu đồ, mỗi kiểu 3 màu.

**Kết quả kiểm thử bằng máy tự chơi** (chạy luật chơi trong Node, không qua giao diện):

- Máy luôn đi theo gợi ý: thắng 46/48 màn đầu (thua màn 16 và 39) và 1973/2000 trên toàn bộ; ở màn tròn chục máy thắng khoảng 95%, các màn mở đầu đợt 100%. Máy này không biết tính trước nên người chơi cẩn thận, có trợ giúp, làm được tốt hơn.
- Máy cứ 8 lần chạm thì chạm bừa 1 lần (thử ở các màn 6, 12, 18, 24, 30, 36, 42, 48, mỗi màn 30 ván): tỉ lệ thắng 77–100% tùy màn.
- Trên trình duyệt Chrome chạy ngầm: máy tự chơi qua giao diện thật ở màn 1 và màn 14 đều tới hộp thoại thắng, không có lỗi JavaScript.

Chưa kiểm được bằng máy: cảm giác chạm, chụm hai ngón để phóng to và hiệu ứng lật trang trên điện thoại thật, cùng âm thanh. Các phần này cần bạn mở lên thử tay.

## 5. Điểm nâng cấp so với bản mẫu

- Thay quảng cáo bằng xu trong game (mở hộp thứ ba, mở ô khay, dọn khay).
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
| `js/i18n.js` | Chữ của 5 ngôn ngữ |
| `js/store.js` | Lưu cài đặt, tiến trình, tim, xu vào trình duyệt |
| `js/audio.js` | Nhạc nền và hiệu ứng tiếng tự tổng hợp, rung |
| `js/fx.js` | Pháo giấy, lấp lánh, đồ vật bay |

Thêm kiểu đồ mới: khai báo kích thước ở `TYPES` trong `core.js` và hình vẽ ở `ITEMS` trong `art.js`. Thêm ngôn ngữ: thêm một cột vào mỗi dòng trong `i18n.js`. Chỉnh độ khó: hàm `genLevel` trong `core.js`.

## 7. Lưu ý

- Phông chữ Baloo 2 tải từ Google Fonts; không có mạng thì game dùng phông sẵn của máy, vẫn chơi bình thường.
- Tiến trình lưu trong trình duyệt của từng máy, chưa đồng bộ giữa các thiết bị.
- Các tham số thử ở mục 1 (kể cả tự chơi) nên gỡ trước khi phát hành thật.
