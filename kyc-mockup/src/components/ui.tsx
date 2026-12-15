import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, X, Info, CheckCircle2, AlertTriangle, XCircle, type LucideIcon } from "lucide-react";
import type { CaseStatus, DocStatus, HitStatus, RiskLevel } from "../data";
import { useStore } from "../store";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Status pills (BC "StyleExpr" equivalents) ---------- */
const tone = {
  good: "bg-[#dff6dd] text-[#107c10]",
  warn: "bg-[#fff4ce] text-[#8a5a00]",
  bad: "bg-[#fde7e9] text-[#a4262c]",
  info: "bg-brand-light text-brand-dark",
  neutral: "bg-[#edebe9] text-ink-soft",
};
const statusTone: Record<CaseStatus | DocStatus | HitStatus | RiskLevel, keyof typeof tone> = {
  Low: "good",
  Medium: "warn",
  High: "bad",
  Open: "info",
  "Pending Documents": "warn",
  "In Review": "info",
  "Pending Approval": "warn",
  Approved: "good",
  Rejected: "bad",
  Verified: "good",
  Pending: "warn",
  Expired: "bad",
  Clear: "good",
  "Potential Match": "warn",
  Confirmed: "bad",
  "False Positive": "neutral",
};
export function Pill({ value }: { value: keyof typeof statusTone }) {
  return (
    <span className={cx("inline-flex items-center whitespace-nowrap rounded-sm px-1.5 py-px text-[12px] font-semibold", tone[statusTone[value]])}>
      {value}
    </span>
  );
}

/* ---------- Action bar (BC promoted actions) ---------- */
export interface Action {
  label: string;
  icon?: LucideIcon;
  onClick?: () => void;
  disabled?: boolean;
  primary?: boolean;
}
export function ActionBar({ actions, right }: { actions: (Action | "|")[]; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-line bg-white px-3 py-1">
      {actions.map((a, i) =>
        a === "|" ? (
          <span key={i} className="mx-1 h-5 w-px bg-line" />
        ) : (
          <button
            key={a.label}
            onClick={a.onClick}
            disabled={a.disabled}
            className={cx(
              "flex items-center gap-1.5 rounded px-2 py-1.5 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              a.primary ? "font-semibold text-brand hover:bg-brand-light" : "text-ink hover:bg-canvas",
            )}
          >
            {a.icon && <a.icon size={16} className={a.primary ? "text-brand" : "text-brand"} strokeWidth={1.75} />}
            {a.label}
          </button>
        ),
      )}
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </div>
  );
}

/* ---------- FastTab (collapsible card section) ---------- */
export function FastTab({
  title,
  summary,
  children,
  defaultOpen = true,
  badge,
}: {
  title: string;
  summary?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  badge?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-line">
      <button onClick={() => setOpen(!open)} className="group flex w-full items-center gap-2 py-3 text-left">
        {open ? <ChevronDown size={16} className="text-ink-soft" /> : <ChevronRight size={16} className="text-ink-soft" />}
        <h3 className="text-[15px] font-semibold text-ink group-hover:text-brand">{title}</h3>
        {badge}
        {!open && summary && <span className="ml-3 truncate text-[13px] text-ink-soft">{summary}</span>}
      </button>
      {open && <div className="pb-5 pl-6">{children}</div>}
    </section>
  );
}

/* ---------- Field (caption + value, BC two-column layout) ---------- */
export function Field({
  label,
  value,
  edit,
  onChange,
  type = "text",
  options,
  important,
}: {
  label: string;
  value: string | number;
  edit?: boolean;
  onChange?: (v: string) => void;
  type?: string;
  options?: string[];
  important?: boolean;
}) {
  return (
    <div className="grid grid-cols-[minmax(140px,190px)_1fr] items-center gap-3 border-b border-dotted border-line py-[5px] text-[13px]">
      <label className="truncate text-ink-soft" title={label}>
        {label}
      </label>
      {edit && onChange ? (
        options ? (
          <select value={value} onChange={(e) => onChange(e.target.value)} className="bc-input">
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="bc-input" />
        )
      ) : (
        <span className={cx("truncate", important ? "font-semibold text-ink" : "text-ink")}>{value || "—"}</span>
      )}
    </div>
  );
}

