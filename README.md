# Đám cưới: chia sẻ khoảnh khắc

Khách quét QR để gửi ảnh và lời chúc. Cô dâu chú rể (hoặc MC) duyệt, rồi ảnh hiện trên màn hình LED ở tiệc: mỗi khoảnh khắc là một chấm sáng bung ra thành ảnh rồi mờ dần, xen kẽ ảnh pre-wedding.

**Hoàn toàn miễn phí:** web chạy trên GitHub Pages, dữ liệu và ảnh lưu ở gói Free của Supabase. Không cần thẻ tín dụng.

| Đường dẫn | Dùng cho |
| --- | --- |
| `/chia-se` | Khách mời (mở bằng QR trên điện thoại) |
| `/led` | Màn hình LED, 16:9. Nhấp đúp để toàn màn hình |
| `/led/cho` | Chỉ hiện màn chờ với mã QR |
| `/duyet` | Duyệt ảnh, điều khiển LED, tải toàn bộ ảnh (cần đăng nhập) |
| `/qr` | In thẻ QR đặt bàn tiệc (4 thẻ A6 trên một tờ A4) |
| `/kiem-tra` | Tự kiểm tra cài đặt đã đúng chưa |

## Cài đặt (khoảng 15 phút, làm một lần)

### Bước 1. Tạo Supabase miễn phí

