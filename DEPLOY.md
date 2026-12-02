# Đưa web VietBeyond lên vietbeyond.com (GitHub Pages)

Web là trang tĩnh, đăng miễn phí trên GitHub Pages. Tên miền vẫn quản lý ở Spaceship.
Các bước có dấu ⏸ là chủ tài khoản tự bấm.

## 0. Trước khi đăng

1. Mở `src/navigation.ts`, điền tên LLC đúng như trên giấy tờ vào dòng `const LLC_NAME = '';`
   (vd `const LLC_NAME = 'Example Trading LLC';`). Để trống thì chân trang chỉ ghi "VietBeyond™ · © 2026 VietBeyond."
2. ⏸ Tạo hộp thư **hello@vietbeyond.com** (Spacemail hoặc Zoho). Web đang ghi địa chỉ này ở nút "Get in touch".
3. (Không bắt buộc) Có ảnh thật của xưởng, sản phẩm thì gửi em để thêm vào trang.

## 1. ⏸ Tạo kho code trên GitHub

1. Vào github.com → **New repository**.
2. Tên: `vietbeyond-web` · chọn **Public** (bản GitHub miễn phí chỉ chạy Pages với kho công khai) · **không** tick tạo README.
3. Bấm **Create repository**.

## 2. Đẩy code lên

Mở PowerShell trong thư mục web (thư mục có file `package.json`), chạy lần lượt (thay `<tai-khoan>` bằng tên tài khoản GitHub):

```powershell
git init
git add .
git commit -m "VietBeyond website"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/vietbeyond-web.git
git push -u origin main
```

## 3. ⏸ Bật GitHub Pages

1. Trong kho vừa tạo: **Settings → Pages**.
2. Mục **Build and deployment → Source**: chọn **GitHub Actions**.
3. Mở tab **Actions**: quy trình "Deploy to GitHub Pages" tự chạy khoảng 1–2 phút, xong có dấu tích xanh.
4. Quay lại **Settings → Pages → Custom domain**: gõ `vietbeyond.com` → **Save**.

## 4. ⏸ Thêm bản ghi DNS ở Spaceship

Spaceship → Domains → vietbeyond.com → **DNS records**. Xóa các bản ghi A, AAAA, CNAME hoặc chuyển hướng (parking) đang có ở `@` và `www`, rồi thêm:

| Loại  | Host | Giá trị                 |
| ----- | ---- | ----------------------- |
| A     | @    | 185.199.108.153         |
| A     | @    | 185.199.109.153         |
| A     | @    | 185.199.110.153         |
| A     | @    | 185.199.111.153         |
| AAAA  | @    | 2606:50c0:8000::153     |
| AAAA  | @    | 2606:50c0:8001::153     |
| AAAA  | @    | 2606:50c0:8002::153     |
| AAAA  | @    | 2606:50c0:8003::153     |
| CNAME | www  | `<tai-khoan>.github.io` |

Không đụng tới bản ghi MX, TXT của hộp thư.

## 5. ⏸ Xác minh tên miền (nên làm, chống người khác chiếm tên miền trên GitHub)

1. Ảnh đại diện GitHub → **Settings → Pages → Add a domain** → nhập `vietbeyond.com`.
2. GitHub đưa một bản ghi TXT (tên dạng `_github-pages-challenge-<tai-khoan>`). Thêm bản ghi đó ở Spaceship.
3. Quay lại GitHub bấm **Verify**.

## 6. Bật HTTPS và kiểm tra

1. Chờ DNS chạy (vài phút tới 24 giờ). Ở **Settings → Pages**, tick **Enforce HTTPS** khi ô này bấm được.
2. Mở https://vietbeyond.com và https://www.vietbeyond.com trên máy tính và điện thoại.

## Sửa web về sau

Sửa nội dung (thường ở `src/pages/index.astro`) → chạy lại:

```powershell
git add .
git commit -m "Cap nhat noi dung"
git push
```

GitHub tự dựng và đăng lại sau khoảng 1–2 phút.
