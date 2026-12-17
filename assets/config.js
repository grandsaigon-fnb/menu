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
  /* Tab DICH: bản dịch Trung, Nhật, Pháp, Hindi (cột ma, ngon_ngu, ten, mo_ta, trang_thai).
     Chưa publish tab DICH thì web dùng bản chép data/dich.csv. */
  dich: {
    sheet: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTSuRL3K5COw0KjtDUdLlGNv3IkPTu2-9Mvd99QrmaePHmk7l-70mnAbLjaUzoT7l7eSqyofAEYUEoS/pub?single=true&output=csv&gid=5',
    backup: '../data/dich.csv'
  },
  imageBase: '../images/',
  /* vi, en: cột *_vi, *_en trong các tab chính. Ngôn ngữ khác: lấy từ tab DICH, thiếu thì hiện tiếng Anh. */
  langs: ['vi', 'en', 'zh', 'ja', 'fr', 'hi'],
  langNames: { vi: 'Tiếng Việt', en: 'English', zh: '中文', ja: '日本語', fr: 'Français', hi: 'हिन्दी' },
  langShort: { vi: 'VI', en: 'EN', zh: '中文', ja: '日本語', fr: 'FR', hi: 'हिन्दी' },
  fallbackLang: 'en',
  timeZone: 'Asia/Ho_Chi_Minh',  // giờ phục vụ tính theo giờ Việt Nam, bất kể máy khách cài múi giờ nào
  sampleNotice: false,          // tắt khi dùng dữ liệu thật
  ui: {
    vi: { search: 'Tìm món…', soldout: 'Hết món', empty: 'Không tìm thấy món phù hợp.', soon: 'Menu đang được cập nhật. Vui lòng hỏi nhân viên phục vụ.',
          hours: 'Giờ mở cửa', hotline: 'Hotline', ext: 'Máy lẻ', offline: 'Đang xem bản lưu gần nhất do mất kết nối.',
          error: 'Chưa tải được menu. Vui lòng thử lại hoặc hỏi nhân viên phục vụ.',
          sample: 'Bản xem thử: menu thật từ Google Sheet ngày 17/12, chưa duyệt.', clear: 'Xóa', menus: 'Menu',
          served: 'Phục vụ', closedNow: 'Hiện chưa phục vụ', menuHours: 'Giờ phục vụ từng menu',
          allergy: 'Vui lòng báo cho nhân viên nếu quý khách dị ứng hoặc kiêng bất kỳ thực phẩm nào.',
          language: 'Ngôn ngữ', theme: 'Đổi giao diện sáng / tối', close: 'Đóng', auto: '' },
    en: { search: 'Search dishes…', soldout: 'Sold out', empty: 'No matching items.', soon: 'Our menu is being updated. Please ask our staff.',
          hours: 'Opening hours', hotline: 'Hotline', ext: 'Ext.', offline: 'You are viewing the last saved menu (offline).',
          error: 'The menu could not be loaded. Please try again or ask our staff.',
          sample: 'Preview: real menu from the Google Sheet (17 Dec), not yet approved.', clear: 'Clear', menus: 'Menus',
          served: 'Served', closedNow: 'Not being served right now', menuHours: 'Menu hours',
          allergy: 'Please inform our staff of any food allergies or dietary restrictions.',
          language: 'Language', theme: 'Switch light / dark mode', close: 'Close', auto: '' },
    zh: { search: '搜索菜品…', soldout: '已售罄', empty: '未找到相关菜品。', soon: '菜单更新中，请咨询服务人员。',
          hours: '营业时间', hotline: '热线', ext: '分机', offline: '网络中断，正在显示最近保存的菜单。',
          error: '菜单加载失败，请重试或咨询服务人员。', sample: '', clear: '清除', menus: '菜单',
          served: '供应时间', closedNow: '当前不供应', menuHours: '各菜单供应时间',
          allergy: '如您有食物过敏或饮食禁忌，请告知服务人员。',
          language: '语言', theme: '切换浅色 / 深色模式', close: '关闭', auto: '本页中文为自动翻译，如有疑问请咨询服务人员。' },
    ja: { search: '料理を検索…', soldout: '売り切れ', empty: '該当する料理はありません。', soon: 'メニューを更新中です。スタッフにお尋ねください。',
          hours: '営業時間', hotline: 'ホットライン', ext: '内線', offline: 'オフラインのため、最後に保存したメニューを表示しています。',
          error: 'メニューを読み込めませんでした。もう一度お試しいただくか、スタッフにお尋ねください。', sample: '', clear: 'クリア', menus: 'メニュー',
          served: '提供時間', closedNow: '現在は提供時間外です', menuHours: 'メニューごとの提供時間',
          allergy: '食物アレルギーや食事制限がございましたら、スタッフにお申し付けください。',
          language: '言語', theme: 'ライト / ダーク表示を切り替え', close: '閉じる', auto: '日本語は自動翻訳です。ご不明な点はスタッフにお尋ねください。' },
    fr: { search: 'Rechercher un plat…', soldout: 'Épuisé', empty: 'Aucun plat ne correspond.', soon: 'Notre carte est en cours de mise à jour. Merci de vous adresser à notre équipe.',
          hours: 'Horaires', hotline: 'Ligne directe', ext: 'Poste', offline: 'Hors ligne : vous consultez la dernière carte enregistrée.',
          error: "La carte n'a pas pu être chargée. Veuillez réessayer ou vous adresser à notre équipe.", sample: '', clear: 'Effacer', menus: 'Cartes',
          served: 'Servi', closedNow: 'Non servi en ce moment', menuHours: 'Horaires de service',
          allergy: "Merci d'informer notre équipe de toute allergie ou restriction alimentaire.",
          language: 'Langue', theme: 'Mode clair / sombre', close: 'Fermer', auto: 'Traduction automatique. Pour toute question, adressez-vous à notre équipe.' },
    hi: { search: 'व्यंजन खोजें…', soldout: 'ख़त्म', empty: 'कोई मिलता-जुलता व्यंजन नहीं मिला।', soon: 'मेन्यू अपडेट हो रहा है। कृपया हमारे स्टाफ़ से पूछें।',
          hours: 'खुलने का समय', hotline: 'हॉटलाइन', ext: 'एक्सटेंशन', offline: 'आप ऑफ़लाइन हैं, आख़िरी सेव किया गया मेन्यू दिखाया जा रहा है।',
          error: 'मेन्यू लोड नहीं हो सका। कृपया फिर से कोशिश करें या स्टाफ़ से पूछें।', sample: '', clear: 'साफ़ करें', menus: 'मेन्यू',
          served: 'परोसने का समय', closedNow: 'अभी नहीं परोसा जा रहा', menuHours: 'हर मेन्यू का समय',
          allergy: 'अगर आपको किसी भोजन से एलर्जी है या परहेज़ है, तो कृपया स्टाफ़ को बताएँ।',
          language: 'भाषा', theme: 'लाइट / डार्क मोड बदलें', close: 'बंद करें', auto: 'हिन्दी अनुवाद स्वचालित है। किसी भी प्रश्न के लिए स्टाफ़ से पूछें।' }
  },
  /* Nhãn món: giá trị trong Sheet (tiếng Việt) -> chữ hiển thị theo ngôn ngữ */
  tags: {
    'Signature': { vi: 'Signature', en: 'Signature', zh: 'Signature', ja: 'シグネチャー', fr: 'Signature', hi: 'सिग्नेचर', kind: 'sig' },
    'Mới':       { vi: 'Mới', en: 'New', zh: '新品', ja: '新メニュー', fr: 'Nouveau', hi: 'नया', kind: 'new' },
    'Cay':       { vi: 'Cay', en: 'Spicy', zh: '辣', ja: '辛い', fr: 'Épicé', hi: 'तीखा', kind: 'hot' },
    'Chay':      { vi: 'Chay', en: 'Vegetarian', zh: '素食', ja: 'ベジタリアン', fr: 'Végétarien', hi: 'शाकाहारी', kind: 'veg' },
    'Hải sản':   { vi: 'Hải sản', en: 'Seafood', zh: '海鲜', ja: '魚介類', fr: 'Fruits de mer', hi: 'सीफ़ूड', kind: 'alg' },
    'Đậu phộng': { vi: 'Đậu phộng', en: 'Peanuts', zh: '花生', ja: 'ピーナッツ', fr: 'Arachides', hi: 'मूँगफली', kind: 'alg' },
    'Không cồn': { vi: 'Không cồn', en: 'Alcohol-free', zh: '无酒精', ja: 'ノンアルコール', fr: 'Sans alcool', hi: 'अल्कोहल-मुक्त', kind: 'veg' },
    'Có cồn':    { vi: 'Có cồn', en: 'Contains alcohol', zh: '含酒精', ja: 'アルコール入り', fr: 'Contient de l\'alcool', hi: 'अल्कोहल युक्त', kind: 'alg' },
    'Sữa':       { vi: 'Sữa', en: 'Dairy', zh: '乳制品', ja: '乳製品', fr: 'Produits laitiers', hi: 'डेयरी', kind: 'alg' },
    'Gluten':    { vi: 'Gluten', en: 'Gluten', zh: '麸质', ja: 'グルテン', fr: 'Gluten', hi: 'ग्लूटेन', kind: 'alg' },
    'Ban đêm':   { vi: 'Phục vụ ban đêm', en: 'Overnight', zh: '夜间供应', ja: '深夜提供', fr: 'Service de nuit', hi: 'रात में उपलब्ध', kind: 'alg' }
  },
  priceDivisor: 1000,           // giá trong Sheet ghi đủ (255000), web hiện gọn 255 như menu giấy
  units: { 'ly':    { vi: 'Ly', en: 'Glass', zh: '杯', ja: 'グラス', fr: 'Verre', hi: 'गिलास' },
           'chai':  { vi: 'Chai', en: 'Bottle', zh: '瓶', ja: 'ボトル', fr: 'Bouteille', hi: 'बोतल' },
           'set':   { vi: 'Set', en: 'Set', zh: '套', ja: 'セット', fr: 'Formule', hi: 'सेट' },
           'khach': { vi: 'Mỗi khách', en: 'Per guest', zh: '每位', ja: 'お一人様', fr: 'Par personne', hi: 'प्रति मेहमान' } }
};
