"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button, Field, inputClass } from "@/components/ui";
import { createDemoUser, signIn, signUp } from "@/lib/auth";
import { seedSampleContent } from "@/lib/seed";
import { useEvermore } from "@/lib/store";

function AuthForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { adoptUser } = useEvermore();
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      document.title = mode === "signup" ? "Create your home · Evermore" : "Sign in · Evermore";
    }, 250);
    return () => window.clearTimeout(handle);
  }, [mode]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = mode === "signup" ? await signUp(name, email, password) : await signIn(email, password);
      if (mode === "signup") await seedSampleContent(user.id);
      await adoptUser(user);
      router.push("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const enterDemo = async () => {
    setDemoBusy(true);
    setError("");
    try {
      const user = await createDemoUser();
      await adoptUser(user);
      router.push("/app");
    } catch {
      setError("The sample home couldn't be prepared. Please try again.");
      setDemoBusy(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.02fr_0.98fr]">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden bg-[var(--paper-2)] lg:block">
        <Image src="/photos/p06.jpg" alt="A quiet lake house at dawn" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(32,26,21,0.82)] via-[rgba(32,26,21,0.18)] to-[rgba(32,26,21,0.25)]" />
        <div className="absolute inset-0 flex flex-col justify-between p-10 text-[#f0e9dc]">
          <Logo className="text-[34px] text-[#f0e9dc]" href="/" />
          <div className="max-w-md">
            <p className="mb-4 text-[10px] uppercase tracking-[0.24em] text-[#f0e9dc]/60">Evermore</p>
            <blockquote className="font-display text-[2.6rem] leading-[1.1]">
              “We are all keeping something. A day, a face, a version of ourselves we aren&apos;t ready to lose.”
            </blockquote>
            <div className="mt-7 h-px w-16 bg-[#f0e9dc]/30" />
            <p className="mt-5 font-serif text-[12.5px] italic text-[#f0e9dc]/65">
              Your entries stay private. Always by default.
            </p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex min-h-dvh flex-col bg-[var(--paper)] px-6 py-7 sm:px-12 lg:justify-center lg:px-20">
        <div className="flex items-center justify-between">
          <Logo className="text-[31px] lg:hidden" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-faint)] hover:text-[var(--ink)]"
          >
            <ArrowLeft size={13} strokeWidth={1.5} /> Back to the entrance
          </Link>
        </div>

        <div className="mx-auto w-full max-w-[400px] pt-14 lg:pt-0">
          <div className="animate-fade-up">
            <p className="u-label mb-4">{mode === "signup" ? "Create your home" : "Welcome back"}</p>
            <h1 className="font-display text-[2.9rem] leading-[1.02] sm:text-[3.2rem]">
              {mode === "signup" ? "Begin your story." : "Your home is waiting."}
            </h1>
            <p className="mt-4 max-w-sm font-serif text-[13.5px] italic leading-relaxed text-[var(--ink-soft)]">
              {mode === "signup"
                ? "One account, entirely yours. A quiet place for the whole of your life."
                : "Sign in to the days you've kept, the photographs and the words."}
            </p>

            <form onSubmit={submit} className="mt-9 space-y-4">
              {mode === "signup" && (
                <Field label="Your name">
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Marlowe"
                    autoComplete="name"
                    required
                  />
                </Field>
              )}
              <Field label="Email address">
                <input
                  className={inputClass}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </Field>
              <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
                <div className="relative">
                  <input
                    className={`${inputClass} pr-11`}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    minLength={mode === "signup" ? 8 : undefined}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--ink-faint)] hover:text-[var(--ink)]"
                  >
                    {showPassword ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
                  </button>
                </div>
              </Field>

              {error && (
                <p role="alert" className="border-l-2 border-[var(--rose)] bg-[rgba(196,154,145,0.1)] px-3 py-2 text-[12px] leading-relaxed text-[var(--ink-soft)]">
                  {error}
                </p>
              )}

              <Button type="submit" size="lg" className="w-full" disabled={busy || demoBusy}>
                {busy ? "Opening the door…" : mode === "signup" ? "Create my account" : "Sign in"}
                {!busy && <ArrowRight size={14} strokeWidth={1.5} />}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <span className="h-px flex-1 bg-[var(--line)]" />
              <span className="text-[9.5px] uppercase tracking-[0.18em] text-[var(--ink-faint)]">or</span>
              <span className="h-px flex-1 bg-[var(--line)]" />
            </div>

            <Button variant="outline" size="lg" className="w-full" onClick={enterDemo} disabled={demoBusy || busy}>
              {demoBusy ? "Preparing a sample home…" : "Wander through a sample home"}
            </Button>
            <p className="mt-3 text-center text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
              The sample home is marked clearly and can be removed in one click.
            </p>

            <p className="mt-8 text-center text-[12.5px] text-[var(--ink-soft)]">
              {mode === "signup" ? "Already have a home here?" : "New to Evermore?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signup" ? "signin" : "signup");
                  setError("");
                }}
                className="border-b border-[var(--line-strong)] pb-0.5 font-medium text-[var(--ink)] hover:border-[var(--ink)]"
              >
                {mode === "signup" ? "Sign in" : "Create an account"}
              </button>
            </p>

            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              <Lock size={10} strokeWidth={1.5} />
              Private by default · Your content is never shared
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[var(--paper)]" />}>
      <AuthForm />
    </Suspense>
  );
}
