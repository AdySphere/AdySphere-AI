import { useState } from "react";
import { CheckCircle2, XCircle, ShieldCheck, ExternalLink } from "lucide-react";
import { useStore } from "../store";
import { ActionBar, Pill, cx } from "../components/ui";

export function Alerts() {
  const { cases, go, setHitStatus, toast } = useStore();
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const rows = cases
    .flatMap((c) => c.hits.map((h) => ({ ...h, caseNo: c.no, customer: c.name, key: `${c.no}:${h.id}` })))
    .filter((h) => (showAll ? h.status !== "Clear" : h.status === "Potential Match"))
    .sort((a, b) => b.score - a.score);
  const sel = rows.find((r) => r.key === selected);

  const decide = (status: "Confirmed" | "False Positive") => {
    if (!sel) return;
    setHitStatus(sel.caseNo, sel.id, status);
    toast(`${sel.list} hit on ${sel.customer} marked as ${status}.`, status === "Confirmed" ? "warning" : "success");
    setSelected(null);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-3 bg-white px-6 pb-1 pt-4">
        <h1 className="text-[20px] font-semibold">Screening Alerts</h1>
        <span className="text-[13px] text-ink-faint">Sanctions · PEP · Adverse Media · Watchlists</span>
      </div>
      <ActionBar
        actions={[
          { label: "Mark False Positive", icon: CheckCircle2, primary: true, disabled: !sel || sel.status !== "Potential Match", onClick: () => decide("False Positive") },
          { label: "Confirm Match", icon: XCircle, disabled: !sel || sel.status !== "Potential Match", onClick: () => decide("Confirmed") },
          "|",
          { label: "Open KYC Case", icon: ExternalLink, disabled: !sel, onClick: () => sel && go({ page: "case", no: sel.caseNo }) },
          { label: "Re-screen All", icon: ShieldCheck, onClick: () => toast("Batch re-screening queued against 4 lists.", "info") },
        ]}
        right={
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="accent-brand" />
            Show resolved
          </label>
        }
      />
      <div className="flex-1 overflow-auto bg-white">
        <table className="bc-grid w-full">
          <thead>
            <tr>
              <th className="w-8" />
              <th>KYC Case</th>
              <th>Customer</th>
              <th>List</th>
              <th>Source</th>
              <th>Matched Name</th>
              <th className="text-right">Match %</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => (
              <tr key={h.key} onClick={() => setSelected(h.key)} className={cx(selected === h.key && "[&>td]:!bg-brand-light")}>
                <td>
                  <input type="radio" readOnly checked={selected === h.key} className="accent-brand" aria-label={`Select alert ${h.key}`} />
                </td>
                <td>
                  <button onClick={() => go({ page: "case", no: h.caseNo })} className="bc-link">
                    {h.caseNo}
                  </button>
                </td>
                <td>{h.customer}</td>
                <td>{h.list}</td>
                <td>{h.source}</td>
                <td className="font-semibold">{h.matchedName}</td>
                <td className="text-right">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-14 bg-canvas">
                      <span className="block h-full" style={{ width: `${h.score}%`, background: h.score >= 80 ? "#d13438" : h.score >= 60 ? "#c19c00" : "#8a8886" }} />
                    </span>
                    <span className="w-7 tabular-nums">{h.score}</span>
                  </span>
                </td>
                <td>
                  <Pill value={h.status} />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-ink-soft">
                  No open screening alerts. 🎉
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
