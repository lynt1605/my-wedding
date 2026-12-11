export type Status = 'pending' | 'approved' | 'rejected';

export interface Moment {
  id: string;
  created_at: string;
  guest_name: string;
  relation: string | null;
  wish: string;
  photo_paths: string[];
  show_on_screen: boolean;
  status: Status;
  flagged: boolean;
  approved_at: string | null;
}

export interface Settings {
  auto_approve: boolean;
  paused: boolean;
  show_welcome: boolean;
  play_next: string | null;
  /** Thời điểm bấm "chiếu tiếp", để bấm lại cùng một ảnh vẫn chiếu lại. */
  play_next_at: string | null;
  skip_counter: number;
}

export interface NewMoment {
  guest_name: string;
  relation: string | null;
  wish: string;
  show_on_screen: boolean;
  files: Blob[];
  /** Ảnh thu nhỏ cùng thứ tự với files, dùng ở trang duyệt để đỡ tốn băng thông. */
  thumbs?: Blob[];
}

export interface Store {
  readonly demo: boolean;
  photoUrl(path: string): string;
  /** Ảnh thu nhỏ (khoảng 480px). */
  thumbUrl(path: string): string;
  submit(m: NewMoment, onProgress?: (done: number, total: number) => void): Promise<void>;
  /** Khoảnh khắc đã duyệt, cũ trước mới sau. */
  listApproved(): Promise<Moment[]>;
  /** Tất cả (chỉ người duyệt). */
  listAll(): Promise<Moment[]>;
  setStatus(id: string, status: Status): Promise<void>;
  setManyStatus(ids: string[], status: Status): Promise<void>;
  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<void>;
  /** Gọi lại khi dữ liệu đổi. Trả về hàm huỷ. */
  subscribe(onChange: () => void): () => void;
  // đăng nhập người duyệt
  currentAdmin(): Promise<string | null>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

export const defaultSettings: Settings = {
  auto_approve: false,
  paused: false,
  show_welcome: false,
  play_next: null,
  play_next_at: null,
  skip_counter: 0,
};
