import { QRCodeSVG } from 'qrcode.react';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { coupleNames, led, prewedding, wedding } from '../config';
import { Director, type CoupleKind, type Slide } from '../lib/playlist';
import { absolute } from '../lib/paths';
import { store } from '../lib/store';
import { defaultSettings, type Moment, type Settings } from '../lib/types';
import { Heart, Quote, Rings, Spark } from '../ui/icons';

const W = 1920;
const H = 1080;
const CARD_CX = 960;
const CARD_CY = 516;

const guestUrl = () => absolute('/chia-se');

// Bầu trời chấm sáng: vị trí cố định để mỗi khoảnh khắc "thuộc về" một chấm.
const STARS = Array.from({ length: 44 }, (_, k) => {
  const size = 4 + ((k * 5) % 9);
  return {
    x: Math.round(60 + ((k * 263.7) % 1800)),
    y: Math.round(150 + ((k * 151.3) % 860)),
    size,
    light: k % 3 === 0,
    dur: 2.5 + (k % 5) * 0.7,
    delay: (k * 0.37) % 3,
  };
});

const HEARTS = Array.from({ length: 12 }, (_, k) => ({
  left: `${(k * 8.3 + 3) % 100}%`,
  size: 18 + ((k * 7) % 22),
  dur: 9 + ((k * 3) % 7),
  delay: k * 1.3,
}));

const SPARKS = Array.from({ length: 12 }, (_, k) => {
  const a = (k / 12) * Math.PI * 2;
  const d = 220 + (k % 3) * 110;
  return { size: 20 + (k % 4) * 10, dx: Math.round(Math.cos(a) * d * 1.4), dy: Math.round(Math.sin(a) * d), dur: 1.3 + (k % 3) * 0.3, delay: (k % 4) * 0.05 };
});

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function loadImage(src: string, timeout = 4000): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const t = window.setTimeout(() => resolve(false), timeout);
    img.onload = () => {
      window.clearTimeout(t);
      resolve(true);
    };
    img.onerror = () => {
      window.clearTimeout(t);
      resolve(false);
    };
    img.src = src;
  });
}

/** Ảnh pre-wedding thật, hoặc ảnh giữ chỗ khi đang chạy demo mà chưa có ảnh. */
const couple = { singles: prewedding.singles.map((s) => s.src), collage: [...prewedding.collage] };

function placeholder(label: string, w: number, h: number, tone: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${tone}"/><text x="50%" y="50%" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(w / 32)}" fill="#fffdf8" fill-opacity=".9">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function slideImages(s: Slide): string[] {
  if (s.kind === 'guest') return [store.photoUrl(s.moment.photo_paths[s.photo])];
  if (s.kind === 'single') return [couple.singles[s.index]];
  if (s.kind === 'collage') return couple.collage;
  return [];
}

/** Giữ khung 1920x1080 và thu phóng cho vừa mọi màn hình. */
function useScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return scale;
}

