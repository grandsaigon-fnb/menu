# Grand Saigon QR Menu

Menu điện tử quét QR song ngữ Việt/Anh của Hotel Grand Saigon. Web tĩnh HTML/CSS/JS thuần, không cần build, chạy trên GitHub Pages.

| Outlet | Link |
| --- | --- |
| Rooftop Grand Lounge | https://grandsaigon-fnb.github.io/menu/lounge/ |
| Heritage 1930 Cafe | https://grandsaigon-fnb.github.io/menu/heritage/  |
| In-Room Dining | https://grandsaigon-fnb.github.io/menu/ird/  |
| Menu Tiệc - Tiệc cưới | https://grandsaigon-fnb.github.io/menu/tiec/ |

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

## Menu Tiệc - Tiệc cưới (/tiec/)

Dữ liệu ở workbook Google Sheet riêng `GrandSaigon_Tiec_Data` (không chung file à la carte), 5 tab:
THAM_SO (phí phục vụ, VAT, số bàn tối thiểu, hotline), NHOM (nhóm A–K), MON (món lẻ, giá / bàn 10 khách),
SET (25 set + 3 gói khai vị), SET_MON (món trong từng set). Bản chép CSV ở `data/tiec/`.
Khi publish workbook, dán link CSV của 5 tab vào `TIEC.sheet` đầu file `assets/tiec.js`.
Ảnh: ghi tên file .webp vào cột `anh` (tab MON cho món, tab SET cho set), đặt file vào `images/tiec/`.
Phần "Thực đơn của bạn" chỉ tính giá ước tính để tham khảo: không đặt món, không thanh toán, không phải báo giá.
