export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="vx" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fe3ff" /><stop offset="1" stopColor="#1f6dff" />
        </linearGradient>
      </defs>
      <path d="M-34-26H-14L0 10 14-26H34L9 32H-9Z" fill="url(#vx)" />
      <g fill="none" stroke="url(#vx)" strokeWidth="5" strokeLinecap="round">
        <path d="M-17.3 43.7A47 47 0 0 1-36.1-30" />
        <path d="M17.3-43.7A47 47 0 0 1 36.1 30" />
      </g>
    </svg>
  );
}
