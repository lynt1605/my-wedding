import { describe, expect, it } from 'vitest';
import { Director } from './playlist';
import type { Moment } from './types';

const mk = (id: string, photos = 1): Moment => ({
  id,
  created_at: '',
  guest_name: id,
  relation: null,
  wish: '',
  photo_paths: Array.from({ length: photos }, (_, i) => `${id}/${i}`),
  show_on_screen: true,
  status: 'approved',
  flagged: false,
  approved_at: '',
});

const scenes = [{ kind: 'single' as const, index: 0 }, { kind: 'collage' as const }];

describe('Director', () => {
  it('inserts a couple scene after every N guest slides', () => {
    const d = new Director({ coupleEvery: 2, coupleScenes: scenes });
    const ms = [mk('a'), mk('b'), mk('c')];
    const kinds = Array.from({ length: 6 }, () => d.next(ms, null).kind);
    expect(kinds).toEqual(['guest', 'guest', 'single', 'guest', 'guest', 'collage']);
  });

  it('shows fresh moments before repeating old ones', () => {
    const d = new Director({ coupleEvery: 0, coupleScenes: [] });
    const ms = [mk('a'), mk('b')];
    const ids = () => {
      const s = d.next(ms, null);
      return s.kind === 'guest' ? s.moment.id : s.kind;
    };
    expect([ids(), ids()]).toEqual(['a', 'b']);
    ms.push(mk('c'));
    expect(ids()).toBe('c');
    expect([ids(), ids()]).toEqual(['a', 'b']);
  });

  it('plays the pinned moment next, once', () => {
    const d = new Director({ coupleEvery: 0, coupleScenes: [] });
    const ms = [mk('a'), mk('b'), mk('c')];
    const first = d.next(ms, 'c');
    expect(first.kind === 'guest' && first.moment.id).toBe('c');
    const second = d.next(ms, 'c');
    expect(second.kind === 'guest' && second.moment.id).toBe('a');
  });

  it('plays the same moment again when pinned again later', () => {
    const d = new Director({ coupleEvery: 0, coupleScenes: [] });
    const ms = [mk('a'), mk('b'), mk('c')];
    d.next(ms, 'c', 't1');
    d.next(ms, 'c', 't1');
    const again = d.next(ms, 'c', 't2');
    expect(again.kind === 'guest' && again.moment.id).toBe('c');
  });

  it('shows up to 3 photos of a moment in a row', () => {
    const d = new Director({ coupleEvery: 0, coupleScenes: [] });
    const ms = [mk('a', 5), mk('b')];
    const seq = Array.from({ length: 4 }, () => {
      const s = d.next(ms, null);
      return s.kind === 'guest' ? `${s.moment.id}${s.photo}` : s.kind;
    });
    expect(seq).toEqual(['a0', 'a1', 'a2', 'b0']);
  });

  it('alternates welcome and couple scenes when nothing is approved', () => {
    const d = new Director({ coupleEvery: 2, coupleScenes: scenes });
    expect([d.next([], null).kind, d.next([], null).kind, d.next([], null).kind]).toEqual(['welcome', 'single', 'welcome']);
  });
});
