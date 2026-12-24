"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Camera,
  Feather,
  Loader2,
  Mail,
  Mic,
  NotebookPen,
  Square,
  Upload,
} from "lucide-react";
import { Button, Field, Modal, inputClass } from "./ui";
import { plainToHtml, stripHtml } from "@/lib/upload";
import { fileToMedia } from "@/lib/upload";
import { todayISO, nowTime, addMonths } from "@/lib/dates";
import { useEvermore, uid } from "@/lib/store";
import type { Block, Entry, Letter, MediaAsset, Writing, WritingKind } from "@/lib/types";

type View = "menu" | "note" | "writing" | "upload" | "voice" | "event" | "letter";

const options: { key: View; label: string; desc: string; icon: typeof Feather }[] = [
  { key: "note", label: "Write a note", desc: "A thought, a few lines, the shape of today.", icon: NotebookPen },
  { key: "writing", label: "Poetry or a story", desc: "Open a blank page in the library.", icon: Feather },
  { key: "upload", label: "Photographs or video", desc: "Add to your visual archive.", icon: Camera },
  { key: "voice", label: "Record a voice memory", desc: "Your own voice, kept for later.", icon: Mic },
  { key: "event", label: "Save an important event", desc: "A milestone, marked in time.", icon: CalendarClock },
  { key: "letter", label: "Write a letter", desc: "To be opened now, or years from now.", icon: Mail },
];

