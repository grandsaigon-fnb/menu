# Grand Saigon QR Menu

Menu điện tử quét QR song ngữ Việt/Anh của Hotel Grand Saigon. Web tĩnh HTML/CSS/JS thuần, không cần build, chạy trên GitHub Pages.

| Outlet | Link |
| --- | --- |
| Rooftop Grand Lounge | https://grandsaigon-fnb.github.io/menu/lounge/ |
| Heritage 1930 Cafe | https://grandsaigon-fnb.github.io/menu/heritage/  |
| In-Room Dining | https://grandsaigon-fnb.github.io/menu/ird/  |
| Menu Tiệc - Tiệc cưới | https://grandsaigon-fnb.github.io/menu/tiec/ |
| Menu Tiệc Buffet | https://grandsaigon-fnb.github.io/menu/buffet/ |
| Menu Cơm Đoàn | https://grandsaigon-fnb.github.io/menu/com-doan/ |

## Thư mục

```
index.html        trang giới thiệu chung
lounge/           trang menu Rooftop Grand Lounge
assets/           app.js (đọc dữ liệu, hiển thị), config.js (link Sheet, cài đặt), style.css, themes.css
data/             bản chép CSV từ Google Sheet: dùng tạm khi Sheet chưa publish, về sau làm dự phòng
images/           logo; mon/ và tiec/ = ảnh món .webp tự đồng bộ từ Drive; anh.json = danh sách ảnh
scripts/          dong_bo_anh.py: bộ đồng bộ ảnh (chạy bằng .github/workflows/dong-bo-anh.yml)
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
Ảnh: chép vào Drive `Goc/Tiec`, tên file = mã món hoặc mã set (xem mục Ảnh món).
Phần "Thực đơn của bạn" chỉ tính giá ước tính để tham khảo: không đặt món, không thanh toán, không phải báo giá.

## Menu Tiệc Buffet (/buffet/)

Chung workbook `GrandSaigon_Tiec_Data`, thêm 2 tab: BUFFET_MENU (8 menu, giá VNĐ++/khách, trạng thái Hiện/Ẩn)
và BUFFET_MON (món theo nhóm A–O của từng menu; cột nhom_vi là tên nhóm hiện trên web). THAM_SO có các dòng `buffet_*`
(tên trang, khách tối thiểu, tuổi miễn phí, tỷ lệ giá trẻ em, ghi chú); phí phục vụ, VAT, hotline dùng chung với tiệc bàn.
Menu cố định, khách chỉ xem và ước tính giá theo số người lớn / trẻ em. Bản chép CSV ở `data/buffet/`.
Ảnh menu: Drive `Goc/Tiec`, tên file = mã menu (vd `BF700_01.jpg`). Nút "Tiệc bàn | Tiệc Buffet" chỉ nối 2 trang tiệc.


## Menu Cơm Đoàn (/com-doan/)

Thực đơn cơm khách đoàn (đại lý, công ty, sự kiện): 15 thực đơn cố định 9 món, bàn 10 khách.
Dữ liệu trong workbook tiệc: COMDOAN_MENU (mã CD01–CD15, giá bán nett / bàn), COMDOAN_MON (món theo nhóm A–F:
Khai vị, Món mặn, Món xào, Canh, Cơm, Tráng miệng). THAM_SO có các dòng `comdoan_*`. Bản chép CSV ở `data/com-doan/`.
Web hiện giá nett và giá ++ (= nett chia (1+phí PV)(1+VAT), 5% và 8% → chia 1,134; lấy từ THAM_SO phi_phuc_vu, vat). Ước tính theo số bàn: tiền ++, phí PV, VAT, tổng nett.
Trang độc lập: không có nút chuyển sang /tiec/ hay /buffet/ và ngược lại (anh Vũ chốt 18/12).
## Ảnh món (tự động từ Google Drive)

Chép ảnh vào Drive `Grand Saigon QR Menu/03_Hinh anh mon/Goc/<menu>` (Lounge, IRD, Heritage, Tiec),
đặt tên file bằng mã món hoặc mã set, ví dụ `LNG-ASIA-001.jpg`, `TOPAZ-01.png`. Nhận jpg, png, webp, heic.
Cứ 30 phút, GitHub Action "Đồng bộ ảnh món từ Drive" lấy ảnh mới hoặc đã thay, thu nhỏ tối đa 1200px,
đổi sang WebP, ghi vào `images/mon/` (trang outlet) hoặc `images/tiec/` và cập nhật `images/anh.json`.
Ảnh xoá khỏi Drive thì gỡ khỏi web. Muốn chạy ngay: tab Actions → Đồng bộ ảnh món từ Drive → Run workflow.
Web tự tìm ảnh theo mã món, không cần điền cột `anh`; nếu cột `anh` có ghi tên file thì ưu tiên file đó.
Cần secret `GOOGLE_SA_KEY` (khoá JSON của tài khoản máy Google, được chia sẻ thư mục `Goc` quyền Người xem).