export default function Led({ welcomeOnly = false }: { welcomeOnly?: boolean }) {
  const scale = useScale();
  const [moments, setMoments] = useState<Moment[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [scenes, setScenes] = useState<CoupleKind[] | null>(null);
  const [slide, setSlide] = useState<Slide | null>(null);
  const [cursor, setCursor] = useState(true);

  const momentsRef = useRef(moments);
  momentsRef.current = moments;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const director = useRef<Director | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const lastSkip = useRef<number | null>(null);

  // Dữ liệu + realtime
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [ms, st] = await Promise.all([store.listApproved(), store.getSettings()]);
        if (!alive) return;
        if (lastSkip.current === null) lastSkip.current = st.skip_counter;
        setMoments(ms);
        setSettings(st);
      } catch {
        /* mất mạng: giữ dữ liệu cũ và thử lại ở lần sau */
      }
    };
    load();
    const off = store.subscribe(load);
    return () => {
      alive = false;
      off();
    };
  }, []);

  // Kiểm tra ảnh pre-wedding nào đã có
  useEffect(() => {
    (async () => {
      const list: CoupleKind[] = [];
      let singles = await Promise.all(couple.singles.map((src) => loadImage(src)));
      let collageOk = (await Promise.all(couple.collage.map((src) => loadImage(src)))).every(Boolean);
      if (store.demo) {
        const tones = ['#B89C82', '#A88E76', '#C2A88E'];
        singles = singles.map((ok, i) => {
          if (!ok) couple.singles[i] = placeholder(`Ảnh pre-wedding ${i + 1} (public/prewedding/${i + 1}.jpg)`, 1920, 1080, tones[i % 3]);
          return true;
        });
        if (!collageOk) {
          couple.collage = [placeholder('Pre-wedding 4 (dọc)', 520, 680, '#B89C82'), placeholder('Pre-wedding 5', 840, 600, '#C8B29A'), placeholder('Pre-wedding 6', 840, 600, '#A88E76')];
          collageOk = true;
        }
      }
      const ok = singles.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      // Xen kẽ: ảnh đơn, collage, ảnh đơn, ảnh đơn…
      ok.forEach((index, k) => {
        list.push({ kind: 'single', index });
        if (k === 0 && collageOk) list.push({ kind: 'collage' });
      });
      if (!ok.length && collageOk) list.push({ kind: 'collage' });
      setScenes(list);
    })();
  }, []);

  const advance = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (!director.current) return;
    const st = settingsRef.current;
    let next: Slide;
    if (welcomeOnly || st.show_welcome) next = { kind: 'welcome', key: `w${Date.now()}` };
    else next = director.current.next(momentsRef.current, st.play_next, st.play_next_at);
    await Promise.all(slideImages(next).map((src) => loadImage(src)));
    setSlide(next);
    if (!settingsRef.current.paused) timer.current = window.setTimeout(advance, led.seconds * 1000);
  }, [welcomeOnly]);

  // Bắt đầu khi đã biết ảnh pre-wedding nào có
  useEffect(() => {
    if (scenes === null) return;
    director.current = new Director({ coupleEvery: led.coupleEvery, coupleScenes: scenes });
    void advance();
    return () => window.clearTimeout(timer.current);
  }, [scenes, advance]);

  // Điều khiển từ trang duyệt: tạm dừng, bỏ qua, màn chờ
  useEffect(() => {
    if (!director.current) return;
    if (settings.paused) window.clearTimeout(timer.current);
    else void advance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.paused]);

  useEffect(() => {
    if (lastSkip.current === null) return;
    if (settings.skip_counter !== lastSkip.current && director.current) void advance();
    lastSkip.current = settings.skip_counter;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.skip_counter]);

  useEffect(() => {
    if (director.current && slide && settings.show_welcome !== (slide.kind === 'welcome')) void advance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.show_welcome]);

  // Màn hình không tắt, ẩn chuột khi đứng yên
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    let t: number | undefined;
    const move = () => {
      setCursor(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => setCursor(false), 2500);
    };
    move();
    window.addEventListener('mousemove', move);
    return () => {
      window.removeEventListener('mousemove', move);
      window.clearTimeout(t);
      void lock?.release();
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const isGuest = slide?.kind === 'guest';
  const stageStyle = { width: W, height: H, transform: `scale(${scale})` } as CSSProperties;

  return (
    <div className="led-viewport" style={{ cursor: cursor ? 'default' : 'none' }} onDoubleClick={toggleFullscreen}>
      <div className="led" style={stageStyle}>
        <Stars />
        {slide?.kind === 'guest' && <GuestScene key={slide.key} moment={slide.moment} photo={slide.photo} />}
        {slide?.kind === 'single' && <SingleScene key={slide.key} index={slide.index} />}
        {slide?.kind === 'collage' && <CollageScene key={slide.key} />}
        {slide?.kind === 'welcome' && <WelcomeScene key={slide.key} />}
        {led.hearts && <Hearts front={!isGuest && slide?.kind !== 'welcome'} />}
        {cursor && store.demo && <div className="led-demo-tag">Chế độ demo · nhấp đúp để toàn màn hình</div>}
      </div>
    </div>
  );
}

