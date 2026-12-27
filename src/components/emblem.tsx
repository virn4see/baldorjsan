import { useId } from "react";
import { EMBLEM_OVAL as O, EMBLEM_PATH, EMBLEM_RING as R, EMBLEM_VIEWBOX as V } from "./emblem-path";

export const emblemViewBox = `${V.x} ${V.y} ${V.w} ${V.h}`;

/**
 * The emblem as a drawing, in the current text colour; on the ground its oval is filled (--emblem-plate).
 * Decorative: name the thing it stands for next to it.
 */
export function Emblem({ className = "" }: { className?: string }) {
  const clip = useId();
  return (
    <svg viewBox={emblemViewBox} aria-hidden="true" className={className}>
      <clipPath id={clip}>
        <ellipse {...O} />
      </clipPath>
      <EmblemRing />
      <path clipPath={`url(#${clip})`} fill="currentColor" fillRule="evenodd" d={EMBLEM_PATH} />
    </svg>
  );
}

export function EmblemRing() {
  return <ellipse cx={O.cx} cy={O.cy} {...R} style={{ fill: "var(--emblem-plate, none)" }} stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />;
}
