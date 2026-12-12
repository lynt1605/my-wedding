import { defaultSettings, type Moment, type NewMoment, type Settings, type Status, type Store } from './types';

// Chế độ demo: dữ liệu mẫu lưu trong trình duyệt, đồng bộ giữa các tab (khách, LED, duyệt)
// để xem thử toàn bộ hệ thống khi chưa nối Supabase.

const KEY = 'wedding-demo-v1';
const BANNED = ['đm', 'vcl', 'địt', 'đéo', 'lồn', 'cặc', 'ngu', 'óc chó', '***'];
const TONES = ['#C8B29A', '#B89C82', '#D2BFA8', '#A88E76', '#C2A88E', '#B5A08A', '#CDB7A0', '#AD9580'];

interface DemoData {
  moments: Moment[];
  settings: Settings;
  photos: Record<string, string>;
}

function mockPhoto(i: number, label: string) {
  const c = TONES[i % TONES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><defs><radialGradient id="g" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="900" fill="${c}"/><rect width="1200" height="900" fill="url(#g)"/><g fill="none" stroke="#fffdf8" stroke-opacity=".7" stroke-width="6"><rect x="520" y="330" width="160" height="130" rx="14"/><circle cx="568" cy="380" r="16"/><path d="M680 430l-40-40-72 72"/></g><text x="600" y="530" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#fffdf8" fill-opacity=".9">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function seed(): DemoData {
  const rows: [string, string, string, Status, boolean?][] = [
    ['Hoàng Nam', 'Bạn chú rể', 'Chúc mừng hạnh phúc! Hôm nay cô dâu đẹp quá trời luôn.', 'approved'],
    ['Bảo Ngọc', 'Bạn cô dâu', 'Yêu nhau từ thời sinh viên tới giờ, chúc hai bạn mãi như thế nhé!', 'approved'],
    ['Chú Hùng', 'Gia đình', 'Chúc các cháu đầu bạc răng long, con cháu đầy nhà.', 'approved'],
    ['Quỳnh Anh', 'Đồng nghiệp', 'Happy wedding! Chúc hai bạn luôn vui vẻ và đi thật nhiều nơi cùng nhau.', 'approved'],
    ['Minh Châu', 'Đồng nghiệp', 'Team mình chúc chị luôn xinh đẹp và hạnh phúc ngập tràn!', 'approved'],
    ['Cô Lan', 'Gia đình', 'Mừng hai con nên duyên vợ chồng, thương yêu và nhường nhịn nhau suốt đời.', 'pending'],
    ['Anh Tuấn', 'Bạn chú rể', 'Cuối cùng thì ông cũng chốt đơn! Sớm có tin vui nhé hai vợ chồng.', 'pending'],
    ['Khách ẩn danh', '', 'Uống chưa say thì chưa về nha, *** cô dâu chú rể!', 'pending', true],
    ['Thu Hà', 'Bạn cô dâu', 'Chúc hai bạn trăm năm hạnh phúc, luôn nắm tay nhau như ngày hôm nay!', 'pending'],
    ['Ảnh mờ', 'Bạn chú rể', 'Test test', 'rejected'],
  ];
  const now = Date.now();
  const moments: Moment[] = rows.map(([name, rel, wish, status, flagged], i) => {
    const t = new Date(now - (rows.length - i) * 60_000).toISOString();
    return {
      id: `demo-${i + 1}`,
      created_at: t,
      guest_name: name,
      relation: rel || null,
      wish,
      photo_paths: [`mock:${i}:${name}`],
      show_on_screen: true,
      status,
      flagged: !!flagged,
      approved_at: status === 'approved' ? t : null,
    };
  });
  return { moments, settings: { ...defaultSettings }, photos: {} };
}

function load(): DemoData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DemoData;
  } catch {
    /* dữ liệu hỏng thì tạo lại */
  }
  const d = seed();
  localStorage.setItem(KEY, JSON.stringify(d));
  return d;
}

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });
}

export function createDemoStore(): Store {
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(KEY) : null;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((f) => f());
  window.addEventListener('storage', (e) => e.key === KEY && notify());
  bc?.addEventListener('message', notify);

  const save = (d: DemoData) => {
    localStorage.setItem(KEY, JSON.stringify(d));
    bc?.postMessage('changed');
    notify();
  };

  return {
    demo: true,
    photoUrl(path) {
      if (path.startsWith('mock:')) {
        const [, i, label] = path.split(':');
        return mockPhoto(Number(i), `Ảnh mẫu của ${label}`);
      }
      return load().photos[path] ?? '';
    },
    thumbUrl(path) {
      return this.photoUrl(path);
    },
    async submit(m: NewMoment, onProgress) {
      const d = load();
      const id = `demo-${Date.now()}`;
      const paths: string[] = [];
      for (let i = 0; i < m.files.length; i++) {
        const p = `${id}/${i + 1}`;
        d.photos[p] = await blobToDataUrl(m.files[i]);
        paths.push(p);
        onProgress?.(i + 1, m.files.length);
      }
      const txt = `${m.wish} ${m.guest_name}`.toLowerCase();
      const flagged = BANNED.some((w) => txt.includes(w));
      const auto = d.settings.auto_approve && !flagged && m.show_on_screen;
      const now = new Date().toISOString();
      d.moments.push({
        id,
        created_at: now,
        guest_name: m.guest_name,
        relation: m.relation,
        wish: m.wish,
        photo_paths: paths,
        show_on_screen: m.show_on_screen,
        status: auto ? 'approved' : 'pending',
        flagged,
        approved_at: auto ? now : null,
      });
      try {
        save(d);
      } catch {
        throw new Error('Bộ nhớ demo của trình duyệt đã đầy. Hãy chọn ít ảnh hơn.');
      }
    },
    async listApproved() {
      return load()
        .moments.filter((m) => m.status === 'approved' && m.show_on_screen)
        .sort((a, b) => (a.approved_at ?? '').localeCompare(b.approved_at ?? ''));
    },
    async listAll() {
      return [...load().moments].sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async setStatus(id, status) {
      const d = load();
      d.moments = d.moments.map((m) =>
        m.id === id ? { ...m, status, approved_at: status === 'approved' && m.status !== 'approved' ? new Date().toISOString() : m.approved_at } : m,
      );
      save(d);
    },
    async setManyStatus(ids, status) {
      const d = load();
      const now = new Date().toISOString();
      d.moments = d.moments.map((m) => (ids.includes(m.id) ? { ...m, status, approved_at: status === 'approved' ? now : m.approved_at } : m));
      save(d);
    },
    async getSettings() {
      return { ...defaultSettings, ...load().settings };
    },
    async updateSettings(patch) {
      const d = load();
      d.settings = { ...d.settings, ...patch };
      save(d);
    },
    subscribe(onChange) {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    async currentAdmin() {
      return sessionStorage.getItem(`${KEY}-admin`);
    },
    async signIn(email) {
      sessionStorage.setItem(`${KEY}-admin`, email || 'demo');
    },
    async signOut() {
      sessionStorage.removeItem(`${KEY}-admin`);
    },
  };
}

export function resetDemo() {
  localStorage.removeItem(KEY);
}
