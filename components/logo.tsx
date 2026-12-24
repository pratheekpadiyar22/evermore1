import Link from "next/link";

export function Logo({ className = "", href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={`font-display lowercase leading-none tracking-[-0.02em] ${className}`} aria-label="Evermore home">
      evermore<span className="text-[var(--rose)]">.</span>
    </Link>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display lowercase leading-none tracking-[-0.02em] ${className}`}>
      evermore<span className="text-[var(--rose)]">.</span>
    </span>
  );
}
