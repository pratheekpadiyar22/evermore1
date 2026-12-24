"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getAllByUser, put, remove } from "./db";
import {
  currentUser,
  deleteAccount as deleteAccountRecord,
  signOut as signOutSession,
  updateUser,
} from "./auth";
import type {
  Collection,
  Entry,
  Letter,
  MediaAsset,
  Reflection,
  User,
  UserSettings,
  Writing,
} from "./types";

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export interface Toast {
  id: string;
  message: string;
  tone: "default" | "rose";
}

interface EvermoreContextValue {
  user: User | null;
  loading: boolean;
  entries: Entry[];
  media: MediaAsset[];
  collections: Collection[];
  writings: Writing[];
  letters: Letter[];
  reflections: Reflection[];
  toasts: Toast[];
  notify: (message: string, tone?: "default" | "rose") => void;
  adoptUser: (user: User) => Promise<void>;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  saveEntry: (entry: Entry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  addMedia: (asset: MediaAsset) => Promise<void>;
  updateMedia: (asset: MediaAsset) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  saveCollection: (collection: Collection) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  saveWriting: (writing: Writing) => Promise<void>;
  deleteWriting: (id: string) => Promise<void>;
  saveLetter: (letter: Letter) => Promise<void>;
  deleteLetter: (id: string) => Promise<void>;
  saveReflection: (reflection: Reflection) => Promise<void>;
  deleteReflection: (id: string) => Promise<void>;
  removeSampleContent: () => Promise<void>;
}

const EvermoreContext = createContext<EvermoreContextValue | null>(null);

const empty = {
  entries: [] as Entry[],
  media: [] as MediaAsset[],
  collections: [] as Collection[],
  writings: [] as Writing[],
  letters: [] as Letter[],
  reflections: [] as Reflection[],
};

function byDateDesc<T extends { date?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => ((a.date || "") < (b.date || "") ? 1 : (a.date || "") > (b.date || "") ? -1 : 0));
}

