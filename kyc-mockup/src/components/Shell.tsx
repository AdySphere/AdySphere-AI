import type { ReactNode } from "react";
import { Bell, Grip, HelpCircle, Search, Settings, Sparkles, RotateCcw } from "lucide-react";
import { cx } from "./ui";
import { isEmbedded, resetDemo, useStore } from "../store";

export function Shell({ children }: { children: ReactNode }) {
  const { route, go, setCopilotOpen, copilotOpen, cases } = useStore();
  const openAlerts = cases.flatMap((c) => c.hits).filter((h) => h.status === "Potential Match").length;

  const nav = [
    { label: "Home", active: route.page === "home", onClick: () => go({ page: "home" }) },
    { label: "KYC Cases", active: route.page === "cases" || route.page === "case", onClick: () => go({ page: "cases" }) },
    { label: "Screening Alerts", active: route.page === "alerts", onClick: () => go({ page: "alerts" }), count: openAlerts },
    { label: "Customers", onClick: () => go({ page: "cases" }) },
    { label: "Reports", onClick: () => go({ page: "home" }) },
  ];

  return (
    <div className="flex h-full flex-col">
      {!isEmbedded && (
        <header className="flex h-12 shrink-0 items-center gap-3 bg-shell px-3 text-white">
          <button className="rounded p-1.5 hover:bg-white/10" aria-label="App launcher">
            <Grip size={18} />
          </button>
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold">AdySphere</span>
            <span className="text-[15px] font-light text-white/80">KYC & Compliance</span>
          </div>
          <span className="ml-2 hidden rounded-sm bg-[#c19c00] px-1.5 py-px text-[11px] font-semibold text-black sm:inline">MVP DEMO</span>
          <div className="mx-auto hidden w-full max-w-md items-center gap-2 rounded-sm bg-white/95 px-3 py-1.5 text-ink md:flex">
            <Search size={14} className="text-ink-soft" />
            <input placeholder="Tell me what you want to do" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-faint" />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setCopilotOpen(!copilotOpen)}
              className={cx("flex items-center gap-1.5 rounded px-2 py-1.5 text-[13px] hover:bg-white/10", copilotOpen && "bg-white/15")}
            >
              <Sparkles size={16} className="text-[#ffd76a]" /> <span className="hidden sm:inline">AI Assist</span>
            </button>
            <button className="rounded p-1.5 hover:bg-white/10" aria-label="Notifications">
              <Bell size={17} />
            </button>
            <button onClick={resetDemo} title="Reset demo data" className="rounded p-1.5 hover:bg-white/10" aria-label="Reset demo data">
              <RotateCcw size={16} />
            </button>
            <button className="rounded p-1.5 hover:bg-white/10" aria-label="Settings">
              <Settings size={17} />
            </button>
            <button className="rounded p-1.5 hover:bg-white/10" aria-label="Help">
              <HelpCircle size={17} />
            </button>
            <span className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#8764b8] text-[12px] font-semibold">AM</span>
          </div>
        </header>
      )}

      {/* Company + navigation menu (BC role center navigation bar) */}
      <nav className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-white px-4">
        <span className="mr-4 whitespace-nowrap py-2.5 text-[13px] font-semibold text-ink">CRONUS Metals Ltd.</span>
        {nav.map((n) => (
          <button
            key={n.label}
            onClick={n.onClick}
            className={cx(
              "relative whitespace-nowrap px-2.5 py-2.5 text-[13px]",
              n.active ? "font-semibold text-ink after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-full after:bg-brand" : "text-ink-soft hover:text-ink",
            )}
          >
            {n.label}
            {!!n.count && <span className="ml-1.5 rounded-full bg-[#d13438] px-1.5 text-[11px] font-semibold text-white">{n.count}</span>}
          </button>
        ))}
        {isEmbedded && (
          <button onClick={() => setCopilotOpen(!copilotOpen)} className="ml-auto flex items-center gap-1 px-2 py-2 text-[13px] text-brand">
            <Sparkles size={15} /> AI Assist
          </button>
        )}
      </nav>

      <div className="flex min-h-0 flex-1">{children}</div>
    </div>
  );
}
