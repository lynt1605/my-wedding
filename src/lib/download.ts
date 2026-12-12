import JSZip from 'jszip';
import { store } from './store';
import type { Moment } from './types';

const safe = (s: string) => s.normalize('NFC').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 40) || 'khach';

/** Gói toàn bộ ảnh gốc và lời chúc thành một file .zip để lưu giữ sau đám cưới. */
export async function downloadAll(moments: Moment[], onProgress: (done: number, total: number) => void) {
  const zip = new JSZip();
  const total = moments.reduce((n, m) => n + m.photo_paths.length, 0);
  let done = 0;
  const lines: string[] = [];
  for (const m of moments) {
    const name = safe(m.guest_name);
    const stamp = new Date(m.created_at).toLocaleString('vi-VN');
    lines.push(`${m.guest_name}${m.relation ? ` (${m.relation})` : ''} · ${stamp}\n${m.wish || '(không có lời chúc)'}\n`);
    for (let i = 0; i < m.photo_paths.length; i++) {
      try {
        const res = await fetch(store.photoUrl(m.photo_paths[i]));
        const blob = await res.blob();
        const ext = blob.type.includes('png') ? 'png' : blob.type.includes('svg') ? 'svg' : 'jpg';
        zip.file(`anh/${m.created_at.slice(0, 16).replace(/[:T]/g, '-')}_${name}_${i + 1}.${ext}`, blob);
      } catch {
        /* bỏ qua ảnh lỗi, tải tiếp ảnh khác */
      }
      onProgress(++done, total);
    }
  }
  zip.file('loi-chuc.txt', lines.join('\n'));
  const out = await zip.generateAsync({ type: 'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(out);
  a.download = 'khoanh-khac-dam-cuoi.zip';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
