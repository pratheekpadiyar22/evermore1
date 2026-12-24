import { get, put, getAllByUser, remove, STORES } from "./db";
import type { User } from "./types";

const SESSION_KEY = "evermore.session";

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function derive(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 120_000, hash: "SHA-256" },
    keyMaterial,
    256,
  );
  return toBase64(bits);
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const normalized = email.trim().toLowerCase();
  if (!name.trim()) throw new Error("Please tell us your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("That email address doesn't look right.");
  if (password.length < 8) throw new Error("Use at least 8 characters for your password.");

  const existing = await findUserByEmail(normalized);
  if (existing) throw new Error("An account already exists for this email. Try signing in.");

  const salt = randomHex();
  const passwordHash = await derive(password, salt);
  const user: User = {
    id: `usr_${randomHex(8)}`,
    name: name.trim(),
    email: normalized,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
    settings: { theme: "light", aiEnabled: true, shareDefault: "private", promptEnabled: true },
  };
  await put("users", user);
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const normalized = email.trim().toLowerCase();
  const user = await findUserByEmail(normalized);
  if (!user) throw new Error("We couldn't find an account with that email.");
  const hash = await derive(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("That password doesn't match. Please try again.");
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function signOut(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const all = await import("./db").then((m) => m.getAll<User>("users"));
  return all.find((u) => u.email === email);
}

export async function currentUser(): Promise<User | null> {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const user = await get<User>("users", id);
  return user ?? null;
}

export async function updateUser(user: User): Promise<User> {
  await put("users", user);
  return user;
}

export async function createDemoUser(): Promise<User> {
  const existing = await findUserByEmail("demo@evermore.local");
  if (existing) {
    const { seedSampleContent } = await import("./seed");
    await seedSampleContent(existing.id);
    localStorage.setItem(SESSION_KEY, existing.id);
    return existing;
  }
  const salt = randomHex();
  const user: User = {
    id: `usr_demo_${randomHex(3)}`,
    name: "Elena Marlowe",
    email: "demo@evermore.local",
    passwordHash: await derive("evermore-demo", salt),
    salt,
    createdAt: new Date().toISOString(),
    settings: { theme: "light", aiEnabled: true, shareDefault: "private", promptEnabled: true },
    isDemo: true,
  };
  await put("users", user);
  const { seedSampleContent } = await import("./seed");
  await seedSampleContent(user.id);
  localStorage.setItem(SESSION_KEY, user.id);
  return user;
}

export async function deleteAccount(userId: string): Promise<void> {
  for (const store of STORES) {
    if (store === "users") continue;
    const items = await getAllByUser<{ id: string }>(store, userId);
    await Promise.all(items.map((item) => remove(store, item.id)));
  }
  await remove("users", userId);
  localStorage.removeItem(SESSION_KEY);
}

export function sessionExists(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(localStorage.getItem(SESSION_KEY));
}
