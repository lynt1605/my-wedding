import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { defaultSettings, type Moment, type NewMoment, type Settings, type Status, type Store } from './types';

const BUCKET = 'moments';

/** "abc/1.jpg" -> "abc/t1.jpg" */
export const thumbPath = (path: string) => path.replace(/\/(\d+)\.\w+$/, '/t$1.jpg');

export function createSupabaseStore(url: string, key: string): Store {
  const sb: SupabaseClient = createClient(url, key);

  const ext = (b: Blob) => (b.type === 'image/png' ? 'png' : b.type === 'image/webp' ? 'webp' : 'jpg');

  return {
    demo: false,
    photoUrl(path) {
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },
    thumbUrl(path) {
      return sb.storage.from(BUCKET).getPublicUrl(thumbPath(path)).data.publicUrl;
    },
    async submit(m: NewMoment, onProgress) {
      const folder = crypto.randomUUID();
      const paths: string[] = [];
      for (let i = 0; i < m.files.length; i++) {
        const f = m.files[i];
        const path = `${folder}/${i + 1}.${ext(f)}`;
        const { error } = await sb.storage.from(BUCKET).upload(path, f, { contentType: f.type || 'image/jpeg', upsert: false });
        if (error) throw error;
        const t = m.thumbs?.[i];
        if (t) await sb.storage.from(BUCKET).upload(thumbPath(path), t, { contentType: 'image/jpeg', upsert: false });
        paths.push(path);
        onProgress?.(i + 1, m.files.length);
      }
      const { error } = await sb.from('moments').insert({
        guest_name: m.guest_name,
        relation: m.relation,
        wish: m.wish,
        show_on_screen: m.show_on_screen,
        photo_paths: paths,
      });
      if (error) throw error;
    },
    async listApproved() {
      const { data, error } = await sb
        .from('moments')
        .select('*')
        .eq('status', 'approved')
        .eq('show_on_screen', true)
        .order('approved_at', { ascending: true })
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as Moment[];
    },
    async listAll() {
      const { data, error } = await sb.from('moments').select('*').order('created_at', { ascending: false }).limit(2000);
      if (error) throw error;
      return (data ?? []) as Moment[];
    },
    async setStatus(id: string, status: Status) {
      const { error } = await sb.from('moments').update({ status }).eq('id', id);
      if (error) throw error;
    },
    async setManyStatus(ids: string[], status: Status) {
      if (!ids.length) return;
      const { error } = await sb.from('moments').update({ status }).in('id', ids);
      if (error) throw error;
    },
    async getSettings() {
      const { data, error } = await sb.from('settings').select('*').eq('id', 1).maybeSingle();
      if (error) throw error;
      return { ...defaultSettings, ...(data ?? {}) } as Settings;
    },
    async updateSettings(patch: Partial<Settings>) {
      const { error } = await sb.from('settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1);
      if (error) throw error;
    },
    subscribe(onChange) {
      const ch = sb
        .channel(`moments-${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'moments' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, onChange)
        .subscribe();
      // Dự phòng khi mạng ở tiệc chập chờn: vẫn làm mới mỗi 20 giây.
      const timer = window.setInterval(onChange, 20000);
      return () => {
        window.clearInterval(timer);
        void sb.removeChannel(ch);
      };
    },
    async currentAdmin() {
      const { data } = await sb.auth.getSession();
      const email = data.session?.user.email;
      if (!email) return null;
      const { data: ok } = await sb.rpc('is_admin');
      return ok ? email : null;
    },
    async signIn(email: string, password: string) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { data: ok } = await sb.rpc('is_admin');
      if (!ok) {
        await sb.auth.signOut();
        throw new Error('Email này chưa có quyền duyệt.');
      }
    },
    async signOut() {
      await sb.auth.signOut();
    },
  };
}
