"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-[#d6ddd9] bg-white px-3 py-2 text-[14px] text-[#17241f] shadow-sm outline-none transition focus:border-[#147a5c] focus:ring-2 focus:ring-[#147a5c]/20";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-[#17241f]">{label}</label>
      {children}
      {hint && <p className="text-[12px] leading-relaxed text-[#6b7a73]">{hint}</p>}
    </div>
  );
}

type TextProps = { label: string; value: string; onChange: (value: string) => void; hint?: ReactNode; placeholder?: string };

export function TextField({ label, value, onChange, hint, placeholder }: TextProps) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} className={inputClass} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, rows = 3, placeholder }: TextProps & { rows?: number }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea id={id} rows={rows} className={`${inputClass} resize-y leading-relaxed`} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </Field>
  );
}

/** Headline with the site's formatting rules: new line = line break, *text* = gold italic. */
export function TitleField({ label = "Heading", value, onChange }: Omit<TextProps, "label"> & { label?: string }) {
  const lines = Math.max(2, value.split("\n").length);
  return (
    <TextArea
      label={label}
      value={value}
      onChange={onChange}
      rows={lines}
      hint={<>Press Enter for a new line. Wrap words in <code className="rounded bg-[#edf5f0] px-1">*stars*</code> to show them in the italic accent style.</>}
    />
  );
}

export function ToggleField({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (value: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" className="mt-1 h-4 w-4 accent-[#147a5c]" checked={value} onChange={(event) => onChange(event.target.checked)} />
      <span>
        <span className="block text-[13px] font-semibold text-[#17241f]">{label}</span>
        {hint && <span className="block text-[12px] text-[#6b7a73]">{hint}</span>}
      </span>
    </label>
  );
}

export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select id={id} className={inputClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </Field>
  );
}

export function ColorField({ label, value, onChange, hint }: TextProps) {
  const id = useId();
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <div className="flex items-center gap-3">
        <input
          type="color"
          aria-label={`${label} colour picker`}
          className="h-10 w-14 cursor-pointer rounded-lg border border-[#d6ddd9] bg-white p-1"
          value={valid ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
        />
        <input id={id} className={`${inputClass} font-mono uppercase ${valid ? "" : "border-[#e2533a]"}`} value={value} maxLength={7} onChange={(event) => onChange(event.target.value)} />
      </div>
    </Field>
  );
}

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const iconButton = "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#56655f] transition hover:bg-[#edf5f0] hover:text-[#0b3b30] disabled:opacity-30 disabled:hover:bg-transparent";

/** A list of single lines, e.g. services or keywords. */
export function StringListField({ label, values, onChange, hint, addLabel = "Add line", multiline = false }: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  hint?: ReactNode;
  addLabel?: string;
  multiline?: boolean;
}) {
  return (
    <Field label={label} hint={hint}>
      <div className="space-y-2">
        {values.map((value, index) => (
          <div key={index} className="flex items-start gap-1.5">
            {multiline ? (
              <textarea rows={3} aria-label={`${label} ${index + 1}`} className={`${inputClass} resize-y`} value={value} onChange={(event) => onChange(values.map((item, i) => (i === index ? event.target.value : item)))} />
            ) : (
              <input aria-label={`${label} ${index + 1}`} className={inputClass} value={value} onChange={(event) => onChange(values.map((item, i) => (i === index ? event.target.value : item)))} />
            )}
            <button type="button" className={iconButton} title="Move up" disabled={index === 0} onClick={() => onChange(moveItem(values, index, index - 1))}><ArrowUp size={15} /></button>
            <button type="button" className={iconButton} title="Move down" disabled={index === values.length - 1} onClick={() => onChange(moveItem(values, index, index + 1))}><ArrowDown size={15} /></button>
            <button type="button" className={`${iconButton} hover:!bg-[#fdecea] hover:!text-[#e2533a]`} title="Remove" onClick={() => onChange(values.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
          </div>
        ))}
        <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#b9c6bf] px-3 py-1.5 text-[13px] font-medium text-[#147a5c] hover:border-[#147a5c] hover:bg-[#edf5f0]" onClick={() => onChange([...values, ""])}>
          <Plus size={14} /> {addLabel}
        </button>
      </div>
    </Field>
  );
}

/** A list of cards (team members, solutions, steps…) with add, remove, reorder and collapse. */
export function Repeater<T>({ items, onChange, newItem, itemTitle, addLabel, children, minItems = 0 }: {
  items: T[];
  onChange: (items: T[]) => void;
  newItem: () => T;
  itemTitle: (item: T, index: number) => string;
  addLabel: string;
  minItems?: number;
  children: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(items.length <= 3 ? 0 : null);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={index} className="overflow-hidden rounded-xl border border-[#dfe6e2] bg-white shadow-sm">
            <div className="flex items-center gap-1 pr-2">
              <button type="button" className="flex flex-1 items-center gap-3 px-4 py-3 text-left" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : index)}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf5f0] text-[11px] font-bold text-[#147a5c]">{index + 1}</span>
                <span className="truncate text-[14px] font-semibold text-[#17241f]">{itemTitle(item, index) || "Untitled"}</span>
                <ChevronDown size={16} className={`ml-auto shrink-0 text-[#8a968f] transition ${expanded ? "rotate-180" : ""}`} />
              </button>
              <button type="button" className={iconButton} title="Move up" disabled={index === 0} onClick={() => { onChange(moveItem(items, index, index - 1)); setOpen(expanded ? index - 1 : open); }}><ArrowUp size={15} /></button>
              <button type="button" className={iconButton} title="Move down" disabled={index === items.length - 1} onClick={() => { onChange(moveItem(items, index, index + 1)); setOpen(expanded ? index + 1 : open); }}><ArrowDown size={15} /></button>
              <button
                type="button"
                className={`${iconButton} hover:!bg-[#fdecea] hover:!text-[#e2533a]`}
                title="Remove"
                disabled={items.length <= minItems}
                onClick={() => {
                  if (window.confirm(`Remove “${itemTitle(item, index) || "this item"}”?`)) {
                    onChange(items.filter((_, i) => i !== index));
                    setOpen(null);
                  }
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
            {expanded && (
              <div className="space-y-4 border-t border-[#edf1ef] bg-[#fbfcfb] px-4 py-4">
                {children(item, (patch) => onChange(items.map((current, i) => (i === index ? { ...current, ...patch } : current))), index)}
              </div>
            )}
          </div>
        );
      })}
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#b9c6bf] px-4 py-2 text-[13px] font-semibold text-[#147a5c] hover:border-[#147a5c] hover:bg-[#edf5f0]"
        onClick={() => { onChange([...items, newItem()]); setOpen(items.length); }}
      >
        <Plus size={15} /> {addLabel}
      </button>
    </div>
  );
}

export function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#e3e9e6] bg-white p-6 shadow-[0_1px_2px_rgba(11,59,48,0.04)]">
      <header className="mb-5">
        <h3 className="text-[15px] font-bold text-[#0b3b30]">{title}</h3>
        {description && <p className="mt-1 text-[13px] leading-relaxed text-[#6b7a73]">{description}</p>}
      </header>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 md:grid-cols-2">{children}</div>;
}
