const DB_NAME = "evermore-db";
const DB_VERSION = 1;

export const STORES = [
  "users",
  "entries",
  "media",
  "collections",
  "writings",
  "letters",
  "reflections",
] as const;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDB(): Promise<IDBDatabase> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser"));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of STORES) {
        if (!db.objectStoreNames.contains(store)) {
          const os = db.createObjectStore(store, { keyPath: "id" });
          if (store !== "users") {
            os.createIndex("userId", "userId", { unique: false });
          }
          if (store === "entries" || store === "media" || store === "writings") {
            os.createIndex("userId_date", ["userId", "date"], { unique: false });
          }
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (os: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const os = transaction.objectStore(store);
        let request: IDBRequest<T>;
        try {
          request = fn(os);
        } catch (err) {
          reject(err);
          return;
        }
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export async function put<T>(store: string, value: T): Promise<T> {
  await tx(store, "readwrite", (os) => os.put(value as unknown as Record<string, unknown>));
  return value;
}

export async function get<T>(store: string, id: string): Promise<T | undefined> {
  return tx<T | undefined>(store, "readonly", (os) => os.get(id) as IDBRequest<T | undefined>);
}

export async function remove(store: string, id: string): Promise<void> {
  await tx(store, "readwrite", (os) => os.delete(id));
}

export async function getAllByUser<T>(store: string, userId: string): Promise<T[]> {
  const db = await openDB();
  return new Promise<T[]>((resolve, reject) => {
    const transaction = db.transaction(store, "readonly");
    const os = transaction.objectStore(store);
    const index = os.index("userId");
    const req = index.getAll(userId);
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

export async function getAll<T>(store: string): Promise<T[]> {
  return tx<T[]>(store, "readonly", (os) => os.getAll() as IDBRequest<T[]>);
}

export async function clearStore(store: string): Promise<void> {
  await tx(store, "readwrite", (os) => os.clear());
}
