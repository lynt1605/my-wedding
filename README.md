# Đám cưới: chia sẻ khoảnh khắc

Khách quét QR để gửi ảnh và lời chúc. Cô dâu chú rể (hoặc MC) duyệt, rồi ảnh hiện trên màn hình LED ở tiệc: mỗi khoảnh khắc là một chấm sáng bung ra thành ảnh rồi mờ dần, xen kẽ ảnh pre-wedding.

| Đường dẫn | Dùng cho |
| --- | --- |
| `/chia-se` | Khách mời (mở bằng QR trên điện thoại) |
| `/led` | Màn hình LED, 16:9. Nhấp đúp để toàn màn hình |
| `/led/cho` | Chỉ hiện màn chờ với mã QR |
| `/duyet` | Trang duyệt và điều khiển LED (cần đăng nhập) |

## Xem thử ngay (chế độ demo)

```bash
npm install
npm run dev
```

Chưa cấu hình Supabase thì ứng dụng tự chạy **chế độ demo** với dữ liệu mẫu lưu trong trình duyệt. Mở `/chia-se`, `/duyet` và `/led` ở ba tab: gửi ảnh, duyệt rồi xem nó bung ra trên LED. Thêm `?demo` vào link để ép chạy demo kể cả khi đã nối Supabase.

## Cài đặt thật

### 1. Tạo Supabase (miễn phí)

1. Tạo project tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, dán toàn bộ `supabase/migrations/001_moments.sql` rồi bấm Run.
3. Vào **Authentication > Users > Add user**, tạo tài khoản (email và mật khẩu) cho người duyệt.
4. Trong SQL Editor, chạy lệnh sau với email vừa tạo (mỗi người duyệt một dòng):
   ```sql
   insert into public.admins (email) values ('email-cua-ban@gmail.com');
   ```
5. Vào **Authentication > Sign In / Providers**, tắt **Allow new users to sign up** để người lạ không tự tạo tài khoản được.
6. Vào **Project Settings > API**, chép `Project URL` và `anon public key`.

### 2. Cấu hình

Tạo file `.env` từ `.env.example` và điền hai giá trị trên. Sửa tên, ngày cưới, địa điểm, chú thích ảnh và thời gian mỗi cảnh trong `src/config.ts`. Đặt ảnh pre-wedding vào `public/prewedding/` (xem README trong thư mục đó).

### 3. Đưa lên mạng

Dùng Vercel hoặc Netlify: import repo này, thêm hai biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`, bấm Deploy. File `vercel.json` và `public/_redirects` đã lo phần đường dẫn.

## Ngày cưới

- Máy chiếu LED: mở `https://<tên-miền>/led` bằng Chrome, nhấp đúp để toàn màn hình. Màn hình sẽ không tự tắt, chuột tự ẩn.
- In mã QR trỏ tới `https://<tên-miền>/chia-se` để đặt ở bàn tiệc. Màn LED cũng tự hiện mã QR này.
- Người duyệt mở `/duyet` trên điện thoại hoặc laptop. Tiệc đông có thể bật **Tự động duyệt**: lời chúc chứa từ nhạy cảm vẫn được giữ lại để xem kỹ.
- Nút **Màn chờ** trên trang duyệt chuyển LED sang màn QR (ví dụ lúc làm lễ). **Chiếu tiếp** đưa một ảnh lên ngay lượt sau.

## Cách hoạt động

- Ảnh được nén ngay trên điện thoại khách (tối đa 2048px, khoảng 1 MB) trước khi gửi, để tiết kiệm 4G và dung lượng.
- Supabase lưu ảnh (bucket `moments`) và dữ liệu. Phân quyền ở mức cơ sở dữ liệu: khách chỉ gửi được và chỉ xem ảnh đã duyệt. Khách không tự duyệt được, và chỉ email trong bảng `admins` mới duyệt hay điều khiển LED.
- Màn LED nhận cập nhật tức thì qua Supabase Realtime, và cứ 20 giây tự làm mới để phòng mạng chập chờn.
- Thứ tự chiếu: ảnh được bấm "Chiếu tiếp", rồi tới ảnh mới duyệt chưa chiếu, sau đó xoay vòng ảnh ít được chiếu nhất. Cứ 2 khoảnh khắc lại chen 1 cảnh ảnh cưới. Logic nằm ở `src/lib/playlist.ts`, có test kèm theo (`npm test`).
