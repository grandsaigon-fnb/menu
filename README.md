# Grand Saigon QR Menu

Menu điện tử quét QR song ngữ Việt/Anh của Hotel Grand Saigon. Web tĩnh HTML/CSS/JS thuần, không cần build, chạy trên GitHub Pages.

| Outlet | Link |
| --- | --- |
| Rooftop Grand Lounge | https://grandsaigon-fnb.github.io/menu/lounge/ |
| Heritage 1930 Cafe | https://grandsaigon-fnb.github.io/menu/heritage/  |
| In-Room Dining | https://grandsaigon-fnb.github.io/menu/ird/  |

## Thư mục

```
index.html        trang giới thiệu chung
lounge/           trang menu Rooftop Grand Lounge
assets/           app.js (đọc dữ liệu, hiển thị), config.js (link Sheet, cài đặt), style.css, themes.css
data/             bản chép CSV từ Google Sheet: dùng tạm khi Sheet chưa publish, về sau làm dự phòng
images/           ảnh món .webp (tên file ghi ở cột "anh" trong Sheet)
qr/               mã QR từng outlet (.svg để in, .png), qr/index.html = thẻ A6 để in
```

## Dữ liệu

Nội dung menu do biên tập viên sửa trên Google Sheet `GrandSaigon_QRMenu_Data` (4 tab OUTLETS, MENUS, CATEGORIES, ITEMS).
Khi Sheet đã bật Publish to web, dán link CSV của 4 tab vào `sheet` trong `assets/config.js`.
Tab nội bộ (NOI_BO) không bao giờ publish và không đưa vào repo này, vì repo công khai.
