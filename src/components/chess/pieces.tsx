import type { ReactNode } from "react";

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

const base = <path d="M9.5 35.5v-2.2c0-1 .8-1.8 1.8-1.8h17.4c1 0 1.8.8 1.8 1.8v2.2z" />;
const collar = <rect x="12.6" y="24.2" width="14.8" height="2.6" rx="1.3" />;
const skirt = <path d="M13.8 26c0 2.6-1.8 3.6-1.8 5.6h16c0-2-1.8-3-1.8-5.6z" />;

/** Solid silhouettes on a 40-unit grid. Shapes overlap; the outline layer strokes them all first, so only the outer edge shows. */
export const shapes: Record<PieceType, ReactNode> = {
  p: <>
    <circle cx="20" cy="12.2" r="5.1" />
    <rect x="14.4" y="17" width="11.2" height="2.8" rx="1.4" />
    <path d="M17.3 19.2c0 5-3.8 7.4-4.3 12.4h14c-.5-5-4.3-7.4-4.3-12.4z" />
    {base}
  </>,
  r: <>
    <path d="M11.5 6.5h4v2.7h2.6V6.5h3.8v2.7h2.6V6.5h4v7.6h-17z" />
    <path d="M14 13.6h12l1.2 18H12.8z" />
    {base}
  </>,
  b: <>
    <circle cx="20" cy="5.7" r="1.9" />
    <path d="M20 7.2c4.6 3.4 6.3 6.9 6.3 10.1s-2.7 5.1-6.3 5.1-6.3-1.9-6.3-5.1 1.7-6.7 6.3-10.1z" />
    <rect x="14" y="21.7" width="12" height="2.6" rx="1.3" />
    <path d="M17 24c0 3-3 4.5-4 7.6h14c-1-3.1-4-4.6-4-7.6z" />
    {base}
  </>,
  q: <>
    <circle cx="10.5" cy="10.8" r="1.7" /><circle cx="15.25" cy="8.2" r="1.7" /><circle cx="20" cy="7.1" r="1.7" />
    <circle cx="24.75" cy="8.2" r="1.7" /><circle cx="29.5" cy="10.8" r="1.7" />
    <path d="M10.5 11l3.1 7.5 1.65-10 2.45 9.5L20 7.5l2.3 10.5 2.45-9.5 1.65 10 3.1-7.5L27 25.5H13z" />
    {collar}{skirt}{base}
  </>,
  k: <>
    <rect x="18.9" y="3.4" width="2.2" height="7.6" rx=".4" />
    <rect x="16.6" y="5.3" width="6.8" height="2.2" rx=".4" />
    <path d="M20 10.5c3 0 8.5.5 8.5 5 0 3.5-2 6.5-2.5 9.5H14c-.5-3-2.5-6-2.5-9.5 0-4.5 5.5-5 8.5-5z" />
    {collar}{skirt}{base}
  </>,
  n: <>
    <path d="M13.5 31.6c0-5 4.5-7.6 5-11.1-1.5 1-3.5 2.5-5.5 2.7-1.8.2-3.2-1.4-2.7-3.2l3.5-7.5c1-2.5 2.7-4.3 4.8-5.1l-.4-3.2 3.4 2.4c4.9.8 7.9 5.4 7.9 11.9 0 5-1.5 8.5-2 13.1z" />
    {base}
  </>,
};

const details: Partial<Record<PieceType, ReactNode>> = {
  b: <path d="M21.7 11.4l-3.4 4.8" />,
  n: <><circle cx="16.7" cy="13.3" r=".5" /><path d="M24.2 10.5c2.2 2.3 3 5.5 2.7 9" /></>,
  r: <path d="M14 14.1h12" />,
  k: <path d="M20 13.5v8" />,
};

export function ChessPiece({ type, side, className }: { type: PieceType; side: "w" | "b"; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} data-piece={type} data-side={side} aria-hidden="true" focusable="false">
      <g data-layer="outline">{shapes[type]}</g>
      <g data-layer="body">{shapes[type]}</g>
      <g data-layer="detail">{details[type]}</g>
    </svg>
  );
}
