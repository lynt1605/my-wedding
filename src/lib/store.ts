import { createDemoStore } from './demoStore';
import { createSupabaseStore } from './supabaseStore';
import type { Store } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const forceDemo = new URLSearchParams(window.location.search).has('demo');

/** Chưa cấu hình Supabase (hoặc thêm ?demo vào link) thì chạy chế độ demo. */
export const store: Store = url && key && !forceDemo ? createSupabaseStore(url, key) : createDemoStore();
