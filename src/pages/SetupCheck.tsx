import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { prewedding } from '../config';
import { store } from '../lib/store';

type Row = { label: string; ok: boolean | null; detail: string };

function imageOk(src: string) {
  return new Promise<boolean>((res) => {
    const i = new Image();
    i.onload = () => res(true);
    i.onerror = () => res(false);
    i.src = src;
  });
}

// Trang tự kiểm tra cài đặt, dành cho người không rành kỹ thuật.
export default function SetupCheck() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    (async () => {
      const out: Row[] = [];
      out.push(
        store.demo
          ? { label: 'Kết nối Supabase', ok: false, detail: 'Chưa có VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY nên đang chạy chế độ demo. Xem README, bước 3.' }
          : { label: 'Kết nối Supabase', ok: true, detail: 'Đã có địa chỉ và khoá Supabase.' },
      );
      if (!store.demo) {
        try {
          await store.getSettings();
          const ms = await store.listApproved();
          out.push({ label: 'Cơ sở dữ liệu', ok: true, detail: `Đã chạy file SQL. Đang có ${ms.length} khoảnh khắc được duyệt.` });
        } catch (e) {
          out.push({ label: 'Cơ sở dữ liệu', ok: false, detail: `Chưa đọc được bảng dữ liệu, có thể chưa chạy file supabase/migrations/001_moments.sql (${e instanceof Error ? e.message : e}).` });
        }
      }
      const singles = await Promise.all(prewedding.singles.map((s) => imageOk(s.src)));
      const collage = await Promise.all(prewedding.collage.map((s) => imageOk(s)));
      const n = singles.filter(Boolean).length;
      out.push({
        label: 'Ảnh pre-wedding',
        ok: n > 0 || collage.every(Boolean),
        detail: `${n}/${singles.length} ảnh toàn màn hình, collage ${collage.every(Boolean) ? 'đủ 3 ảnh' : `thiếu ${collage.filter((v) => !v).length} ảnh`}. Đặt ảnh vào public/prewedding/.`,
      });
      setRows(out);
    })();
  }, []);

  return (
    <div className="phone-page">
      <header className="phone-header">
        <h1 className="serif-title">Kiểm tra cài đặt</h1>
      </header>
      <main className="check-list">
        {rows.length === 0 && <p className="muted">Đang kiểm tra…</p>}
        {rows.map((r) => (
          <div key={r.label} className={`check-row ${r.ok ? 'ok' : 'bad'}`}>
            <span className="check-mark" aria-hidden="true">{r.ok ? '✓' : '!'}</span>
            <div>
              <strong>{r.label}</strong>
              <p>{r.detail}</p>
            </div>
          </div>
        ))}
        <p className="muted small">Đăng nhập người duyệt thì thử ở <Link to="/duyet">trang duyệt</Link>.</p>
      </main>
    </div>
  );
}
