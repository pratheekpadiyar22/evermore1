export type BlockType =
  | "note"
  | "journal"
  | "poem"
  | "story"
  | "photo"
  | "video"
  | "audio"
  | "event"
  | "place"
  | "person"
  | "quote";

export interface Block {
  id: string;
  type: BlockType;
  html?: string;
  text?: string;
  mediaId?: string;
  caption?: string;
  title?: string;
  time?: string;
  meta?: Record<string, string>;
  createdAt: string;
}

export interface Entry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  title: string;
  time?: string;
  mood?: string;
  tags: string[];
  blocks: Block[];
  sample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  userId: string;
  name: string;
  mime: string;
  size: number;
  blob?: Blob;
  src?: string;
  kind: "photo" | "video" | "audio";
  caption: string;
  date: string;
  tags: string[];
  createdAt: string;
  sample?: boolean;
}

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string;
  coverMediaId?: string;
  mediaIds: string[];
  entryIds: string[];
  sample?: boolean;
  createdAt: string;
}

export type WritingKind = "poem" | "essay" | "story" | "reflection" | "other";

export interface Writing {
  id: string;
  userId: string;
  title: string;
  kind: WritingKind;
  html: string;
  excerpt: string;
  date: string;
  draft: boolean;
  sample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Letter {
  id: string;
  userId: string;
  title: string;
  recipient: string;
  html: string;
  unlockAt: string; // YYYY-MM-DD
  createdAt: string;
  readAt?: string;
  sample?: boolean;
}

export interface ReflectionSource {
  entryId: string;
  date: string;
  title: string;
}

export interface Reflection {
  id: string;
  userId: string;
  kind: "monthly" | "yearly" | "themes" | "search" | "chapter" | "onthisday";
  title: string;
  body: string;
  sources: ReflectionSource[];
  query?: string;
  createdAt: string;
  sample?: boolean;
}

export interface UserSettings {
  theme: "light" | "dark";
  aiEnabled: boolean;
  shareDefault: "private" | "link";
  promptEnabled: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  settings: UserSettings;
  isDemo?: boolean;
}

export interface SharePayload {
  kind: "entry" | "collection";
  title: string;
  subtitle: string;
  author: string;
  createdAt: string;
  entries?: Entry[];
  media?: { name: string; src?: string; caption?: string; date: string }[];
}
