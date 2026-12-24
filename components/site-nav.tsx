"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useEvermore } from "@/lib/store";
import { Button } from "@/components/ui";

const links = [
  { href: "#philosophy", label: "Philosophy" },
  { href: "#days", label: "Your Days" },
  { href: "#memories", label: "Memories" },
  { href: "#timeline", label: "Life Timeline" },
  { href: "#reflections", label: "Reflections" },
  { href: "#privacy", label: "Privacy" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const { user } = useEvermore();

  useEffect(() => {
    const t = (document.documentElement.dataset.theme as "light" | "dark") || "light";
    setTheme(t);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("evermore.theme", next);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "border-b border-[var(--line)] bg-[var(--paper)]/92 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <Logo className="text-[34px]" href="/" />
          <nav className="hidden items-center gap-7 lg:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="group relative font-sans text-[11.5px] tracking-[0.06em] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-[var(--rose)] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle colour theme"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
            >
              {theme === "light" ? <Moon size={15} strokeWidth={1.5} /> : <Sun size={15} strokeWidth={1.5} />}
            </button>
            <Link
              href={user ? "/app" : "/auth?mode=signin"}
              className="hidden font-sans text-[12px] tracking-[0.04em] text-[var(--ink-soft)] hover:text-[var(--ink)] sm:block"
            >
              {user ? "Your home" : "Sign in"}
            </Link>
            <Link href={user ? "/app" : "/auth?mode=signup"} className="hidden sm:block">
              <Button size="sm">{user ? "Open Evermore" : "Create account"}</Button>
            </Link>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] lg:hidden"
            >
              <Menu size={19} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[var(--paper)] px-6 py-5 lg:hidden">
          <div className="flex items-center justify-between">
            <Logo className="text-[32px]" />
            <button onClick={() => setMenuOpen(false)} aria-label="Close menu" className="p-2 text-[var(--ink)]">
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
          <nav className="mt-14 flex flex-col gap-1">
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline justify-between border-b border-[var(--line)] py-4"
              >
                <span className="font-display text-3xl">{l.label}</span>
                <span className="u-label">0{i + 1}</span>
              </a>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3 pt-8">
            <Link href={user ? "/app" : "/auth?mode=signup"}>
              <Button className="w-full" size="lg">
                {user ? "Open your home" : "Begin your story"}
              </Button>
            </Link>
            {!user && (
              <Link href="/auth?mode=signin">
                <Button className="w-full" size="lg" variant="outline">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
