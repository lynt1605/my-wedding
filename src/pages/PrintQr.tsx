import { QRCodeSVG } from 'qrcode.react';
import { coupleNames, wedding } from '../config';
import { absolute } from '../lib/paths';
import { Rings } from '../ui/icons';

// Trang in thẻ QR đặt ở bàn tiệc: 4 thẻ A6 trên một tờ A4.
export default function PrintQr() {
  const url = absolute('/chia-se');
  const link = wedding.shortLink || url.replace(/^https?:\/\//, '');
  return (
    <div className="print-page">
      <div className="print-bar">
        <div>
          <h1>Thẻ QR đặt bàn tiệc</h1>
          <p>4 thẻ A6 trên một tờ A4. Khi in, chọn khổ A4, lề "Không", bật "In hình nền".</p>
        </div>
        <button type="button" className="btn-primary slim" onClick={() => window.print()}>In thẻ</button>
      </div>
      <div className="sheet">
        {[0, 1, 2, 3].map((k) => (
          <section className="qr-card" key={k}>
            <Rings color="#9C6B47" w={48} />
            <span className="qr-card-eyebrow">Chia sẻ khoảnh khắc</span>
            <h2>{coupleNames}</h2>
            <div className="qr-card-code"><QRCodeSVG value={url} size={210} bgColor="#FFFDF9" fgColor="#4A3A2E" level="M" /></div>
            <p className="qr-card-lead">Quét mã để gửi ảnh và lời chúc,<br />ảnh của bạn sẽ hiện trên màn hình lớn</p>
            <span className="qr-card-link">{link}</span>
          </section>
        ))}
      </div>
    </div>
  );
}
