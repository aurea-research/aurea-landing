import type { CSSProperties, ReactNode } from "react";

interface FloodButtonProps {
  label: string;
  className?: string;
  style?: CSSProperties;
  href?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  showArrow?: boolean;
  children?: ReactNode;
}

export function FloodButton({
  label,
  className = "",
  style,
  href,
  type = "button",
  onClick,
  showArrow = true,
}: FloodButtonProps) {
  const inner = (
    <>
      <span className="face">
        <span>{label}</span>
        {showArrow && <span className="arw">→</span>}
      </span>
      <span className="face flood" aria-hidden="true">
        <span>{label}</span>
        {showArrow && <span className="arw">→</span>}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        className={`flood-btn ${className}`.trim()}
        style={style}
        href={href}
        onClick={onClick}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      className={`flood-btn ${className}`.trim()}
      style={style}
      type={type}
      onClick={onClick}
    >
      {inner}
    </button>
  );
}