export const FieldGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-x-10 md:grid-cols-2">{children}</div>
);

/* ---------- FactBox (right-hand pane part) ---------- */
export function FactBox({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-1.5 px-4 py-2.5 text-left text-[13px] font-semibold text-ink hover:text-brand">
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        {title}
      </button>
      {open && <div className="px-4 pb-3 text-[13px]">{children}</div>}
    </div>
  );
}

export const FactRow = ({ label, value, onClick }: { label: string; value: ReactNode; onClick?: () => void }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-ink-soft">{label}</span>
    {onClick ? (
      <button onClick={onClick} className="font-semibold text-brand hover:underline">
        {value}
      </button>
    ) : (
      <span className="font-semibold text-ink">{value}</span>
    )}
  </div>
);

/* ---------- Cue tile (Role Center) ---------- */
export function Cue({
  label,
  value,
  accent = "#0f6cbd",
  onClick,
}: {
  label: string;
  value: number | string;
  accent?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex h-[108px] w-[132px] flex-col justify-between bg-white p-3 text-left shadow-card transition hover:-translate-y-px hover:shadow-md"
      style={{ borderBottom: `4px solid ${accent}` }}
    >
      <span className="text-[12px] leading-tight text-ink-soft group-hover:text-ink">{label}</span>
      <span className="text-[34px] font-light leading-none text-ink">{value}</span>
    </button>
  );
}

/* ---------- Message bar toasts ---------- */
const toastIcon = { info: Info, success: CheckCircle2, warning: AlertTriangle, error: XCircle };
const toastStyle = {
  info: "border-brand bg-white",
  success: "border-[#107c10] bg-[#f1faf1]",
  warning: "border-[#c19c00] bg-[#fffbe6]",
  error: "border-[#a4262c] bg-[#fdf3f4]",
};
export function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[360px] flex-col gap-2">
      {toasts.map((t) => {
        const I = toastIcon[t.kind];
        return (
          <div key={t.id} className={cx("pointer-events-auto flex items-start gap-2 border-l-4 p-3 text-[13px] shadow-lg animate-in", toastStyle[t.kind])}>
            <I size={16} className="mt-0.5 shrink-0" />
            <span className="flex-1">{t.text}</span>
            <button onClick={() => dismissToast(t.id)} className="text-ink-soft hover:text-ink">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Modal dialog (BC style) ---------- */
export function Dialog({
  title,
  onClose,
  children,
  footer,
  width = 640,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4" onMouseDown={onClose}>
      <div className="flex max-h-[90vh] w-full flex-col bg-white shadow-2xl" style={{ maxWidth: width }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[20px] font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="rounded p-1 text-ink-soft hover:bg-canvas">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-auto px-6 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export const Btn = ({
  children,
  onClick,
  primary,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  disabled?: boolean;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={cx(
      "min-w-[80px] rounded-sm px-4 py-1.5 text-[13px] font-semibold disabled:opacity-40",
      primary ? "bg-brand text-white hover:bg-brand-dark" : "border border-[#8a8886] bg-white text-ink hover:bg-canvas",
    )}
  >
    {children}
  </button>
);

/* ---------- Risk gauge ---------- */
export function RiskGauge({ score, size = 120 }: { score: number; size?: number }) {
  const r = 46;
  const c = Math.PI * r;
  const pct = Math.min(100, Math.max(0, score)) / 100;
  const color = score >= 60 ? "#d13438" : score >= 30 ? "#c19c00" : "#107c10";
  return (
    <svg viewBox="0 0 120 70" width={size} height={(size * 70) / 120} role="img" aria-label={`Risk score ${score}`}>
      <path d="M14 62 A46 46 0 0 1 106 62" fill="none" stroke="#edebe9" strokeWidth="11" />
      <path d="M14 62 A46 46 0 0 1 106 62" fill="none" stroke={color} strokeWidth="11" strokeDasharray={`${c * pct} ${c}`} />
      <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="600" fill="#242424">
        {score}
      </text>
    </svg>
  );
}
