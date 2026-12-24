"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useMediaUrl } from "@/lib/store";
import type { MediaAsset } from "@/lib/types";

type ButtonVariant = "primary" | "outline" | "ghost" | "rose" | "quiet";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  as = "button",
  href,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  as?: "button" | "link";
  href?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-sans font-medium transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none rounded-[2px]";
  const sizes = {
    sm: "text-[12px] tracking-[0.04em] px-3.5 py-2",
    md: "text-[12.5px] tracking-[0.05em] px-5 py-3",
    lg: "text-[13px] tracking-[0.06em] px-7 py-3.5",
  };
  const variants = {
    primary:
      "bg-[var(--walnut)] text-[var(--paper)] hover:opacity-85 hover:-translate-y-px",
    outline:
      "border border-[var(--line-strong)] text-[var(--ink)] hover:bg-[var(--paper-2)] hover:border-[var(--ink-soft)]",
    ghost: "text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]",
    rose: "bg-[var(--rose)] text-[#302820] hover:opacity-85",
    quiet: "bg-[var(--paper-2)] text-[var(--ink)] hover:bg-[var(--paper-3)]",
  };
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;

  if (as === "link" && href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }

  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

export function IconButton({
  children,
  label,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-soft)] transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink)] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  wide = false,
  hideHeader = false,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  wide?: boolean;
  hideHeader?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div
        className="animate-fade-in absolute inset-0 bg-[rgba(38,30,24,0.52)] backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div
        className={`animate-fade-up relative z-10 max-h-[92dvh] w-full overflow-y-auto border border-[var(--line)] bg-[var(--paper-3)] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.6)] ${
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        } rounded-t-[10px] sm:rounded-[3px]`}
      >
        {!hideHeader && (
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper-3)]/95 px-5 py-4 backdrop-blur sm:px-7">
            <h2 className="font-display text-2xl">{title}</h2>
            <IconButton label="Close" onClick={onClose}>
              <X size={17} strokeWidth={1.5} />
            </IconButton>
          </div>
        )}
        <div className={hideHeader ? "" : "px-5 py-5 sm:px-7 sm:py-6"}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="u-label mb-2 block">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[11.5px] text-[var(--ink-faint)]">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-[2px] border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 font-sans text-[13.5px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--photo)] focus:outline-none transition-colors";

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "rose" | "olive" | "sample" }) {
  const tones = {
    default: "border-[var(--line)] text-[var(--ink-soft)]",
    rose: "border-[var(--rose)] text-[var(--ink)] bg-[rgba(196,154,145,0.12)]",
    olive: "border-[var(--olive)] text-[var(--ink)] bg-[rgba(137,139,114,0.12)]",
    sample: "border-[var(--photo)] text-[var(--ink-soft)] bg-[rgba(183,164,139,0.15)]",
  };
  return (
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 font-sans text-[10px] uppercase tracking-[0.14em] ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function EmptyState({
  eyebrow,
  title,
  children,
  action,
  icon,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[var(--line-strong)] px-6 py-16 text-center">
      {icon && <div className="mb-5 text-[var(--photo)]">{icon}</div>}
      {eyebrow && <p className="u-label mb-3">{eyebrow}</p>}
      <h3 className="font-display text-3xl">{title}</h3>
      {children && <div className="mt-3 max-w-sm text-[13.5px] leading-relaxed text-[var(--ink-soft)]">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-[var(--line)] pb-7 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="u-label mb-3">{eyebrow}</p>}
        <h1 className="font-display text-[2.4rem] leading-[1.05] sm:text-[3.1rem]">{title}</h1>
        {description && (
          <p className="mt-3 max-w-xl font-serif text-[14.5px] italic leading-relaxed text-[var(--ink-soft)]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Photo({
  asset,
  alt,
  className = "",
  onClick,
}: {
  asset?: MediaAsset | null;
  alt?: string;
  className?: string;
  onClick?: () => void;
}) {
  const url = useMediaUrl(asset);
  if (!url) {
    return <div className={`bg-[var(--paper-2)] ${className}`} aria-hidden />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt || asset?.caption || asset?.name || "Memory"}
      className={`${className} ${onClick ? "cursor-zoom-in" : ""}`}
      loading="lazy"
      onClick={onClick}
    />
  );
}

export function SaveStatus({ state }: { state: "saved" | "saving" | "dirty" | "error" }) {
  const label = {
    saved: "Saved",
    saving: "Saving…",
    dirty: "Unsaved changes",
    error: "Couldn't save",
  }[state];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] tracking-[0.08em] ${
        state === "error" ? "text-[var(--rose)]" : "text-[var(--ink-faint)]"
      }`}
      aria-live="polite"
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          state === "saved" ? "bg-[var(--olive)]" : state === "error" ? "bg-[var(--rose)]" : "save-pulse bg-[var(--photo)]"
        }`}
      />
      {label}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="font-serif text-[15px] leading-relaxed text-[var(--ink-soft)]">{description}</p>
      <div className="mt-7 flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant={danger ? "primary" : "rose"}
          onClick={() => {
            onConfirm();
            onCancel();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
