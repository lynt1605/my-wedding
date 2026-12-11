import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { coupleNames } from '../config';
import { resetDemo } from '../lib/demoStore';
import { downloadAll } from '../lib/download';
import { asset } from '../lib/paths';
import { store } from '../lib/store';
import { defaultSettings, type Moment, type Settings, type Status } from '../lib/types';
import { Shield, Up } from '../ui/icons';
import { Thumb } from '../ui/Thumb';

const TABS: [Status, string][] = [
  ['pending', 'Chờ duyệt'],
  ['approved', 'Đã duyệt'],
  ['rejected', 'Đã ẩn'],
];

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'vừa xong';
  if (m < 60) return `${m} phút trước`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} giờ trước` : new Date(iso).toLocaleDateString('vi-VN');
}

export default function Admin() {
  const [admin, setAdmin] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    store.currentAdmin().then(setAdmin).catch(() => setAdmin(null));
  }, []);
  if (admin === undefined) return <div className="admin-page"><p className="admin-loading">Đang tải…</p></div>;
  if (!admin) return <Login onDone={setAdmin} />;
  return <Dashboard onSignOut={() => store.signOut().then(() => setAdmin(null))} />;
}

function Login({ onDone }: { onDone: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await store.signIn(email.trim(), password);
      onDone(email.trim() || 'demo');
    } catch (err) {
      setError(err instanceof Error && err.message !== 'Invalid login credentials' ? err.message : 'Sai email hoặc mật khẩu.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="admin-page login-wrap">
      <form className="login" onSubmit={submit}>
        <span className="eyebrow">Bảng điều khiển · {coupleNames}</span>
        <h1 className="serif-title">Đăng nhập để duyệt</h1>
        {store.demo && <p className="hint">Chế độ demo: bấm Đăng nhập là vào được, không cần mật khẩu.</p>}
        <label className="label" htmlFor="a-email">Email</label>
        <input id="a-email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required={!store.demo} />
        <label className="label" htmlFor="a-pass">Mật khẩu</label>
        <input id="a-pass" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required={!store.demo} />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form>
    </div>
  );
}

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [list, setList] = useState<Moment[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [tab, setTab] = useState<Status>('pending');
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zipping, setZipping] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const [ms, st] = await Promise.all([store.listAll(), store.getSettings()]);
      setList(ms);
      setSettings(st);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không tải được dữ liệu.');
    }
  }, []);

  useEffect(() => {
    void load();
    return store.subscribe(load);
  }, [load]);

  const say = (text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, id: Date.now() });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const run = async (fn: () => Promise<void>, msg: string) => {
    try {
      await fn();
      say(msg);
      await load();
    } catch (e) {
      say(e instanceof Error ? `Lỗi: ${e.message}` : 'Có lỗi, thử lại nhé.');
    }
  };

  const count = (s: Status) => list.filter((m) => m.status === s).length;
  const items = list.filter((m) => m.status === tab);
  const approved = useMemo(
    () => list.filter((m) => m.status === 'approved' && m.show_on_screen).sort((a, b) => (a.approved_at ?? '').localeCompare(b.approved_at ?? '')),
    [list],
  );
  const nextUp = settings.play_next ? approved.find((m) => m.id === settings.play_next) : undefined;
  const latest = approved[approved.length - 1];

  const approveAll = () => {
    const ids = list.filter((m) => m.status === 'pending' && !m.flagged).map((m) => m.id);
    void run(() => store.setManyStatus(ids, 'approved'), `Đã duyệt ${ids.length} khoảnh khắc, bỏ qua mục cần xem kỹ`);
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <span className="eyebrow">Bảng điều khiển · {coupleNames}</span>
          <h1 className="serif-title">Duyệt khoảnh khắc</h1>
        </div>
        <div className="admin-tools">
          <button
            type="button"
            className="pill"
            aria-pressed={settings.auto_approve}
            onClick={() => run(() => store.updateSettings({ auto_approve: !settings.auto_approve }), settings.auto_approve ? 'Đã tắt tự động duyệt' : 'Ảnh mới sẽ lên LED ngay, không cần duyệt')}
          >
            <span className={`switch${settings.auto_approve ? ' on' : ''}`}><span /></span>
            Tự động duyệt
          </button>
          <span className="pill soft"><Shield /> Lọc từ ngữ nhạy cảm: Bật</span>
          <button type="button" className="pill" onClick={onSignOut}>Đăng xuất</button>
        </div>
      </header>

      {error && <p className="error admin-error" role="alert">{error}</p>}

      <div className="admin-body">
        <main className="admin-main">
          <div className="admin-bar">
            <nav className="tabs" aria-label="Lọc theo trạng thái">
              {TABS.map(([key, label]) => (
                <button key={key} type="button" className={`tab${tab === key ? ' on' : ''}`} aria-pressed={tab === key} onClick={() => setTab(key)}>
                  {label}
                  <span className="badge">{count(key)}</span>
                </button>
              ))}
            </nav>
            {tab === 'pending' && count('pending') > 0 && (
              <button type="button" className="btn-primary slim" onClick={approveAll}>Duyệt tất cả ({count('pending')})</button>
            )}
          </div>

          {items.length === 0 && <div className="empty">Không có khoảnh khắc nào ở mục này.</div>}

          <div className="cards">
            {items.map((m) => (
              <article key={m.id} className={`card${m.flagged ? ' flagged' : ''}`}>
                <div className="card-photo">
                  <Thumb path={m.photo_paths[0]} alt={`Ảnh của ${m.guest_name}`} />
                  <span className="tag dark">{m.photo_paths.length} ảnh</span>
                  {m.flagged && <span className="tag red">Cần xem kỹ</span>}
                  {!m.show_on_screen && <span className="tag dark bottom">Khách không muốn lên LED</span>}
                </div>
                {m.photo_paths.length > 1 && (
                  <div className="card-strip">
                    {m.photo_paths.slice(1, 5).map((p) => (
                      <Thumb key={p} path={p} />
                    ))}
                  </div>
                )}
                <div className="card-body">
                  <div className="card-head">
                    <strong>{m.guest_name}</strong>
                    <span className="muted small">{ago(m.created_at)}</span>
                  </div>
                  {m.relation && <span className="muted small">{m.relation}</span>}
                  {m.wish && <p className="card-wish">“{m.wish}”</p>}
                  <div className="card-actions">
                    {m.status === 'pending' && (
                      <>
                        <button type="button" className="btn-secondary slim" onClick={() => run(() => store.setStatus(m.id, 'rejected'), `Đã ẩn khoảnh khắc của ${m.guest_name}`)}>Từ chối</button>
                        <button type="button" className="btn-primary slim" onClick={() => run(() => store.setStatus(m.id, 'approved'), `Đã đưa ảnh của ${m.guest_name} vào hàng chờ LED`)}>Duyệt</button>
                      </>
                    )}
                    {m.status === 'approved' && (
                      <>
                        <button type="button" className="btn-secondary slim" onClick={() => run(() => store.setStatus(m.id, 'rejected'), `Đã ẩn khoảnh khắc của ${m.guest_name}`)}>Ẩn khỏi LED</button>
                        <button type="button" className="btn-primary slim" disabled={!m.show_on_screen} onClick={() => run(() => store.updateSettings({ play_next: m.id, play_next_at: new Date().toISOString() }), `${m.guest_name} sẽ được chiếu tiếp theo`)}>Chiếu tiếp</button>
                      </>
                    )}
                    {m.status === 'rejected' && (
                      <>
                        <button type="button" className="btn-secondary slim" onClick={() => run(() => store.setStatus(m.id, 'pending'), `Đã đưa ${m.guest_name} về chờ duyệt`)}>Về chờ duyệt</button>
                        <button type="button" className="btn-primary slim" onClick={() => run(() => store.setStatus(m.id, 'approved'), `Đã đưa ảnh của ${m.guest_name} vào hàng chờ LED`)}>Duyệt</button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>

        <aside className="admin-side">
          <section className="led-control">
            <div className="led-control-head">
              <h2>Điều khiển màn LED</h2>
              <span className="live"><span className={`dot${settings.paused ? ' paused' : ''}`} />{settings.show_welcome ? 'Màn chờ' : settings.paused ? 'Tạm dừng' : 'Đang phát'}</span>
            </div>
            <div className="led-preview">
              {(nextUp ?? latest) ? (
                <>
                  <Thumb path={(nextUp ?? latest)!.photo_paths[0]} />
                  <div className="led-preview-text">
                    <span className="small">{nextUp ? 'Chiếu tiếp theo' : 'Mới duyệt gần nhất'}</span>
                    <strong>{(nextUp ?? latest)!.guest_name}</strong>
                  </div>
                </>
              ) : (
                <span className="led-preview-empty">Chưa có ảnh nào được duyệt. LED đang hiện màn chờ và ảnh cưới.</span>
              )}
            </div>
            <div className="led-buttons">
              <button type="button" onClick={() => run(() => store.updateSettings({ paused: !settings.paused }), settings.paused ? 'LED phát tiếp' : 'Đã tạm dừng LED')}>{settings.paused ? 'Phát tiếp' : 'Tạm dừng'}</button>
              <button type="button" onClick={() => run(() => store.updateSettings({ skip_counter: settings.skip_counter + 1 }), 'Đã chuyển cảnh tiếp theo')}>Bỏ qua</button>
              <button type="button" aria-pressed={settings.show_welcome} onClick={() => run(() => store.updateSettings({ show_welcome: !settings.show_welcome }), settings.show_welcome ? 'LED quay lại trình chiếu' : 'LED đang hiện màn chờ QR')}>{settings.show_welcome ? 'Tắt màn chờ' : 'Màn chờ'}</button>
            </div>
            <a className="led-open" href={asset('/led')} target="_blank" rel="noreferrer">Mở màn LED trong tab mới</a>
          </section>

          <section className="queue">
            <div className="queue-head">
              <h2>Đang trình chiếu</h2>
              <span className="muted small">{approved.length} khoảnh khắc</span>
            </div>
            {approved.length === 0 && <p className="muted small">Chưa có ảnh nào được duyệt.</p>}
            <ol>
              {[...approved].reverse().slice(0, 30).map((m) => (
                <li key={m.id}>
                  <Thumb path={m.photo_paths[0]} />
                  <span className="queue-text">
                    <strong>{m.guest_name}</strong>
                    <span>{m.wish || 'Không có lời chúc'}</span>
                  </span>
                  <button type="button" className="icon-btn" aria-label={`Chiếu ${m.guest_name} tiếp theo`} onClick={() => run(() => store.updateSettings({ play_next: m.id, play_next_at: new Date().toISOString() }), `${m.guest_name} sẽ được chiếu tiếp theo`)}><Up /></button>
                </li>
              ))}
            </ol>
          </section>
          <section className="queue">
            <div className="queue-head">
              <h2>Lưu giữ sau đám cưới</h2>
            </div>
            <p className="muted small">Tải toàn bộ ảnh gốc (trừ mục đã ẩn) kèm file lời chúc về máy, rồi lưu vào Google Drive hay ổ cứng cho chắc.</p>
            <button
              type="button"
              className="btn-secondary slim"
              disabled={!!zipping}
              onClick={async () => {
                const keep = list.filter((m) => m.status !== 'rejected');
                try {
                  await downloadAll(keep, (d, t) => setZipping(`Đang tải ${d}/${t} ảnh…`));
                  say('Đã tải xong file .zip');
                } finally {
                  setZipping(null);
                }
              }}
            >
              {zipping ?? `Tải tất cả ảnh (.zip)`}
            </button>
          </section>
          {store.demo && (
            <button type="button" className="btn-secondary slim" onClick={() => { resetDemo(); window.location.reload(); }}>Đặt lại dữ liệu demo</button>
          )}
        </aside>
      </div>

      {toast && <div key={toast.id} className="toast" role="status">{toast.text}</div>}
    </div>
  );
}