1. Đăng ký tại [supabase.com](https://supabase.com) (đăng nhập bằng GitHub cho nhanh), bấm **New project**, chọn region **Southeast Asia (Singapore)** cho nhanh ở Việt Nam. Ghi lại mật khẩu database.
2. Vào **SQL Editor > New query**, dán toàn bộ nội dung file [`supabase/migrations/001_moments.sql`](supabase/migrations/001_moments.sql), bấm **Run**.
3. Vào **Authentication > Users > Add user > Create new user**, tạo tài khoản (email + mật khẩu) cho từng người sẽ duyệt ảnh. Tích **Auto Confirm User**.
4. Quay lại SQL Editor, chạy lệnh sau với email vừa tạo (mỗi người một dòng):
   ```sql
   insert into public.admins (email) values ('email-cua-ban@gmail.com');
   ```
5. Vào **Authentication > Sign In / Providers**, tắt **Allow new users to sign up** để người lạ không tự tạo tài khoản được.
6. Vào **Project Settings > API** (hoặc **Data API**), chép **Project URL** và khoá **anon public**.

### Bước 2. Cá nhân hoá

- Sửa tên cô dâu chú rể, ngày cưới, địa điểm, chú thích ảnh, số giây mỗi cảnh trong [`src/config.ts`](src/config.ts).
- Đặt 6 ảnh pre-wedding vào [`public/prewedding/`](public/prewedding/README.md) với tên `1.jpg` đến `6.jpg`.

Có thể sửa ngay trên GitHub: mở file, bấm biểu tượng bút chì, sửa rồi **Commit changes**. Upload ảnh: vào thư mục `public/prewedding`, chọn **Add file > Upload files**.

### Bước 3. Đưa lên mạng bằng GitHub Pages

1. Trong repo GitHub: **Settings > Secrets and variables > Actions > New repository secret**, tạo 2 secret:
   - `VITE_SUPABASE_URL`: Project URL ở bước 1.6
   - `VITE_SUPABASE_ANON_KEY`: khoá anon public ở bước 1.6
2. **Settings > Pages > Build and deployment > Source**: chọn **GitHub Actions**.
3. Vào tab **Actions**, chọn **Deploy lên GitHub Pages > Run workflow** (về sau cứ sửa code trên `main` là tự deploy).
4. Sau 1 đến 2 phút, web chạy tại `https://<tên-github>.github.io/my-wedding/`. Mở `/kiem-tra` để xem mọi thứ đã xanh chưa.

Muốn tên miền riêng (ví dụ `cuoi.ten.vn`): thêm file `public/CNAME` chứa tên miền, rồi trỏ DNS theo [hướng dẫn của GitHub](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site). Web sẽ tự chuyển sang chạy ở gốc tên miền.

## Xem thử trên máy (chế độ demo)

```bash
npm install
npm run dev
```

Chưa cấu hình Supabase thì app tự chạy **chế độ demo** với dữ liệu mẫu lưu trong trình duyệt. Mở `/chia-se`, `/duyet` và `/led` ở ba tab để thấy chúng cập nhật cùng nhau. Thêm `?demo` vào link để ép chạy demo kể cả khi đã nối Supabase.

## Ngày cưới

- **Màn LED:** mở `…/led` bằng Chrome trên máy nối với LED, nhấp đúp để toàn màn hình. Màn hình không tự tắt, chuột tự ẩn. Nếu mạng chập chờn, màn LED tự thử lại mỗi 20 giây.
- **QR:** in thẻ ở `…/qr` để đặt bàn tiệc. Màn LED cũng luôn hiện mã QR.
- **Người duyệt:** mở `…/duyet` trên điện thoại hoặc laptop. Lúc đông khách có thể bật **Tự động duyệt**. Lời chúc có từ nhạy cảm vẫn bị giữ lại để xem kỹ.
- **Màn chờ** chuyển LED sang màn QR (ví dụ lúc làm lễ). **Chiếu tiếp** đưa một ảnh lên ngay lượt sau. **Tạm dừng** và **Bỏ qua** dùng như tên gọi.
- **Sau tiệc:** bấm **Tải tất cả ảnh (.zip)** ở trang duyệt để lưu toàn bộ ảnh gốc kèm file lời chúc.

## Giới hạn gói miễn phí

Theo gói Free của Supabase tại thời điểm viết: 1 GB lưu file, 5 GB băng thông mỗi tháng, 500 MB database, và project tự tạm ngưng sau 7 ngày không có truy cập. App đã được tối ưu cho các giới hạn này:

- Ảnh được nén ngay trên điện thoại khách: khoảng 1600px, chừng 0,5 MB một ảnh, kèm một ảnh thu nhỏ 480px cho trang duyệt. 1 GB đủ cho khoảng **1.500 đến 2.000 ảnh**.
- Màn LED chỉ tải mỗi ảnh một lần rồi dùng lại từ bộ nhớ trình duyệt. Trang duyệt chỉ tải ảnh thu nhỏ.
- Workflow **Giữ Supabase hoạt động** tự gọi vào database 2 lần mỗi tuần để project không bị tạm ngưng trước ngày cưới. Nếu project đã bị ngưng, vào trang Supabase bấm **Restore project**.
- GitHub Pages miễn phí cho repo public. Lưu ý: code (kể cả `src/config.ts`) xem được công khai. Khoá Supabase anon được thiết kế để công khai, quyền truy cập đã được khoá bằng phân quyền trong database.

## Cách hoạt động (cho người sửa code)

- React + Vite + TypeScript. Logic thứ tự trình chiếu ở `src/lib/playlist.ts` (có test: `npm test`).
- Phân quyền nằm ở database (RLS): khách chỉ gửi được và chỉ xem ảnh đã duyệt, không tự duyệt được. Chỉ email trong bảng `admins` mới duyệt hay điều khiển LED. Trigger tự gắn cờ từ nhạy cảm (bảng `banned_words`, thêm bớt được) và tự duyệt khi bật.
- Màn LED nhận cập nhật tức thì qua Supabase Realtime.
- Thứ tự chiếu: ảnh được bấm "Chiếu tiếp", rồi ảnh mới duyệt chưa chiếu, sau đó xoay vòng ảnh ít được chiếu nhất. Cứ 2 khoảnh khắc lại chen 1 cảnh ảnh cưới. Khoảnh khắc nhiều ảnh được chiếu tối đa 3 ảnh mỗi lượt.
- CI (`.github/workflows/ci.yml`) chạy test và build cho mọi pull request.

## Thiệp cưới

- `public/thiep/index.html`: thiệp online, mở tại `/thiep/`. Sửa thông tin trong khối `window.WEDDING` ở đầu file. Thay ảnh trong `public/thiep/anh-mau/` bằng ảnh pre-wedding thật (giữ tên file). Gửi mỗi khách một link riêng có tên, ví dụ `/thiep/?khach=anh%20Minh%20v%C3%A0%20ch%E1%BB%8B%20Lan`: thiệp sẽ gọi khách bằng đúng tên này ở màn mở thiệp, thiệp mời và các lời nhắn.
- `public/thiep-in/index.html`: thiệp in khổ 127 x 178 mm, tràn lề 3 mm, 3 trang (mặt trước, mặt sau báo hỷ, thiệp mời dự tiệc). Sửa khối `window.CARD`, mở `/thiep-in/` rồi bấm "In / Lưu PDF".
- Bảng màu đang dùng: số 4 (Cỏ non & Hồng đất). 6 bảng trong `public/thiep/bang-mau.js`, so sánh tại `/thiep/so-sanh-mau.html`. Chọn bằng `theme` trong cấu hình mỗi thiệp, hoặc thêm `?mau=2` vào link để xem thử.
- Phần chuyện tình (`story`), lời hứa (`vows`) và lời giới thiệu cô dâu chú rể là nội dung mẫu, sửa trong `window.WEDDING`.
- Mục xác nhận tham dự trên thiệp online hiện chỉ lưu trên máy khách (bản thiết kế), chưa gửi về cơ sở dữ liệu.
