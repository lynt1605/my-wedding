import type { Moment } from './types';

export type CoupleKind = { kind: 'single'; index: number } | { kind: 'collage' };

export type Slide =
  | { kind: 'guest'; moment: Moment; photo: number; key: string }
  | ({ key: string } & CoupleKind)
  | { kind: 'welcome'; key: string };

export interface DirectorOptions {
  coupleEvery: number;
  /** Các cảnh ảnh cưới có sẵn, theo thứ tự xoay vòng. */
  coupleScenes: CoupleKind[];
  /** Số ảnh tối đa chiếu cho một khoảnh khắc mỗi lượt. */
  maxPhotosPerTurn?: number;
}

/**
 * Quyết định cảnh tiếp theo trên màn LED:
 * 1. Khoảnh khắc được người duyệt bấm "chiếu tiếp" (play_next).
 * 2. Khoảnh khắc mới duyệt, chưa chiếu lần nào (cũ trước).
 * 3. Sau đó xoay vòng: khoảnh khắc chiếu ít lần nhất, lâu chưa chiếu nhất.
 * Cứ `coupleEvery` cảnh khách lại chèn một cảnh ảnh cưới.
 */
export class Director {
  private shown = new Map<string, { count: number; last: number }>();
  private tick = 0;
  private guestSinceCouple = 0;
  private coupleIdx = 0;
  private current: { id: string; photos: number[] } | null = null;
  private consumedPlayNext: string | null = null;
  private seq = 0;
  private emptyToggle = false;

  constructor(private opts: DirectorOptions) {}

  setOptions(opts: Partial<DirectorOptions>) {
    this.opts = { ...this.opts, ...opts };
  }

  next(moments: Moment[], playNext: string | null, playNextAt: string | null = null): Slide {
    this.seq++;
    const byId = new Map(moments.map((m) => [m.id, m]));
    const wantCouple =
      this.opts.coupleEvery > 0 && this.opts.coupleScenes.length > 0 && this.guestSinceCouple >= this.opts.coupleEvery;

    // Ưu tiên "chiếu tiếp" ngay cả khi tới lượt ảnh cưới.
    const token = playNext ? `${playNext}@${playNextAt ?? ''}` : null;
    const pinned = playNext && token !== this.consumedPlayNext && byId.has(playNext) ? playNext : null;

    if (moments.length === 0) {
      // Chưa có khoảnh khắc nào: xen kẽ màn chờ QR và ảnh cưới.
      this.emptyToggle = !this.emptyToggle;
      if (this.emptyToggle || this.opts.coupleScenes.length === 0) return { kind: 'welcome', key: `w${this.seq}` };
      const scene = this.opts.coupleScenes[this.coupleIdx++ % this.opts.coupleScenes.length];
      return { ...scene, key: `c${this.seq}` };
    }

    if (!pinned && wantCouple) {
      const scene = this.opts.coupleScenes[this.coupleIdx % this.opts.coupleScenes.length];
      this.coupleIdx++;
      this.guestSinceCouple = 0;
      return { ...scene, key: `c${this.seq}` };
    }

    if (pinned) {
      this.consumedPlayNext = token;
      this.current = this.startMoment(byId.get(pinned)!);
    } else if (!this.current || !byId.has(this.current.id) || this.current.photos.length === 0) {
      this.current = this.startMoment(this.pick(moments));
    }

    const m = byId.get(this.current.id)!;
    const photo = this.current.photos.shift()!;
    if (this.current.photos.length === 0) {
      const s = this.shown.get(m.id) ?? { count: 0, last: 0 };
      this.shown.set(m.id, { count: s.count + 1, last: ++this.tick });
      this.current = null;
    }
    this.guestSinceCouple++;
    return { kind: 'guest', moment: m, photo, key: `g${this.seq}` };
  }

  private startMoment(m: Moment) {
    const max = this.opts.maxPhotosPerTurn ?? 3;
    const n = Math.max(1, Math.min(max, m.photo_paths.length));
    // Lượt sau chiếu tiếp những ảnh chưa chiếu của khoảnh khắc nhiều ảnh.
    const round = this.shown.get(m.id)?.count ?? 0;
    const start = (round * n) % m.photo_paths.length;
    const photos = Array.from({ length: n }, (_, k) => (start + k) % m.photo_paths.length);
    return { id: m.id, photos };
  }

  private pick(moments: Moment[]): Moment {
    const fresh = moments.find((m) => !this.shown.has(m.id));
    if (fresh) return fresh;
    let best = moments[0];
    let bs = this.shown.get(best.id)!;
    for (const m of moments) {
      const s = this.shown.get(m.id)!;
      if (s.count < bs.count || (s.count === bs.count && s.last < bs.last)) {
        best = m;
        bs = s;
      }
    }
    return best;
  }
}
