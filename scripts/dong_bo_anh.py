"""Đồng bộ ảnh món từ Google Drive lên web.

Đọc thư mục Drive "03_Hinh anh mon/Goc" (DRIVE_FOLDER_ID), mỗi menu một thư mục con:
  Lounge, IRD, Heritage, ... -> images/mon/<MÃ MÓN>.webp   (trang outlet)
  Tiec                       -> images/tiec/<MÃ>.webp      (menu tiệc: mã món hoặc mã set)
Tên file = mã món, ví dụ LNG-ASIA-001.jpg. Nhận jpg, jpeg, png, webp, heic, heif.
Ảnh được thu nhỏ tối đa 1200px, đổi sang WebP. Ảnh đã xoá khỏi Drive thì gỡ khỏi web.
Danh sách ảnh ghi ở images/anh.json để web tìm ảnh theo mã món.

Biến môi trường: GOOGLE_SA_KEY (nội dung file khoá JSON của tài khoản máy), DRIVE_FOLDER_ID.
"""
import io, json, os, re, sys
from pathlib import Path

from google.oauth2 import service_account
from google.auth.transport.requests import AuthorizedSession
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent / 'images'
MANIFEST = ROOT / 'anh.json'
MAX_SIDE = 1200
QUALITY = 80
EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'}
FOLDER_MIME = 'application/vnd.google-apps.folder'
CODE_RE = re.compile(r'^[A-Z0-9][A-Z0-9_-]*$')
API = 'https://www.googleapis.com/drive/v3/files'


def nhom_cua(thu_muc):
    """Thư mục con -> nhóm ảnh trên web."""
    return 'tiec' if thu_muc.strip().lower() in ('tiec', 'tiệc') else 'mon'


def liet_ke(s, folder_id):
    files, token = [], None
    while True:
        r = s.get(API, params={
            'q': f"'{folder_id}' in parents and trashed = false",
            'fields': 'nextPageToken, files(id, name, mimeType, md5Checksum, modifiedTime)',
            'pageSize': 1000, 'pageToken': token,
            'supportsAllDrives': 'true', 'includeItemsFromAllDrives': 'true'})
        r.raise_for_status()
        d = r.json()
        files += d.get('files', [])
        token = d.get('nextPageToken')
        if not token:
            return files


def quet(s, goc_id):
    """Trả về {(nhóm, mã): file Drive}. Ảnh để thẳng trong Goc tính là nhóm mon."""
    kq, loi = {}, []

    def them(f, nhom, duong):
        ten, ext = os.path.splitext(f['name'])
        ma = ten.strip().upper()
        if ext.lower() not in EXTS:
            loi.append(f'Bỏ qua (không phải ảnh): {duong}/{f["name"]}')
            return
        if not CODE_RE.match(ma):
            loi.append(f'Bỏ qua (tên không phải mã món): {duong}/{f["name"]}')
            return
        if (nhom, ma) in kq:
            loi.append(f'Trùng mã {ma} ({duong}/{f["name"]}): lấy ảnh sửa gần nhất')
            if kq[(nhom, ma)]['modifiedTime'] >= f['modifiedTime']:
                return
        kq[(nhom, ma)] = f

    def di(folder_id, nhom, duong, sau):
        for f in liet_ke(s, folder_id):
            if f['mimeType'] == FOLDER_MIME:
                if sau < 3:
                    di(f['id'], nhom if duong != 'Goc' else nhom_cua(f['name']), f'{duong}/{f["name"]}', sau + 1)
            else:
                them(f, nhom, duong)

    di(goc_id, 'mon', 'Goc', 0)
    return kq, loi


def phien_ban(f):
    return (f.get('md5Checksum') or re.sub(r'\D', '', f['modifiedTime']))[:8]


def chuyen_webp(du_lieu, dich):
    im = Image.open(io.BytesIO(du_lieu))
    im = ImageOps.exif_transpose(im)
    co_nen_trong = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
    im = im.convert('RGBA' if co_nen_trong else 'RGB')
    im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    dich.parent.mkdir(parents=True, exist_ok=True)
    im.save(dich, 'WEBP', quality=QUALITY, method=6)


def main():
    key, goc = os.environ.get('GOOGLE_SA_KEY', '').strip(), os.environ.get('DRIVE_FOLDER_ID', '').strip()
    if not key or not goc:
        print('::notice::Chưa cài GOOGLE_SA_KEY / DRIVE_FOLDER_ID: bỏ qua đồng bộ ảnh.')
        return 0
    cred = service_account.Credentials.from_service_account_info(
        json.loads(key), scopes=['https://www.googleapis.com/auth/drive.readonly'])
    s = AuthorizedSession(cred)

    cu = json.loads(MANIFEST.read_text('utf-8')) if MANIFEST.exists() else {}
    cu = {n: dict(cu.get(n, {})) for n in ('mon', 'tiec')}
    moi = {'mon': {}, 'tiec': {}}

    tim, loi = quet(s, goc)
    them = sua = 0
    for (nhom, ma), f in sorted(tim.items()):
        v = phien_ban(f)
        dich = ROOT / nhom / f'{ma}.webp'
        if cu[nhom].get(ma) == v and dich.exists():
            moi[nhom][ma] = v
            continue
        try:
            r = s.get(f'{API}/{f["id"]}', params={'alt': 'media', 'supportsAllDrives': 'true'})
            r.raise_for_status()
            chuyen_webp(r.content, dich)
        except Exception as e:  # ảnh lỗi không làm hỏng cả lượt đồng bộ
            loi.append(f'Không đọc được ảnh {f["name"]}: {e}')
            if ma in cu[nhom] and dich.exists():
                moi[nhom][ma] = cu[nhom][ma]   # giữ ảnh cũ trên web
            continue
        moi[nhom][ma] = v
        if ma in cu[nhom]:
            sua += 1
        else:
            them += 1
        print(f'{"Cập nhật" if ma in cu[nhom] else "Thêm"}: {nhom}/{ma}.webp')

    go = 0
    for nhom in ('mon', 'tiec'):
        for ma in set(cu[nhom]) - set(moi[nhom]):
            (ROOT / nhom / f'{ma}.webp').unlink(missing_ok=True)
            go += 1
            print(f'Gỡ: {nhom}/{ma}.webp')

    for dong in loi:
        print(f'::warning::{dong}')
    if moi != cu or not MANIFEST.exists():
        MANIFEST.write_text(json.dumps({k: dict(sorted(v.items())) for k, v in moi.items()},
                                       ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(f'Xong: thêm {them}, cập nhật {sua}, gỡ {go}. Tổng {len(moi["mon"])} ảnh món, {len(moi["tiec"])} ảnh tiệc.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