function Stars() {
  return (
    <div className="led-stars" aria-hidden="true">
      {STARS.map((s, k) => (
        <span
          key={k}
          className={s.light ? 'star light' : 'star'}
          style={{ left: s.x, top: s.y, width: s.size, height: s.size, margin: -s.size / 2, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  );
}

function Hearts({ front }: { front: boolean }) {
  return (
    <div className="led-hearts" style={{ zIndex: front ? 4 : 1 }} aria-hidden="true">
      {HEARTS.map((h, k) => (
        <span key={k} style={{ left: h.left, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s` }}>
          <Heart size={h.size} fill="#C9A27E" />
        </span>
      ))}
    </div>
  );
}

function GuestScene({ moment, photo }: { moment: Moment; photo: number }) {
  const sec = led.seconds;
  const star = STARS[hash(moment.id) % STARS.length];
  const t0 = sec * 0.11;
  const tText = sec * 0.24;
  const words = useMemo(() => (moment.wish || '').split(/\s+/).filter(Boolean), [moment.wish]);
  const origin = { left: star.x, top: star.y };
  const cardStyle = {
    '--dx': `${star.x - CARD_CX}px`,
    '--dy': `${star.y - CARD_CY}px`,
    animationDuration: `${sec}s`,
  } as CSSProperties;

  return (
    <div className="scene guest-scene">
      <header className="led-header">
        <Rings color="#9C6B47" w={64} />
        <h1>{coupleNames}</h1>
      </header>

      <div className="burst-ring" style={{ ...origin, animationDelay: `${t0}s` }} />
      <div className="burst-ring thin" style={{ ...origin, animationDelay: `${t0 + 0.15}s`, animationDuration: '1.7s' }} />
      <div className="burst-flash" style={{ ...origin, animationDelay: `${t0}s` }} />

      <div className="moment-card" style={cardStyle}>
        <div className="moment-photo">
          <img src={store.photoUrl(moment.photo_paths[photo])} alt={`Khoảnh khắc của ${moment.guest_name}`} />
          <div className="grade" />
          <div className="vignette" />
          {moment.photo_paths.length > 1 && <span className="photo-count">{photo + 1}/{moment.photo_paths.length}</span>}
        </div>
        <div className="moment-text">
          {words.length > 0 && <Quote />}
          {words.length > 0 && (
            <p className={`wish${words.length > 22 ? ' long' : ''}`}>
              {words.map((w, k) => (
                <span key={k} style={{ animationDelay: `${(tText + k * 0.08).toFixed(2)}s` }}>{w}</span>
              ))}
            </p>
          )}
          <div className="who" style={{ animationDelay: `${(tText + 0.2 + words.length * 0.08).toFixed(2)}s` }}>
            <span className="who-name">{moment.guest_name}</span>
            {moment.relation && <span className="who-rel">{moment.relation}</span>}
          </div>
        </div>
      </div>

      {SPARKS.map((s, k) => (
        <span
          key={k}
          className="spark"
          style={{ ...origin, margin: -s.size / 2, '--dx': `${s.dx}px`, '--dy': `${s.dy}px`, animationDuration: `${s.dur}s`, animationDelay: `${(t0 + s.delay).toFixed(2)}s` } as CSSProperties}
        >
          <Spark size={s.size} fill="#E3C39E" />
        </span>
      ))}

      <QrChip text="Quét để thắp thêm một chấm sáng" sub="Gửi ảnh và lời chúc lên màn hình này" />
    </div>
  );
}

function QrChip({ text, sub }: { text: string; sub: string }) {
  return (
    <div className="qr-chip">
      <div className="qr-box"><QRCodeSVG value={guestUrl()} size={104} bgColor="#FFFDF9" fgColor="#4A3A2E" /></div>
      <div className="qr-text">
        <span className="qr-title">{text}</span>
        <span className="qr-sub">{sub}</span>
      </div>
    </div>
  );
}

function SingleScene({ index }: { index: number }) {
  const s = prewedding.singles[index];
  return (
    <div className="scene single-scene">
      <div className="single-photo" style={{ animationDuration: `${led.seconds + 1}s` }}>
        <img src={couple.singles[index]} alt="" />
      </div>
      <div className="grade" />
      <div className="vignette" />
      <div className="single-shade" />
      <div className="single-text">
        <div>
          <span className="single-eyebrow">Câu chuyện của chúng mình</span>
          <span className="single-names">{coupleNames}</span>
          {s.caption && <span className="single-caption">{s.caption}</span>}
        </div>
        <div className="qr-chip small">
          <div className="qr-box"><QRCodeSVG value={guestUrl()} size={80} bgColor="#FFFDF9" fgColor="#4A3A2E" /></div>
          <span className="qr-title">Quét để gửi<br />khoảnh khắc</span>
        </div>
      </div>
    </div>
  );
}

function CollageScene() {
  const [a, b, c] = couple.collage;
  return (
    <div className="scene collage-scene">
      <figure className="polaroid big" style={{ '--r': '-4deg', animationDelay: '.2s' } as CSSProperties}>
        <img src={a} alt="" />
      </figure>
      <div className="collage-text">
        <Rings color="#9C6B47" w={90} />
        <span className="collage-names">{coupleNames}</span>
        <span className="collage-msg">{prewedding.collageMessage}</span>
        <span className="collage-date">{wedding.date}</span>
      </div>
      <div className="collage-col">
        <figure className="polaroid" style={{ '--r': '3deg', animationDelay: '.5s' } as CSSProperties}>
          <img src={b} alt="" />
        </figure>
        <figure className="polaroid" style={{ '--r': '-2deg', animationDelay: '.8s' } as CSSProperties}>
          <img src={c} alt="" />
        </figure>
      </div>
    </div>
  );
}

function WelcomeScene() {
  const link = wedding.shortLink || guestUrl().replace(/^https?:\/\//, '');
  return (
    <div className="scene welcome-scene">
      <div className="welcome-left">
        <div className="welcome-head">
          <span className="welcome-eyebrow">Chào mừng đến lễ cưới của</span>
          <h1>{coupleNames}</h1>
          <span className="welcome-meta">{wedding.date} · {wedding.venue}</span>
        </div>
        <p className="welcome-lead">Hãy cùng lưu giữ những khoảnh khắc hôm nay</p>
        <ol className="welcome-steps">
          <li><span>1</span>Quét mã QR bằng camera điện thoại</li>
          <li><span>2</span>Chụp hoặc chọn ảnh, viết lời chúc</li>
          <li><span>3</span>Ảnh của bạn xuất hiện trên màn hình này</li>
        </ol>
      </div>
      <div className="welcome-qr">
        <div className="welcome-qr-code"><QRCodeSVG value={guestUrl()} size={440} bgColor="#FFFDF9" fgColor="#4A3A2E" /></div>
        <span className="welcome-qr-title">Quét để gửi ảnh</span>
        <span className="welcome-qr-sub">hoặc vào {link}</span>
      </div>
    </div>
  );
}
