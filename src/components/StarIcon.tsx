import type { CSSProperties } from "react";

const STAR_PATH =
  "M12 0Q13.1 10.9 24 12Q13.1 13.1 12 24Q10.9 13.1 0 12Q10.9 10.9 12 0Z";

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR_PATH} />
    </svg>
  );
}

export function Rule({
  vertical = false,
  right = false,
  out,
  style,
  delay,
}: {
  vertical?: boolean;
  right?: boolean;
  out: string;
  style: CSSProperties;
  delay: string;
}) {
  return (
    <span
      className={vertical ? (right ? "gv gv--r" : "gv") : "gh"}
      data-out={out}
      style={style}
    >
      <i style={{ animationDelay: delay }} />
      <svg className="wob" aria-hidden="true">
        <path />
      </svg>
    </span>
  );
}

export function CornerStar({
  lock = false,
  out,
  style,
  delay,
}: {
  lock?: boolean;
  out: string;
  style: CSSProperties;
  delay?: string;
}) {
  return (
    <i className={lock ? "gx gx--lock" : "gx"} data-out={out} style={style}>
      <span style={delay ? { animationDelay: delay } : undefined}>
        <StarIcon />
      </span>
    </i>
  );
}