export function EvermoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [writings, setWritings] = useState<Writing[]>([]);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: "default" | "rose" = "default") => {
    const id = uid("toast");
    setToasts((t) => [...t, { id, message, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const loadAll = useCallback(async (u: User) => {
    const [e, m, c, w, l, r] = await Promise.all([
      getAllByUser<Entry>("entries", u.id),
      getAllByUser<MediaAsset>("media", u.id),
      getAllByUser<Collection>("collections", u.id),
      getAllByUser<Writing>("writings", u.id),
      getAllByUser<Letter>("letters", u.id),
      getAllByUser<Reflection>("reflections", u.id),
    ]);
    setEntries(byDateDesc(e));
    setMedia(byDateDesc(m));
    setCollections([...c].sort((a, b) => a.name.localeCompare(b.name)));
    setWritings(byDateDesc(w));
    setLetters([...l].sort((a, b) => b.unlockAt.localeCompare(a.unlockAt)));
    setReflections([...r].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }, []);

  const adoptUser = useCallback(
    async (u: User) => {
      setUser(u);
      await loadAll(u);
      setLoading(false);
    },
    [loadAll],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const u = await currentUser();
        if (cancelled) return;
        if (u) {
          setUser(u);
          await loadAll(u);
        }
      } catch (err) {
        console.error("Failed to restore session", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  useEffect(() => {
    const theme = user?.settings.theme || (localStorage.getItem("evermore.theme") as "light" | "dark") || "light";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("evermore.theme", theme);
  }, [user?.settings.theme]);

  const refresh = useCallback(async () => {
    if (user) await loadAll(user);
  }, [user, loadAll]);

  const signOut = useCallback(async () => {
    await signOutSession();
    setUser(null);
    setEntries([]);
    setMedia([]);
    setCollections([]);
    setWritings([]);
    setLetters([]);
    setReflections([]);
  }, []);

  const deleteAccount = useCallback(async () => {
    if (!user) return;
    await deleteAccountRecord(user.id);
    setUser(null);
    setEntries([]);
    setMedia([]);
    setCollections([]);
    setWritings([]);
    setLetters([]);
    setReflections([]);
  }, [user]);

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      if (!user) return;
      const next = { ...user, settings: { ...user.settings, ...patch } };
      setUser(next);
      await updateUser(next);
    },
    [user],
  );

  const updateName = useCallback(
    async (name: string) => {
      if (!user) return;
      const next = { ...user, name: name.trim() || user.name };
      setUser(next);
      await updateUser(next);
    },
    [user],
  );

  const saveEntry = useCallback(async (entry: Entry) => {
    await put("entries", entry);
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.id === entry.id);
      const next = idx >= 0 ? prev.map((e) => (e.id === entry.id ? entry : e)) : [entry, ...prev];
      return byDateDesc(next);
    });
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    await remove("entries", id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addMedia = useCallback(async (asset: MediaAsset) => {
    await put("media", asset);
    setMedia((prev) => byDateDesc([asset, ...prev]));
  }, []);

  const updateMedia = useCallback(async (asset: MediaAsset) => {
    await put("media", asset);
    setMedia((prev) => byDateDesc(prev.map((m) => (m.id === asset.id ? asset : m))));
  }, []);

  const deleteMedia = useCallback(async (id: string) => {
    await remove("media", id);
    setMedia((prev) => prev.filter((m) => m.id !== id));
    setCollections((prev) => {
      const updated = prev.map((c) => ({ ...c, mediaIds: c.mediaIds.filter((m) => m !== id) }));
      updated.forEach((c) => void put("collections", c));
      return updated;
    });
    setEntries((prev) => {
      const changed: Entry[] = [];
      const updated = prev.map((e) => {
        if (!e.blocks.some((b) => b.mediaId === id)) return e;
        const next = { ...e, blocks: e.blocks.filter((b) => b.mediaId !== id), updatedAt: new Date().toISOString() };
        changed.push(next);
        return next;
      });
      changed.forEach((e) => void put("entries", e));
      return updated;
    });
  }, []);

  const saveCollection = useCallback(async (collection: Collection) => {
    await put("collections", collection);
    setCollections((prev) => {
      const exists = prev.some((c) => c.id === collection.id);
      return (exists ? prev.map((c) => (c.id === collection.id ? collection : c)) : [...prev, collection]).sort(
        (a, b) => a.name.localeCompare(b.name),
      );
    });
  }, []);

  const deleteCollection = useCallback(async (id: string) => {
    await remove("collections", id);
    setCollections((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const saveWriting = useCallback(async (writing: Writing) => {
    await put("writings", writing);
    setWritings((prev) => {
      const exists = prev.some((w) => w.id === writing.id);
      return byDateDesc(exists ? prev.map((w) => (w.id === writing.id ? writing : w)) : [writing, ...prev]);
    });
  }, []);

  const deleteWriting = useCallback(async (id: string) => {
    await remove("writings", id);
    setWritings((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const saveLetter = useCallback(async (letter: Letter) => {
    await put("letters", letter);
    setLetters((prev) => {
      const exists = prev.some((l) => l.id === letter.id);
      return (exists ? prev.map((l) => (l.id === letter.id ? letter : l)) : [letter, ...prev]).sort((a, b) =>
        b.unlockAt.localeCompare(a.unlockAt),
      );
    });
  }, []);

  const deleteLetter = useCallback(async (id: string) => {
    await remove("letters", id);
    setLetters((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const saveReflection = useCallback(async (reflection: Reflection) => {
    await put("reflections", reflection);
    setReflections((prev) => [reflection, ...prev]);
  }, []);

  const deleteReflection = useCallback(async (id: string) => {
    await remove("reflections", id);
    setReflections((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const removeSampleContent = useCallback(async () => {
    const sampleEntries = entries.filter((e) => e.sample);
    const sampleMedia = media.filter((m) => m.sample);
    const sampleCollections = collections.filter((c) => c.sample);
    const sampleWritings = writings.filter((w) => w.sample);
    const sampleLetters = letters.filter((l) => l.sample);
    const sampleReflections = reflections.filter((r) => r.sample);
    await Promise.all([
      ...sampleEntries.map((e) => remove("entries", e.id)),
      ...sampleMedia.map((m) => remove("media", m.id)),
      ...sampleCollections.map((c) => remove("collections", c.id)),
      ...sampleWritings.map((w) => remove("writings", w.id)),
      ...sampleLetters.map((l) => remove("letters", l.id)),
      ...sampleReflections.map((r) => remove("reflections", r.id)),
    ]);
    setEntries((prev) => prev.filter((e) => !e.sample));
    setMedia((prev) => prev.filter((m) => !m.sample));
    setCollections((prev) => prev.filter((c) => !c.sample));
    setWritings((prev) => prev.filter((w) => !w.sample));
    setLetters((prev) => prev.filter((l) => !l.sample));
    setReflections((prev) => prev.filter((r) => !r.sample));
    notify("Sample content removed. The home is yours now.");
  }, [entries, media, collections, writings, letters, reflections, notify]);

  const value = useMemo<EvermoreContextValue>(
    () => ({
      user,
      loading,
      entries,
      media,
      collections,
      writings,
      letters,
      reflections,
      toasts,
      notify,
      adoptUser,
      refresh,
      signOut,
      deleteAccount,
      updateSettings,
      updateName,
      saveEntry,
      deleteEntry,
      addMedia,
      updateMedia,
      deleteMedia,
      saveCollection,
      deleteCollection,
      saveWriting,
      deleteWriting,
      saveLetter,
      deleteLetter,
      saveReflection,
      deleteReflection,
      removeSampleContent,
    }),
    [
      user,
      loading,
      entries,
      media,
      collections,
      writings,
      letters,
      reflections,
      toasts,
      notify,
      adoptUser,
      refresh,
      signOut,
      deleteAccount,
      updateSettings,
      updateName,
      saveEntry,
      deleteEntry,
      addMedia,
      updateMedia,
      deleteMedia,
      saveCollection,
      deleteCollection,
      saveWriting,
      deleteWriting,
      saveLetter,
      deleteLetter,
      saveReflection,
      deleteReflection,
      removeSampleContent,
    ],
  );

  return (
    <EvermoreContext.Provider value={value}>
      {children}
      <div className="fixed bottom-24 right-4 z-[120] flex flex-col items-end gap-2 sm:bottom-8 sm:right-8">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-fade-up max-w-xs border px-4 py-3 text-[13px] shadow-[var(--shadow-soft)]"
            style={{
              background: t.tone === "rose" ? "var(--rose)" : "var(--walnut)",
              color: t.tone === "rose" ? "var(--walnut)" : "var(--paper)",
              borderColor: "transparent",
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </EvermoreContext.Provider>
  );
}

export function useEvermore(): EvermoreContextValue {
  const ctx = useContext(EvermoreContext);
  if (!ctx) throw new Error("useEvermore must be used inside EvermoreProvider");
  return ctx;
}

export function useMediaUrl(asset?: MediaAsset | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!asset) {
      setUrl(null);
      return;
    }
    if (asset.src) {
      setUrl(asset.src);
      return;
    }
    if (asset.blob) {
      const objectUrl = URL.createObjectURL(asset.blob);
      setUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setUrl(null);
  }, [asset]);
  return url;
}
