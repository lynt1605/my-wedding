/** Đường dẫn gốc của site: "/" khi chạy local hoặc tên miền riêng, "/my-wedding" trên GitHub Pages. */
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** File trong thư mục public/, ví dụ asset('/prewedding/1.jpg'). */
export const asset = (path: string) => `${base}${path}`;

/** Link đầy đủ để in QR hoặc chia sẻ, ví dụ absolute('/chia-se'). */
export const absolute = (path: string) => `${window.location.origin}${base}${path}`;
