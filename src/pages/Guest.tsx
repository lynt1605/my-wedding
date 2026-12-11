import imageCompression from 'browser-image-compression';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { coupleNames, limits, relations, wedding } from '../config';
import { store } from '../lib/store';
import type { Moment } from '../lib/types';
import { Thumb } from '../ui/Thumb';
import { Camera, Check, Close, Plus, Rings, Send } from '../ui/icons';

const NAME_KEY = 'wedding-guest-name';

// Nén trên điện thoại để tiết kiệm 4G của khách và dung lượng gói Supabase miễn phí:
// ảnh chiếu LED khoảng 1600px (~500 KB) và ảnh thu nhỏ 480px (~40 KB) cho trang duyệt.
async function compress(file: File): Promise<{ full: Blob; thumb: Blob }> {
  const base = { useWebWorker: false, fileType: 'image/jpeg' } as const;
  const full = await imageCompression(file, { ...base, maxSizeMB: 0.6, maxWidthOrHeight: 1600, initialQuality: 0.82 });
  const thumb = await imageCompression(full as File, { ...base, maxSizeMB: 0.06, maxWidthOrHeight: 480, initialQuality: 0.75 });
  return { full, thumb };
}

export default function Guest() {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const [relation, setRelation] = useState<string | null>(null);
  const [wish, setWish] = useState('');
  const [show, setShow] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    setFiles((cur) => [...cur, ...imgs].slice(0, limits.maxPhotos));
    setError(imgs.length < list.length ? 'Hiện chỉ nhận ảnh, video đã được bỏ qua.' : null);
  };

  const submit = async () => {
    setError(null);
    if (!files.length) return setError('Bạn hãy chọn ít nhất một ảnh nhé.');
    if (!name.trim()) return setError('Bạn hãy nhập tên để cô dâu chú rể biết ai gửi nhé.');
    try {
      setBusy('Đang chuẩn bị ảnh…');
      const blobs: Blob[] = [];
      const thumbs: Blob[] = [];
      for (let i = 0; i < files.length; i++) {
        setBusy(`Đang chuẩn bị ảnh ${i + 1}/${files.length}…`);
        const c = await compress(files[i]);
        blobs.push(c.full);
        thumbs.push(c.thumb);
      }
      localStorage.setItem(NAME_KEY, name.trim());
      await store.submit(
        { guest_name: name.trim(), relation, wish: wish.trim(), show_on_screen: show, files: blobs, thumbs },
        (d, t) => setBusy(`Đang gửi ảnh ${d}/${t}…`),
      );
      setDone(true);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gửi chưa được, bạn thử lại nhé.');
    } finally {
      setBusy(null);
    }
  };

  const again = () => {
    setFiles([]);
    setWish('');
    setDone(false);
  };

  if (done) return <Thanks onAgain={again} />;

  return (
    <div className="phone-page">
      <header className="phone-header">
        <Rings />
        <p className="eyebrow">Chia sẻ khoảnh khắc</p>
        <h1 className="serif-title">{coupleNames}</h1>
        <p className="muted">{wedding.date} · {wedding.venue}</p>
      </header>

      <main className="guest-form">
        <label className="dropzone">
          <span className="dropzone-icon"><Camera /></span>
          <span className="dropzone-title">Chụp hoặc chọn ảnh</span>
          <span className="muted small">Tối đa {limits.maxPhotos} ảnh</span>
          <input ref={input} type="file" accept="image/*" multiple className="visually-hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        </label>

        {files.length > 0 && (
          <div className="field">
            <p className="label">Đã chọn {files.length} ảnh</p>
            <div className="thumbs">
              {previews.map((u, i) => (
                <div className="thumb" key={u}>
                  <img src={u} alt={`Ảnh ${i + 1}`} />
                  <button type="button" className="thumb-remove" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => setFiles((cur) => cur.filter((_, k) => k !== i))}><Close /></button>
                </div>
              ))}
              {files.length < limits.maxPhotos && (
                <button type="button" className="thumb-add" aria-label="Thêm ảnh" onClick={() => input.current?.click()}><Plus /></button>
              )}
            </div>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="g-name">Tên của bạn</label>
          <input id="g-name" className="input" type="text" placeholder="Ví dụ: Thu Hà" maxLength={limits.nameLength} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>

        <div className="field">
          <p className="label">Bạn là</p>
          <div className="chips">
            {relations.map((r) => (
              <button key={r} type="button" className={`chip${relation === r ? ' on' : ''}`} aria-pressed={relation === r} onClick={() => setRelation(relation === r ? null : r)}>{r}</button>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="g-wish">Lời chúc gửi cô dâu chú rể</label>
          <textarea id="g-wish" className="input" rows={4} maxLength={limits.wishLength} placeholder="Viết vài lời chúc, sẽ hiện kèm ảnh trên màn hình lớn…" value={wish} onChange={(e) => setWish(e.target.value)} />
          <p className="counter">{wish.length}/{limits.wishLength}</p>
        </div>

        <label className="check">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Cho phép hiển thị ảnh lên màn hình LED
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button type="button" className="btn-primary" disabled={!!busy} onClick={submit}>
          {busy ?? (<><Send /> Gửi lên màn hình</>)}
        </button>
        <p className="muted small center">Ảnh sẽ được cô dâu chú rể duyệt trước khi trình chiếu.</p>
      </main>
    </div>
  );
}

function Thanks({ onAgain }: { onAgain: () => void }) {
  const [latest, setLatest] = useState<Moment[]>([]);
  useEffect(() => {
    const load = () => store.listApproved().then((ms) => setLatest(ms.slice(-4).reverse())).catch(() => {});
    load();
    return store.subscribe(load);
  }, []);

  return (
    <div className="phone-page">
      <section className="thanks">
        <span className="thanks-badge"><Check /></span>
        <h1 className="serif-title">Cảm ơn bạn!</h1>
        <p>Khoảnh khắc của bạn đã được gửi tới cô dâu chú rể và sẽ xuất hiện trên màn hình lớn sau khi được duyệt.</p>
      </section>
      <div className="thanks-actions">
        <button type="button" className="btn-primary" onClick={onAgain}><Plus color="#FBF8F2" size={20} /> Gửi thêm khoảnh khắc</button>
        <Link className="btn-secondary" to="/">Xem lại thiệp cưới</Link>
      </div>
      {latest.length > 0 && (
        <section className="latest">
          <div className="latest-head">
            <h2 className="serif-sub">Khoảnh khắc mới nhất</h2>
            <span className="muted small">Từ khách mời</span>
          </div>
          <div className="latest-grid">
            {latest.map((m) => (
              <figure key={m.id}>
                <Thumb path={m.photo_paths[0]} alt={`Ảnh của ${m.guest_name}`} />
                <figcaption>{m.guest_name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
