/* Cài đặt chung cho mọi outlet. Mỗi trang (lounge/, heritage/, ird/) tự khai báo outlet
   bằng thuộc tính data-outlet trên thẻ <html>, khớp cột slug trong tab OUTLETS.

   Dữ liệu đọc theo thứ tự:
   1. sheet:  link CSV "Publish to web" của 4 tab trong Google Sheet (để trống = chưa publish)
   2. bản lưu lần gần nhất trên máy khách (nếu Sheet lỗi)
   3. backup: bản chép CSV trong thư mục data/ của repo (dự phòng cuối cùng)
   Khi Sheet đã publish: dán 4 link vào `sheet`, không cần sửa gì khác. */
window.MENU_CONFIG = {
  outlet: document.documentElement.dataset.outlet || 'lounge',
  sheet: {
    outlets: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTSuRL3K5COw0KjtDUdLlGNv3IkPTu2-9Mvd99QrmaePHmk7l-70mnAbLjaUzoT7l7eSqyofAEYUEoS/pub?single=true&output=csv&gid=0',
    menus: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTSuRL3K5COw0KjtDUdLlGNv3IkPTu2-9Mvd99QrmaePHmk7l-70mnAbLjaUzoT7l7eSqyofAEYUEoS/pub?single=true&output=csv&gid=1',
    categories: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTSuRL3K5COw0KjtDUdLlGNv3IkPTu2-9Mvd99QrmaePHmk7l-70mnAbLjaUzoT7l7eSqyofAEYUEoS/pub?single=true&output=csv&gid=2',
    items: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTSuRL3K5COw0KjtDUdLlGNv3IkPTu2-9Mvd99QrmaePHmk7l-70mnAbLjaUzoT7l7eSqyofAEYUEoS/pub?single=true&output=csv&gid=3'
  },
  backup: {
    outlets: '../data/outlets.csv',
    menus: '../data/menus.csv',
    categories: '../data/categories.csv',
    items: '../data/items.csv'
  },
  imageBase: '../images/',
  langs: ['vi', 'en'],          // thêm 'ko' sau này: thêm cột *_ko trong Sheet + nhãn bên dưới
  fallbackLang: 'en',
  timeZone: 'Asia/Ho_Chi_Minh',  // giờ phục vụ tính theo giờ Việt Nam, bất kể máy khách cài múi giờ nào
  sampleNotice: false,          // tắt khi dùng dữ liệu thật
  ui: {
    vi: { search: 'Tìm món…', soldout: 'Hết món', empty: 'Không tìm thấy món phù hợp.', soon: 'Menu đang được cập nhật. Vui lòng hỏi nhân viên phục vụ.',
          hours: 'Giờ mở cửa', hotline: 'Hotline', ext: 'Máy lẻ', offline: 'Đang xem bản lưu gần nhất do mất kết nối.',
          error: 'Chưa tải được menu. Vui lòng thử lại hoặc hỏi nhân viên phục vụ.',
          sample: 'Bản xem thử: menu thật từ Google Sheet ngày 17/12, chưa duyệt.', clear: 'Xóa', menus: 'Menu',
          served: 'Phục vụ', closedNow: 'Hiện chưa phục vụ', menuHours: 'Giờ phục vụ từng menu',
          allergy: 'Vui lòng báo cho nhân viên nếu quý khách dị ứng hoặc kiêng bất kỳ thực phẩm nào.' },
    en: { search: 'Search dishes…', soldout: 'Sold out', empty: 'No matching items.', soon: 'Our menu is being updated. Please ask our staff.',
          hours: 'Opening hours', hotline: 'Hotline', ext: 'Ext.', offline: 'You are viewing the last saved menu (offline).',
          error: 'The menu could not be loaded. Please try again or ask our staff.',
          sample: 'Preview: real menu from the Google Sheet (17 Dec), not yet approved.', clear: 'Clear', menus: 'Menus',
          served: 'Served', closedNow: 'Not being served right now', menuHours: 'Menu hours',
          allergy: 'Please inform our staff of any food allergies or dietary restrictions.' }
  },
  /* Nhãn món: giá trị trong Sheet (tiếng Việt) -> chữ hiển thị theo ngôn ngữ */
  tags: {
    'Signature': { vi: 'Signature', en: 'Signature', kind: 'sig' },
    'Mới':       { vi: 'Mới', en: 'New', kind: 'new' },
    'Cay':       { vi: 'Cay', en: 'Spicy', kind: 'hot' },
    'Chay':      { vi: 'Chay', en: 'Vegetarian', kind: 'veg' },
    'Hải sản':   { vi: 'Hải sản', en: 'Seafood', kind: 'alg' },
    'Đậu phộng': { vi: 'Đậu phộng', en: 'Peanuts', kind: 'alg' },
    'Không cồn': { vi: 'Không cồn', en: 'Alcohol-free', kind: 'veg' },
    'Có cồn':    { vi: 'Có cồn', en: 'Contains alcohol', kind: 'alg' },
    'Sữa':       { vi: 'Sữa', en: 'Dairy', kind: 'alg' },
    'Gluten':    { vi: 'Gluten', en: 'Gluten', kind: 'alg' },
    'Ban đêm':   { vi: 'Phục vụ ban đêm', en: 'Overnight', kind: 'alg' }
  },
  priceDivisor: 1000,           // giá trong Sheet ghi đủ (255000), web hiện gọn 255 như menu giấy
  units: { 'ly': { vi: 'Ly', en: 'Glass' }, 'chai': { vi: 'Chai', en: 'Bottle' },
           'set': { vi: 'Set', en: 'Set' }, 'khach': { vi: 'Mỗi khách', en: 'Per guest' } }
};
