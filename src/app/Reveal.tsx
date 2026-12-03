import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Kept for API compatibility; v2 shows all content on first paint (no scroll reveals). */
  delay?: number;
};

/**
 * v2: a plain wrapper. Content used to fade in on scroll, which left sections blank for
 * crawlers, screenshots and anyone who jumped down the page. Now it is always visible.
 */
export default function Reveal({ children, className = "" }: RevealProps) {
  return <div className={`pk-reveal ${className}`.trim()}>{children}</div>;
}
