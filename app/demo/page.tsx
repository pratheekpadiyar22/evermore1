"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Logo } from "@/components/logo";
import { createDemoUser } from "@/lib/auth";
import { useEvermore } from "@/lib/store";

export default function DemoPage() {
  const router = useRouter();
  const { adoptUser } = useEvermore();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await createDemoUser();
        if (cancelled) return;
        await adoptUser(user);
        router.replace("/app");
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [adoptUser, router]);

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[var(--paper)] px-6">
      <Image src="/photos/p13.jpg" alt="" fill sizes="100vw" className="object-cover opacity-25" />
      <div className="relative z-10 max-w-md text-center">
        <Logo className="text-[36px]" href="/" />
        <div className="mx-auto mt-8 h-px w-16 bg-[var(--rose)]" />
        {failed ? (
          <>
            <h1 className="mt-7 font-display text-3xl">The door stuck slightly.</h1>
            <p className="mt-3 font-serif text-[14px] italic text-[var(--ink-soft)]">
              The sample home couldn&apos;t be prepared. Please try again from the entrance.
            </p>
            <a
              href="/auth"
              className="mt-7 inline-block border border-[var(--line-strong)] px-6 py-3 text-[12px] tracking-[0.05em]"
            >
              Return to sign in
            </a>
          </>
        ) : (
          <>
            <h1 className="mt-7 font-display text-[2.6rem] leading-tight">Preparing a sample home</h1>
            <p className="mt-3 font-serif text-[14px] italic text-[var(--ink-soft)]">
              Gathering a few photographs, a letter, some ordinary days…
            </p>
            <div className="mx-auto mt-8 flex max-w-[180px] gap-1.5">
              <div className="h-0.5 flex-1 overflow-hidden bg-[var(--line)]">
                <div className="h-full w-1/2 animate-[softPulse_1.6s_ease-in-out_infinite] bg-[var(--olive)]" />
              </div>
            </div>
            <p className="mt-6 text-[10px] uppercase tracking-[0.16em] text-[var(--ink-faint)]">Est. 2026</p>
          </>
        )}
      </div>
    </div>
  );
}
