"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Check,
  Download,
  HardDrive,
  Lock,
  LogOut,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import { Button, ConfirmDialog, Field, PageHeader, inputClass } from "@/components/ui";
import { useEvermore } from "@/lib/store";
import { blobToDataUrl, downloadBlob } from "@/lib/upload";
import { formatMedium, yearOf } from "@/lib/dates";

export default function SettingsPage() {
  const router = useRouter();
  const {
    user,
    entries,
    media,
    collections,
    writings,
    letters,
    reflections,
    updateSettings,
    updateName,
    removeSampleContent,
    deleteAccount,
    signOut,
    notify,
  } = useEvermore();
  const [name, setName] = useState(user?.name || "");
  const [confirmSamples, setConfirmSamples] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then((e) => setStorage({ usage: e.usage || 0, quota: e.quota || 0 }));
    }
  }, []);

  if (!user) return null;

  const samples = entries.filter((e) => e.sample).length + media.filter((m) => m.sample).length;

  const exportAll = async () => {
    setExporting(true);
    try {
      const mediaExport = await Promise.all(
        media.map(async (m) => ({
          ...m,
          blob: undefined,
          dataUrl: m.blob ? await blobToDataUrl(m.blob) : undefined,
        })),
      );
      const payload = {
        app: "Evermore",
        version: 1,
        exportedAt: new Date().toISOString(),
        account: { name: user.name, email: user.email, createdAt: user.createdAt, settings: user.settings },
        entries,
        media: mediaExport,
        collections,
        writings,
        letters,
        reflections,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      downloadBlob(blob, `evermore-${new Date().toISOString().slice(0, 10)}.json`);
      notify("Your archive has been exported.");
    } catch {
      notify("The export couldn't be completed. Please try again.", "rose");
    } finally {
      setExporting(false);
    }
  };

  const byYear = Array.from(new Set(entries.map((e) => yearOf(e.date)))).sort((a, b) => b.localeCompare(a));

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Your account and your boundaries"
        title={<>Settings &amp; <em className="italic text-[var(--olive)]">privacy</em></>}
        description="Your home, your rules. Everything here begins private, and nothing is shared without a deliberate choice."
      />

      <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-12">
          {/* Profile */}
          <section>
            <h2 className="mb-4 border-b border-[var(--line)] pb-2 font-display text-[1.6rem]">Your details</h2>
            <div className="space-y-4">
              <Field label="Name">
                <div className="flex gap-2">
                  <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await updateName(name);
                      notify("Name updated.");
                    }}
                    disabled={!name.trim() || name === user.name}
                  >
                    <Check size={13} /> Save
                  </Button>
                </div>
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email">
                  <input className={`${inputClass} opacity-70`} value={user.email} readOnly />
                </Field>
                <Field label="Home opened">
                  <input className={`${inputClass} opacity-70`} value={formatMedium(user.createdAt.slice(0, 10))} readOnly />
                </Field>
              </div>
              <p className="text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                Your password is stored only as a salted PBKDF2 hash on this device. It is never sent anywhere.
              </p>
            </div>
          </section>

          {/* Appearance */}
          <section>
            <h2 className="mb-4 border-b border-[var(--line)] pb-2 font-display text-[1.6rem]">The light in the room</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {([
                { key: "light", label: "Antique ivory", desc: "Warm paper, ink, daylight", icon: Sun },
                { key: "dark", label: "After hours", desc: "Deep walnut, lamplight", icon: Moon },
              ] as const).map((t) => (
                <button
                  key={t.key}
                  onClick={() => {
                    document.documentElement.dataset.theme = t.key;
                    localStorage.setItem("evermore.theme", t.key);
                    updateSettings({ theme: t.key });
                  }}
                  className={`flex items-start gap-4 border p-4 text-left transition-colors ${
                    user.settings.theme === t.key ? "border-[var(--olive)] bg-[var(--paper-3)]" : "border-[var(--line)] hover:border-[var(--line-strong)]"
                  }`}
                >
                  <t.icon size={16} strokeWidth={1.4} className="mt-0.5 text-[var(--olive)]" />
                  <span>
                    <span className="block text-[12.5px] text-[var(--ink)]">{t.label}</span>
                    <span className="block text-[10.5px] text-[var(--ink-faint)]">{t.desc}</span>
                  </span>
                  {user.settings.theme === t.key && <Check size={14} className="ml-auto text-[var(--olive)]" />}
                </button>
              ))}
            </div>
          </section>

          {/* Privacy */}
          <section>
            <h2 className="mb-4 border-b border-[var(--line)] pb-2 font-display text-[1.6rem]">Privacy &amp; reflection access</h2>
            <div className="space-y-px border border-[var(--line)] bg-[var(--line)]">
              <div className="flex flex-col gap-3 bg-[var(--paper-3)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Sparkles size={15} strokeWidth={1.4} className="mt-0.5 text-[var(--olive)]" />
                  <div>
                    <p className="text-[12.5px] text-[var(--ink)]">Reflections may read my entries</p>
                    <p className="mt-0.5 max-w-md text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                      Used only to generate summaries you ask for. Never to train models or alter original entries.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => updateSettings({ aiEnabled: !user.settings.aiEnabled })}
                  className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors ${user.settings.aiEnabled ? "border-[var(--olive)] bg-[var(--olive)]" : "border-[var(--line-strong)] bg-[var(--paper-2)]"}`}
                  aria-label="Toggle reflection access"
                  aria-pressed={user.settings.aiEnabled}
                >
                  <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-[var(--paper-3)] shadow-sm transition-all ${user.settings.aiEnabled ? "left-[22px]" : "left-[2px]"}`} />
                </button>
              </div>
              <div id="sharing" className="flex flex-col gap-3 bg-[var(--paper-3)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <Lock size={15} strokeWidth={1.4} className="mt-0.5 text-[var(--olive)]" />
                  <div>
                    <p className="text-[12.5px] text-[var(--ink)]">Default for a new page</p>
                    <p className="mt-0.5 max-w-md text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                      Every page is private unless you deliberately create a share link from the day itself.
                    </p>
                  </div>
                </div>
                <select
                  value={user.settings.shareDefault}
                  onChange={(e) => updateSettings({ shareDefault: e.target.value as "private" | "link" })}
                  className={`${inputClass} w-auto py-1.5 text-[11.5px]`}
                >
                  <option value="private">Private by default</option>
                  <option value="link">Ask each time</option>
                </select>
              </div>
              <div className="flex items-start gap-3 bg-[var(--paper-3)] p-4">
                <ShieldCheck size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[var(--olive)]" />
                <p className="text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                  There is no public profile, feed, follower count or engagement metric anywhere in Evermore. Shared
                  pages are read-only and live only inside their link.
                </p>
              </div>
            </div>
          </section>

          {/* Sample content */}
          <section>
            <h2 className="mb-4 border-b border-[var(--line)] pb-2 font-display text-[1.6rem]">Sample content</h2>
            <div className="flex flex-col gap-4 border border-[var(--line)] bg-[var(--paper-3)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12.5px] text-[var(--ink)]">
                  {samples > 0 ? `${samples} sample items are in this home` : "No sample content remains"}
                </p>
                <p className="mt-1 max-w-md text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                  Sample entries, photographs, writings, letters and collections are fictional and marked
                  “Sample”. Removing them never touches content you created.
                </p>
              </div>
              {samples > 0 ? (
                <Button variant="outline" size="sm" onClick={() => setConfirmSamples(true)} className="shrink-0">
                  <Trash2 size={13} /> Remove samples
                </Button>
              ) : (
                <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--olive)]"><Check size={11} /> Clean</span>
              )}
            </div>
          </section>

          {/* Data */}
          <section>
            <h2 className="mb-4 border-b border-[var(--line)] pb-2 font-display text-[1.6rem]">Your data</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={exportAll} disabled={exporting} className="flex items-start gap-3 border border-[var(--line)] p-4 text-left transition-colors hover:border-[var(--line-strong)] disabled:opacity-50">
                <Download size={16} strokeWidth={1.4} className="mt-0.5 text-[var(--olive)]" />
                <span>
                  <span className="block text-[12.5px] text-[var(--ink)]">{exporting ? "Preparing your archive…" : "Export everything"}</span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-[var(--ink-faint)]">A complete JSON file — entries, media, letters, collections and reflections.</span>
                </span>
              </button>
              <div className="flex items-start gap-3 border border-[var(--line)] p-4">
                <HardDrive size={16} strokeWidth={1.4} className="mt-0.5 text-[var(--olive)]" />
                <div>
                  <p className="text-[12.5px] text-[var(--ink)]">Stored on this device</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--ink-faint)]">
                    {storage ? `${(storage.usage / 1024 / 1024).toFixed(1)} MB used${storage.quota ? ` of ~${(storage.quota / 1024 / 1024 / 1024).toFixed(1)} GB available` : ""}.` : "Your entries and media live in a private IndexedDB store in this browser."}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 border border-[var(--line)] bg-[var(--paper-2)]/50 p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">For deployment</p>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-faint)]">
                This build keeps your archive client-side, which is private but tied to this browser. The included
                Supabase schema and migration notes describe how to move persistence, auth and media storage to
                Postgres with row-level security for a multi-device deployment.
              </p>
            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-8">
          <section className="border border-[var(--line)] bg-[var(--paper-3)] p-5">
            <p className="u-label mb-3">Your home at a glance</p>
            <dl className="space-y-3 text-[12px]">
              {[
                ["Entries", entries.length],
                ["Photographs & film", media.length],
                ["Writings", writings.length],
                ["Letters", letters.length],
                ["Collections", collections.length],
                ["Reflections", reflections.length],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex items-baseline justify-between border-b border-[var(--line)] pb-2 last:border-0 last:pb-0">
                  <dt className="text-[var(--ink-faint)]">{label}</dt>
                  <dd className="font-display text-[1.15rem] leading-none">{value}</dd>
                </div>
              ))}
            </dl>
            {byYear.length > 0 && (
              <p className="mt-4 text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                Years kept: {byYear.join(" · ")}
              </p>
            )}
          </section>

          <section className="border border-[var(--line)] p-5">
            <p className="u-label mb-3">Account</p>
            <div className="space-y-2">
              <button
                onClick={async () => {
                  await signOut();
                  router.push("/");
                }}
                className="flex w-full items-center gap-2 border border-[var(--line)] px-3 py-2.5 text-left text-[11.5px] text-[var(--ink-soft)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
              >
                <LogOut size={13} /> Sign out
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex w-full items-center gap-2 border border-[rgba(196,154,145,0.5)] px-3 py-2.5 text-left text-[11.5px] text-[var(--rose)] transition-colors hover:bg-[rgba(196,154,145,0.08)]"
              >
                <Trash2 size={13} /> Delete account &amp; data
              </button>
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-[var(--ink-faint)]">
              Deleting removes your profile, entries, media, letters and reflections from this device. Export a
              copy first if you might want one.
            </p>
          </section>

          <section className="border-l border-[var(--rose)] pl-5">
            <p className="font-serif text-[12.5px] italic leading-relaxed text-[var(--ink-soft)]">
              “The house is yours. The door has a lock. Take your time.”
            </p>
            <p className="mt-2 text-[9.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Evermore · private by design</p>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmSamples}
        title="Remove all sample content?"
        description="The fictional sample entries, photographs, letters, writings and collections will be deleted. Anything you have created yourself stays exactly where it is."
        confirmLabel="Remove samples"
        onCancel={() => setConfirmSamples(false)}
        onConfirm={removeSampleContent}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account?"
        description="Every entry, photograph, letter and reflection in this home will be permanently removed from this device. This cannot be undone."
        confirmLabel="Delete everything"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteAccount();
          router.push("/");
        }}
      />
    </div>
  );
}
