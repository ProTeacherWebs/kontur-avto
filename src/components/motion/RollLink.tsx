"use client";

import type { CSSProperties } from "react";

interface RollLinkProps {
  href: string;
  label: string;
  className?: string;
  accent?: boolean;
  onClick?: () => void;
}

export function RollLink({
  href,
  label,
  className = "",
  accent = false,
  onClick,
}: RollLinkProps) {
  const chars = Array.from(label);

  return (
    <a
      href={href}
      onClick={onClick}
      className={`roll ${accent ? "roll--accent" : ""} ${className}`.trim()}
    >
      <span className="sr-only">{label}</span>
      <span className="roll__label" aria-hidden="true">
        {chars.map((char, idx) => (
          <span
            key={`${char}-${idx}`}
            className="roll__char"
            data-char={char === " " ? "\u00a0" : char}
            style={{ "--i": idx } as CSSProperties}
          >
            {char === " " ? "\u00a0" : char}
          </span>
        ))}
      </span>
    </a>
  );
}
