"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  Feather,
  FolderHeart,
  Home,
  Images,
  LogOut,
  Mail,
  Menu,
  Plus,
  Settings,
  Sparkles,
  Waypoints,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { CreateModal } from "@/components/create-modal";
import { useEvermore } from "@/lib/store";

const nav = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/days", label: "My Days", icon: CalendarDays },
  { href: "/app/memories", label: "Memories", icon: Images },
  { href: "/app/writings", label: "My Writings", icon: Feather },
  { href: "/app/timeline", label: "Life Timeline", icon: Waypoints },
  { href: "/app/collections", label: "Collections", icon: FolderHeart },
  { href: "/app/letters", label: "Letters to Future", icon: Mail },
  { href: "/app/reflections", label: "Reflections", icon: Sparkles },
];

const mobileNav = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/days", label: "Days", icon: CalendarDays },
  { href: "/app/memories", label: "Memories", icon: Images },
  { href: "/app/timeline", label: "Timeline", icon: Waypoints },
];

function Loader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--paper)]">
      <Logo className="animate-fade-in text-[36px]" href="/" />
      <div className="mt-6 h-px w-16 overflow-hidden bg-[var(--line)]">
        <div className="h-full w-1/2 animate-[softPulse_1.5s_ease-in-out_infinite] bg-[var(--olive)]" />
      </div>
      <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[var(--ink-faint)]">Opening your home</p>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useEvermore();
  const pathname = usePathname();
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
  }, [loading, user, router]);

  useEffect(() => {
    setMoreOpen(false);
    setUserMenu(false);
  }, [pathname]);

  useEffect(() => {
    const section = nav
      .slice()
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) => (item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href)));
    const extra = pathname.startsWith("/app/day/")
      ? "The Day I Lived"
      : pathname.startsWith("/app/settings")
        ? "Settings & privacy"
        : null;
    const title = extra || section?.label;
    // Next can re-apply the root metadata title after hydration, so set it
    // once the route has settled.
    const handle = window.setTimeout(() => {
      document.title = title ? `${title} · Evermore` : "Evermore";
    }, 250);
    return () => window.clearTimeout(handle);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/app/reflections?search=1");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  if (loading) return <Loader />;
  if (!user) return <Loader />;

  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-[var(--paper)]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-[var(--line)] bg-[var(--paper-2)]/45 px-5 py-6 lg:flex">
        <div className="px-2">
          <Logo className="text-[31px]" href="/app" />
        </div>
        <p className="u-label mb-3 mt-10 px-2">Your home</p>
        <nav className="flex flex-col gap-0.5">
          {nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-[2px] px-2.5 py-[9px] text-[12.5px] transition-all ${
                  active
                    ? "bg-[var(--paper-3)] text-[var(--ink)] shadow-[0_1px_0_rgba(0,0,0,0.02)]"
                    : "text-[var(--ink-soft)] hover:bg-[var(--paper-3)]/60 hover:text-[var(--ink)]"
                }`}
              >
                <item.icon size={16} strokeWidth={active ? 1.6 : 1.4} className={active ? "text-[var(--olive)]" : ""} />
                <span className="tracking-[0.01em]">{item.label}</span>
                {active && <span className="ml-auto h-1 w-1 rounded-full bg-[var(--rose)]" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 px-1">
          <button
            onClick={() => setCreateOpen(true)}
            className="flex w-full items-center justify-center gap-2 border border-[var(--line-strong)] py-2.5 text-[11.5px] tracking-[0.05em] text-[var(--ink)] transition-colors hover:bg-[var(--paper-3)]"
          >
            <Plus size={14} strokeWidth={1.5} /> New memory
          </button>
        </div>

        <div className="mt-auto">
          <div className="border-t border-[var(--line)] pt-4">
            <Link
              href="/app/settings"
              className={`flex items-center gap-3 rounded-[2px] px-2.5 py-2 text-[12px] transition-colors hover:bg-[var(--paper-3)]/60 ${
                isActive("/app/settings") ? "text-[var(--ink)]" : "text-[var(--ink-soft)]"
              }`}
            >
              <Settings size={15} strokeWidth={1.4} /> Settings & privacy
            </Link>
            <div className="relative mt-2">
              <button
                onClick={() => setUserMenu((s) => !s)}
                className="flex w-full items-center gap-3 rounded-[2px] px-2 py-2 text-left transition-colors hover:bg-[var(--paper-3)]/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--paper-3)] font-display text-[12px] text-[var(--ink-soft)]">
                  {initials(user.name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] text-[var(--ink)]">{user.name}</span>
                  <span className="block truncate text-[10px] text-[var(--ink-faint)]">{user.email}</span>
                </span>
                <ChevronDown size={13} className={`shrink-0 text-[var(--ink-faint)] transition-transform ${userMenu ? "rotate-180" : ""}`} />
              </button>
              {userMenu && (
                <div className="absolute bottom-full left-0 mb-2 w-full border border-[var(--line)] bg-[var(--paper-3)] py-1 shadow-[var(--shadow-soft)]">
                  <Link href="/app/settings" className="flex items-center gap-2 px-3 py-2 text-[11.5px] text-[var(--ink-soft)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]">
                    <Settings size={13} /> Account settings
                  </Link>
                  <button
                    onClick={async () => {
                      await signOut();
                      router.push("/");
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-[11.5px] text-[var(--ink-soft)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                  >
                    <LogOut size={13} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--line)] bg-[var(--paper)]/95 px-4 backdrop-blur lg:hidden">
        <Logo className="text-[28px]" href="/app" />
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCreateOpen(true)}
            className="flex h-9 items-center gap-1.5 border border-[var(--line-strong)] px-3 text-[10.5px] uppercase tracking-[0.08em] text-[var(--ink)]"
          >
            <Plus size={13} /> Create
          </button>
          <button
            onClick={() => setMoreOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center text-[var(--ink-soft)]"
          >
            <Menu size={19} strokeWidth={1.4} />
          </button>
        </div>
      </header>

      <main className="lg:ml-[248px]">
        <div className="mx-auto min-h-[calc(100dvh-3.5rem)] w-full max-w-[1220px] px-4 pb-28 pt-7 sm:px-7 sm:pt-9 lg:min-h-dvh lg:px-12 lg:pb-20 lg:pt-12">
          {children}
        </div>
      </main>

      {/* Floating create */}
      <button
        onClick={() => setCreateOpen(true)}
        className="fixed bottom-[86px] right-4 z-40 flex h-12 items-center gap-2 rounded-full bg-[var(--walnut)] px-5 text-[12px] tracking-[0.04em] text-[var(--paper)] shadow-[0_16px_40px_-12px_rgba(48,40,32,0.5)] transition-all hover:-translate-y-0.5 hover:opacity-90 sm:bottom-8 sm:right-8 sm:h-13"
        aria-label="Create something new"
      >
        <Plus size={17} strokeWidth={1.6} />
        <span className="hidden sm:inline">Create</span>
      </button>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[var(--paper)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="grid h-16 grid-cols-5">
          {mobileNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 ${
                  active ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"
                }`}
              >
                <item.icon size={18} strokeWidth={active ? 1.7 : 1.3} />
                <span className="text-[9.5px] tracking-[0.04em]">{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-1 ${
              moreOpen ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"
            }`}
          >
            <Menu size={18} strokeWidth={1.3} />
            <span className="text-[9.5px] tracking-[0.04em]">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile more sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-[rgba(38,30,24,0.45)]" onClick={() => setMoreOpen(false)} />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 border-t border-[var(--line)] bg-[var(--paper-3)] px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-strong)] font-display text-[13px]">
                  {initials(user.name)}
                </span>
                <div>
                  <p className="text-[13px] text-[var(--ink)]">{user.name}</p>
                  <p className="text-[10px] text-[var(--ink-faint)]">{user.email}</p>
                </div>
              </div>
              <button onClick={() => setMoreOpen(false)} aria-label="Close" className="p-2 text-[var(--ink-soft)]">
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)]">
              {[nav[3], nav[5], nav[6], nav[7]].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 bg-[var(--paper-3)] px-4 py-4 text-[12px] text-[var(--ink)]"
                >
                  <item.icon size={16} strokeWidth={1.4} className="text-[var(--olive)]" />
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link
                href="/app/settings"
                className="flex items-center justify-center gap-2 border border-[var(--line)] py-3 text-[11.5px] text-[var(--ink-soft)]"
              >
                <Settings size={14} /> Settings
              </Link>
              <button
                onClick={async () => {
                  await signOut();
                  router.push("/");
                }}
                className="flex items-center justify-center gap-2 border border-[var(--line)] py-3 text-[11.5px] text-[var(--ink-soft)]"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
            <p className="mt-5 text-center font-serif text-[11px] italic text-[var(--ink-faint)]">
              evermore. — a home for everything you&apos;ve ever been
            </p>
          </div>
        </div>
      )}

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
