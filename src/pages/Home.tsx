import { Link } from 'react-router-dom';
import { coupleNames, wedding } from '../config';
import { store } from '../lib/store';
import { Rings } from '../ui/icons';
import { asset } from '../lib/paths';

// Trang tạm cho tới khi có thiệp cưới online: dẫn tới các phần của hệ thống.
export default function Home() {
  return (
    <div className="phone-page">
      <header className="phone-header">
        <Rings />
        <h1 className="serif-title">{coupleNames}</h1>
        <p className="muted">{wedding.date} · {wedding.venue}</p>
      </header>
      <main className="home-links">
        <a className="btn-primary" href={asset('/thiep/')}>Thiệp cưới online</a>
        <a className="btn-secondary" href={asset('/thiep-in/')}>Thiệp in (xuất PDF)</a>
        <Link className="btn-secondary" to="/chia-se">Gửi khoảnh khắc</Link>
        <Link className="btn-secondary" to="/led">Màn hình LED</Link>
        <Link className="btn-secondary" to="/led/cho">Màn chờ quét QR</Link>
        <Link className="btn-secondary" to="/duyet">Trang duyệt</Link>
        <Link className="btn-secondary" to="/qr">In thẻ QR đặt bàn</Link>
        <Link className="btn-secondary" to="/kiem-tra">Kiểm tra cài đặt</Link>
        {store.demo && <p className="hint">Đang chạy chế độ demo với dữ liệu mẫu. Mở các trang trên ở nhiều tab để xem chúng cập nhật cùng nhau.</p>}
      </main>
    </div>
  );
}