export function CreateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { user, addMedia, saveEntry, saveWriting, saveLetter, notify } = useEvermore();
  const [view, setView] = useState<View>("menu");
  const [busy, setBusy] = useState(false);

  // note / event
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [eventNote, setEventNote] = useState("");
  const [eventTime, setEventTime] = useState(nowTime());

  // writing
  const [writingTitle, setWritingTitle] = useState("");
  const [writingKind, setWritingKind] = useState<WritingKind>("poem");
  const [writingBody, setWritingBody] = useState("");

  // letter
  const [letterTitle, setLetterTitle] = useState("");
  const [recipient, setRecipient] = useState("");
  const [unlockAt, setUnlockAt] = useState(addMonths(todayISO(), 12));
  const [letterBody, setLetterBody] = useState("");

  // media
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // voice
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [voiceCaption, setVoiceCaption] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setVoiceSupported(typeof window !== "undefined" && Boolean(navigator.mediaDevices && window.MediaRecorder));
  }, []);

  useEffect(() => {
    if (!open) {
      setView("menu");
      setBusy(false);
      setNote("");
      setEventTitle("");
      setEventNote("");
      setWritingTitle("");
      setWritingBody("");
      setLetterTitle("");
      setRecipient("");
      setLetterBody("");
      setUploading(false);
      setVoiceCaption("");
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  if (!user) return null;

  const go = (target: string) => {
    onClose();
    router.push(target);
  };

  const addNote = async () => {
    if (!note.trim()) return;
    setBusy(true);
    const block: Block = { id: uid("blk"), type: "note", html: plainToHtml(note), createdAt: new Date().toISOString() };
    const entry: Entry = {
      id: uid("entry"),
      userId: user.id,
      date,
      title: stripHtml(block.html || "").slice(0, 60) || "A note",
      time: nowTime(),
      tags: [],
      blocks: [block],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveEntry(entry);
    setBusy(false);
    notify("Your note is safely kept.");
    go(`/app/days/${date}`);
  };

  const addEvent = async () => {
    if (!eventTitle.trim()) return;
    setBusy(true);
    const block: Block = {
      id: uid("blk"),
      type: "event",
      title: eventTitle.trim(),
      meta: { time: eventTime, note: eventNote.trim() },
      createdAt: new Date().toISOString(),
    };
    const entry: Entry = {
      id: uid("entry"),
      userId: user.id,
      date,
      title: eventTitle.trim(),
      time: eventTime,
      tags: ["Milestone"],
      blocks: [block],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveEntry(entry);
    setBusy(false);
    notify("The moment is marked in your timeline.");
    go(`/app/days/${date}`);
  };

  const addWriting = async () => {
    if (!writingTitle.trim() && !writingBody.trim()) return;
    setBusy(true);
    const writing: Writing = {
      id: uid("writing"),
      userId: user.id,
      title: writingTitle.trim() || "Untitled",
      kind: writingKind,
      html: plainToHtml(writingBody),
      excerpt: writingBody.trim().slice(0, 140),
      date: todayISO(),
      draft: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveWriting(writing);
    setBusy(false);
    go(`/app/writings/${writing.id}?edit=1`);
  };

  const addLetter = async () => {
    if (!letterTitle.trim()) return;
    setBusy(true);
    const letter: Letter = {
      id: uid("letter"),
      userId: user.id,
      title: letterTitle.trim(),
      recipient: recipient.trim() || "Myself",
      html: plainToHtml(letterBody),
      unlockAt,
      createdAt: new Date().toISOString(),
    };
    await saveLetter(letter);
    setBusy(false);
    notify("Your letter is sealed until the day you chose.");
    go("/app/letters");
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let count = 0;
    for (const file of Array.from(files)) {
      if (file.size > 60 * 1024 * 1024) {
        notify(`${file.name} is over 60MB and was skipped.`, "rose");
        continue;
      }
      const asset = fileToMedia(file, {
        userId: user.id,
        date: todayISO(),
        tags: [],
        caption: "",
      });
      await addMedia(asset);
      count++;
    }
    setUploading(false);
    if (count > 0) {
      notify(`${count} ${count === 1 ? "memory" : "memories"} added to your archive.`);
      go("/app/memories");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        setRecording(false);
        if (blob.size < 500) return;
        setBusy(true);
        const asset = fileToMedia(blob, {
          userId: user.id,
          date: todayISO(),
          name: `Voice memory — ${todayISO()}.webm`,
          caption: voiceCaption || "A voice memory",
          tags: ["Voice"],
        });
        await addMedia(asset);
        const block: Block = {
          id: uid("blk"),
          type: "audio",
          mediaId: asset.id,
          caption: voiceCaption || "A voice memory",
          createdAt: new Date().toISOString(),
        };
        const entry: Entry = {
          id: uid("entry"),
          userId: user.id,
          date: todayISO(),
          title: voiceCaption || "A voice memory",
          time: nowTime(),
          tags: ["Voice"],
          blocks: [block],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await saveEntry(entry);
        setBusy(false);
        notify("Your voice is kept.");
        go(`/app/days/${todayISO()}`);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setSeconds(0);
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      notify("We couldn't reach your microphone. Please allow access and try again.", "rose");
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
  };

  const back = view !== "menu" && !busy && !recording;

  return (
    <Modal open={open} onClose={onClose} title={view === "menu" ? "What would you like to keep?" : undefined} hideHeader={view !== "menu"}>
      {view !== "menu" && (
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper-3)]/95 px-5 py-4 backdrop-blur sm:px-7">
          <button
            onClick={() => setView("menu")}
            disabled={!back}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-40"
          >
            <ArrowLeft size={13} /> All options
          </button>
          <button
            onClick={onClose}
            disabled={recording}
            className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-40"
          >
            Close
          </button>
        </div>
      )}

      {view === "menu" && (
        <div>
          <p className="mb-5 max-w-sm text-[13px] leading-relaxed text-[var(--ink-soft)]">
            Six small doors into the same home. Nothing has to be finished today.
          </p>
          <div className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
            {options.map((opt) => (
              <button
                key={opt.key}
                onClick={() => {
                  if (opt.key === "upload") fileRef.current?.click();
                  else setView(opt.key);
                }}
                className="group flex items-start gap-4 bg-[var(--paper-3)] p-4 text-left transition-colors hover:bg-[var(--paper-2)] sm:p-5"
              >
                <opt.icon size={18} strokeWidth={1.3} className="mt-0.5 shrink-0 text-[var(--olive)] transition-transform group-hover:-translate-y-0.5" />
                <span>
                  <span className="block font-display text-[1.25rem] leading-tight text-[var(--ink)]">{opt.label}</span>
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-[var(--ink-faint)]">{opt.desc}</span>
                </span>
              </button>
            ))}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading && (
            <div className="mt-4 flex items-center gap-2 text-[12px] text-[var(--ink-soft)]">
              <Loader2 size={14} className="animate-spin" /> Adding your memories…
            </div>
          )}
        </div>
      )}

      {view === "note" && (
        <div className="px-5 py-6 sm:px-7">
          <p className="u-label mb-2">A note for</p>
          <h2 className="font-display text-3xl">
            {new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          <div className="mt-5">
            <Field label="Date">
              <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} max="2100-12-31" />
            </Field>
            <Field label="The note" className="mt-4">
              <textarea
                autoFocus
                className={`${inputClass} min-h-[160px] resize-y font-serif text-[15px] leading-relaxed`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="The light this evening, a sentence you overheard, the thing you don't want to forget…"
              />
            </Field>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button onClick={addNote} disabled={busy || !note.trim()}>
                {busy ? "Saving…" : "Keep this note"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {view === "writing" && (
        <div className="px-5 py-6 sm:px-7">
          <h2 className="font-display text-3xl">Open a new page.</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-[1.4fr_0.6fr]">
            <Field label="Title">
              <input autoFocus className={inputClass} value={writingTitle} onChange={(e) => setWritingTitle(e.target.value)} placeholder="Untitled" />
            </Field>
            <Field label="Form">
              <select className={inputClass} value={writingKind} onChange={(e) => setWritingKind(e.target.value as WritingKind)}>
                <option value="poem">Poem</option>
                <option value="story">Story</option>
                <option value="essay">Essay</option>
                <option value="reflection">Reflection</option>
                <option value="other">Something else</option>
              </select>
            </Field>
          </div>
          <Field label="Beginning" className="mt-4">
            <textarea
              className={`${inputClass} min-h-[180px] resize-y font-serif text-[15px] leading-relaxed`}
              value={writingBody}
              onChange={(e) => setWritingBody(e.target.value)}
              placeholder="You can begin badly. That is what first pages are for."
            />
          </Field>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={addWriting} disabled={busy || (!writingTitle.trim() && !writingBody.trim())}>
              {busy ? "Opening…" : "Open the page"}
            </Button>
          </div>
        </div>
      )}

      {view === "upload" && (
        <div className="px-5 py-6 sm:px-7">
          <h2 className="font-display text-3xl">Bring a memory in.</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">
            Photographs and video stay private in your archive. Add a caption later, or never.
          </p>
          <div
            className="mt-6 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[var(--line-strong)] px-6 py-12 text-center transition-colors hover:bg-[var(--paper-2)]"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
          >
            <Upload size={22} strokeWidth={1.2} className="text-[var(--olive)]" />
            <p className="mt-4 font-serif text-[14px] italic text-[var(--ink-soft)]">Choose files, or drop them here</p>
            <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">Up to 60MB each</p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading && (
            <div className="mt-4 flex items-center gap-2 text-[12px] text-[var(--ink-soft)]">
              <Loader2 size={14} className="animate-spin" /> Adding your memories…
            </div>
          )}
        </div>
      )}

      {view === "voice" && (
        <div className="px-5 py-6 sm:px-7">
          <h2 className="font-display text-3xl">In your own voice.</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-soft)]">
            A minute is plenty. Say the date, say who was there, say what the room sounded like.
          </p>
          {!voiceSupported && (
            <p className="mt-5 border-l-2 border-[var(--rose)] px-3 py-2 text-[12px]">Recording isn&apos;t available in this browser.</p>
          )}
          <div className="mt-8 flex flex-col items-center border-y border-[var(--line)] py-10">
            <p className="font-display text-[3rem] tabular-nums leading-none">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </p>
            <div className="mt-5 flex h-8 items-center gap-[3px]">
              {Array.from({ length: 32 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-[3px] rounded-full bg-[var(--olive)] transition-all ${
                    recording ? "save-pulse" : ""
                  }`}
                  style={{
                    height: recording ? `${6 + Math.abs(Math.sin(i * 1.7)) * 22}px` : "4px",
                    animationDelay: `${i * 40}ms`,
                  }}
                />
              ))}
            </div>
            <button
              onClick={recording ? stopRecording : startRecording}
              disabled={!voiceSupported || busy}
              className={`mt-7 flex h-16 w-16 items-center justify-center rounded-full border transition-all ${
                recording
                  ? "border-[var(--rose)] bg-[var(--rose)] text-[#302820]"
                  : "border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--paper-2)]"
              } disabled:opacity-40`}
              aria-label={recording ? "Stop recording" : "Start recording"}
            >
              {recording ? <Square size={18} fill="currentColor" /> : <Mic size={22} strokeWidth={1.3} />}
            </button>
            <p className="mt-4 text-[10.5px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
              {recording ? "Recording — tap to finish" : busy ? "Saving your voice…" : "Tap to record"}
            </p>
          </div>
          <Field label="A caption, if you like" className="mt-5">
            <input className={inputClass} value={voiceCaption} onChange={(e) => setVoiceCaption(e.target.value)} placeholder="Kitchen, Sunday morning" />
          </Field>
        </div>
      )}

      {view === "event" && (
        <div className="px-5 py-6 sm:px-7">
          <h2 className="font-display text-3xl">Mark the moment.</h2>
          <div className="mt-5 space-y-4">
            <Field label="What happened">
              <input autoFocus className={inputClass} value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Moved into the new flat" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date">
                <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
              <Field label="Time">
                <input type="time" className={inputClass} value={eventTime} onChange={(e) => setEventTime(e.target.value)} />
              </Field>
            </div>
            <Field label="Anything else">
              <textarea
                className={`${inputClass} min-h-[100px] resize-y font-serif`}
                value={eventNote}
                onChange={(e) => setEventNote(e.target.value)}
                placeholder="The weather, who was there, how it felt."
              />
            </Field>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={addEvent} disabled={busy || !eventTitle.trim()}>{busy ? "Saving…" : "Mark this day"}</Button>
          </div>
        </div>
      )}

      {view === "letter" && (
        <div className="px-5 py-6 sm:px-7">
          <h2 className="font-display text-3xl">A letter across time.</h2>
          <div className="mt-5 space-y-4">
            <Field label="Title">
              <input autoFocus className={inputClass} value={letterTitle} onChange={(e) => setLetterTitle(e.target.value)} placeholder="To Elena, one year from now" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="To">
                <input className={inputClass} value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="Myself" />
              </Field>
              <Field label="Unlocks on">
                <input type="date" className={inputClass} value={unlockAt} min={todayISO()} onChange={(e) => setUnlockAt(e.target.value)} />
              </Field>
            </div>
            <Field label="The letter">
              <textarea
                className={`${inputClass} min-h-[150px] resize-y font-serif text-[14.5px] leading-relaxed`}
                value={letterBody}
                onChange={(e) => setLetterBody(e.target.value)}
                placeholder="Dear future me…"
              />
            </Field>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={addLetter} disabled={busy || !letterTitle.trim()}>{busy ? "Sealing…" : "Seal this letter"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
