export const Rings = ({ color = '#A8823F', w = 44 }: { color?: string; w?: number }) => (
  <svg width={w} height={(w * 20) / 44} viewBox="0 0 44 20" fill="none" stroke={color} strokeWidth="1.4" aria-hidden="true">
    <circle cx="16" cy="10" r="7" />
    <circle cx="28" cy="10" r="7" />
  </svg>
);

export const Camera = ({ color = '#FBF8F2', size = 26 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8h3l2-3h8l2 3h3v11H3z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export const Plus = ({ color = '#2F4A3D', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Send = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 12l16-8-6 16-2-7z" />
  </svg>
);

export const Check = ({ size = 40 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#FBF8F2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const Close = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const Quote = ({ color = '#C9A27E', w = 64 }: { color?: string; w?: number }) => (
  <svg width={w} height={(w * 28) / 36} viewBox="0 0 36 28" fill={color} aria-hidden="true">
    <path d="M0 28V16C0 7 5 1 14 0l1 4c-5 1-8 5-8 10h7v14zm20 0V16c0-9 5-15 14-16l1 4c-5 1-8 5-8 10h7v14z" />
  </svg>
);

export const Heart = ({ size, fill }: { size: number; fill: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
    <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" />
  </svg>
);

export const Spark = ({ size, fill }: { size: number; fill: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
    <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
  </svg>
);

export const Up = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F4A3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const Shield = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F4A3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
  </svg>
);
