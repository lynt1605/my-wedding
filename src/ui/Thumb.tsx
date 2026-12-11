import { store } from '../lib/store';

/** Ảnh thu nhỏ; nếu chưa có bản thu nhỏ thì dùng ảnh gốc. */
export function Thumb({ path, alt = '', ...rest }: { path: string; alt?: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      {...rest}
      src={store.thumbUrl(path)}
      alt={alt}
      loading="lazy"
      onError={(e) => {
        const full = store.photoUrl(path);
        if (e.currentTarget.src !== full) e.currentTarget.src = full;
      }}
    />
  );
}
