"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List, Quote, Redo2, Undo2 } from "lucide-react";
import { useEffect } from "react";

export function RichText({
  value,
  onChange,
  placeholder,
  minHeight = 120,
  autoFocus = false,
  className = "",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  autoFocus?: boolean;
  className?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: false,
      }),
      Placeholder.configure({ placeholder: placeholder || "Begin anywhere…" }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-journal focus:outline-none",
        style: `min-height:${minHeight}px`,
      },
    },
    onUpdate: ({ editor: ed }) => onChange(ed.getHTML()),
  });

  useEffect(() => {
    if (editor && autoFocus) {
      const timeout = window.setTimeout(() => editor.commands.focus("end"), 250);
      return () => window.clearTimeout(timeout);
    }
  }, [editor, autoFocus]);

  if (!editor) {
    return <div className="animate-pulse bg-[var(--paper-2)]" style={{ minHeight }} />;
  }

  return (
    <div className={`group/editor ${className}`}>
      <div className="tiptap-toolbar mb-2 flex items-center gap-0.5 opacity-50 transition-opacity group-focus-within/editor:opacity-100">
        <button
          type="button"
          aria-label="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "is-active" : ""}
        >
          <Bold size={13} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "is-active" : ""}
        >
          <Italic size={13} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Quote"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive("blockquote") ? "is-active" : ""}
        >
          <Quote size={13} strokeWidth={1.6} />
        </button>
        <button
          type="button"
          aria-label="Bullet list"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "is-active" : ""}
        >
          <List size={13} strokeWidth={1.6} />
        </button>
        <span className="mx-1 h-3 w-px bg-[var(--line)]" />
        <button type="button" aria-label="Undo" onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 size={13} strokeWidth={1.6} />
        </button>
        <button type="button" aria-label="Redo" onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 size={13} strokeWidth={1.6} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
