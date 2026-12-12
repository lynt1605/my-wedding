import { asset } from './lib/paths';

// Thông tin đám cưới và cấu hình màn LED. Sửa trực tiếp ở đây.
export const wedding = {
  groom: '[Chú rể]',
  bride: '[Cô dâu]',
  date: '[Ngày cưới]',
  venue: '[Địa điểm]',
  /** Đường dẫn ngắn in dưới mã QR, ví dụ: cuoi.vn/chia-se. Để trống thì hiện link thật. */
  shortLink: '',
};

export const coupleNames = `${wedding.groom} & ${wedding.bride}`;

/** Ảnh pre-wedding: đặt file vào thư mục public/prewedding/ rồi khai báo ở đây. */
export const prewedding = {
  /** Ảnh ngang, chiếu toàn màn hình, kèm chú thích. */
  singles: [
    { src: asset('/prewedding/1.jpg'), caption: '[Lần đầu gặp nhau]' },
    { src: asset('/prewedding/2.jpg'), caption: '[Chuyến đi đầu tiên cùng nhau]' },
    { src: asset('/prewedding/3.jpg'), caption: '[Ngày cầu hôn]' },
  ],
  /** Ba ảnh cho cảnh collage polaroid: ảnh dọc, rồi hai ảnh ngang. */
  collage: [asset('/prewedding/4.jpg'), asset('/prewedding/5.jpg'), asset('/prewedding/6.jpg')],
  collageMessage: 'Cảm ơn mọi người đã đến chung vui cùng chúng mình',
};

export const led = {
  /** Số giây cho mỗi cảnh. */
  seconds: 7,
  /** Cứ bao nhiêu khoảnh khắc của khách thì chèn một cảnh ảnh cưới. 0 = không chèn. */
  coupleEvery: 2,
  /** Tim bay nhẹ phía sau. */
  hearts: true,
};

export const relations = ['Bạn cô dâu', 'Bạn chú rể', 'Gia đình', 'Đồng nghiệp'];

export const limits = { maxPhotos: 10, wishLength: 150, nameLength: 60 };
