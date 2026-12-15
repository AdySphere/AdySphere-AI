import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Filter, Search, Download, ShieldCheck, ArrowUpDown, X } from "lucide-react";
import { useStore } from "../store";
import { ActionBar, Pill, cx } from "../components/ui";
import { officers, type CaseStatus, type KycCase, type RiskLevel } from "../data";

const STATUSES: CaseStatus[] = ["Open", "Pending Documents", "In Review", "Pending Approval", "Approved", "Rejected"];
const RISKS: RiskLevel[] = ["Low", "Medium", "High"];
type SortKey = keyof Pick<KycCase, "no" | "name" | "country" | "riskScore" | "status" | "dueDate" | "assignedTo">;

export function CaseList({ initialFilter }: { initialFilter?: string }) {
  const { cases, go, setWizardOpen, toast } = useStore();
  const [q, setQ] = useState("");
  const [showFilter, setShowFilter] = useState(true);
  const [status, setStatus] = useState<string>(STATUSES.includes(initialFilter as CaseStatus) ? initialFilter! : "");
  const [risk, setRisk] = useState<string>(RISKS.includes(initialFilter as RiskLevel) ? initialFilter! : "");
  const [activeOnly, setActiveOnly] = useState(initialFilter === "active" || initialFilter === "High");
  const [officer, setOfficer] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "no", dir: -1 });
  const [selected, setSelected] = useState<string | null>(null);

  const rows = useMemo(() => {
    const s = q.toLowerCase();
    return cases
      .filter((c) => !s || [c.no, c.name, c.country, c.customerNo, c.industry].some((v) => v.toLowerCase().includes(s)))
      .filter((c) => !status || c.status === status)
      .filter((c) => !risk || c.risk === risk)
      .filter((c) => !officer || c.assignedTo === officer)
      .filter((c) => !type || c.type === type)
      .filter((c) => !activeOnly || !["Approved", "Rejected"].includes(c.status))
      .sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
  }, [cases, q, status, risk, officer, type, activeOnly, sort]);

  const activeFilters = [status && `Status: ${status}`, risk && `Risk: ${risk}`, officer && `Assigned: ${officer}`, type && `Type: ${type}`, activeOnly && "Active only"].filter(Boolean);
  const clear = () => {
    setStatus("");
    setRisk("");
    setOfficer("");
    setType("");
    setActiveOnly(false);
  };

  const exportCsv = () => {
    const header = ["No.", "Customer No.", "Name", "Type", "Country", "Risk", "Score", "Status", "Assigned To", "Due Date"];
    const lines = rows.map((c) => [c.no, c.customerNo, c.name, c.type, c.country, c.risk, c.riskScore, c.status, c.assignedTo, c.dueDate].map((v) => `"${v}"`).join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "kyc-cases.csv";
    a.click();
    toast("Exported to Excel (CSV).", "success");
  };

  const Th = ({ k, children, className }: { k: SortKey; children: string; className?: string }) => (
    <th className={className}>
      <button onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (s.dir === 1 ? -1 : 1) : 1 }))} className="flex items-center gap-1 hover:text-ink">
        {children}
        <ArrowUpDown size={11} className={sort.key === k ? "text-brand" : "text-ink-faint"} />
      </button>
    </th>
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-3 bg-white px-6 pb-1 pt-4">
        <h1 className="text-[20px] font-semibold">KYC Cases</h1>
        <span className="text-[13px] text-ink-faint">{rows.length} records</span>
      </div>
      <ActionBar
        actions={[
          { label: "New", icon: Plus, primary: true, onClick: () => setWizardOpen(true) },
          { label: "Edit", icon: Pencil, disabled: !selected, onClick: () => selected && go({ page: "case", no: selected }) },
          { label: "Delete", icon: Trash2, disabled: !selected, onClick: () => toast("Deleting KYC cases is disabled in the demo (audit trail).", "warning") },
          "|",
          { label: "Run Screening", icon: ShieldCheck, disabled: !selected, onClick: () => toast(`Screening queued for ${selected}.`, "info") },
          { label: "Open in Excel", icon: Download, onClick: exportCsv },
        ]}
        right={
          <>
            <div className="flex items-center gap-1.5 border-b border-[#8a8886] px-1">
              <Search size={14} className="text-ink-soft" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-40 bg-transparent py-1 text-[13px] outline-none" />
            </div>
            <button onClick={() => setShowFilter(!showFilter)} className={cx("rounded p-1.5 hover:bg-canvas", showFilter && "bg-brand-light text-brand")} aria-label="Toggle filter pane">
              <Filter size={16} />
            </button>
          </>
        }
      />

      <div className="flex min-h-0 flex-1">
        {showFilter && (
          <aside className="w-[230px] shrink-0 space-y-4 overflow-auto border-r border-line bg-white px-4 py-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Filter list by:</span>
              {activeFilters.length > 0 && (
                <button onClick={clear} className="text-brand hover:underline">
                  Clear
                </button>
              )}
            </div>
            {[
              { label: "Status", value: status, set: setStatus, options: STATUSES },
              { label: "Risk Level", value: risk, set: setRisk, options: RISKS },
              { label: "Party Type", value: type, set: setType, options: ["Individual", "Business"] },
              { label: "Assigned To", value: officer, set: setOfficer, options: officers },
            ].map((f) => (
              <label key={f.label} className="block">
                <span className="mb-1 block text-ink-soft">{f.label}</span>
                <select value={f.value} onChange={(e) => f.set(e.target.value)} className="bc-input">
                  <option value="">All</option>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            ))}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} className="accent-brand" />
              Active cases only
            </label>
          </aside>
        )}

        <div className="min-w-0 flex-1 overflow-auto bg-white">
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-line px-4 py-2">
              {activeFilters.map((f) => (
                <span key={f as string} className="flex items-center gap-1 rounded-sm bg-brand-light px-2 py-0.5 text-[12px] text-brand-dark">
                  {f}
                </span>
              ))}
              <button onClick={clear} className="flex items-center gap-0.5 text-[12px] text-ink-soft hover:text-ink">
                <X size={12} /> clear
              </button>
            </div>
          )}
          <table className="bc-grid w-full">
            <thead>
              <tr>
                <th className="w-8" />
                <Th k="no">No.</Th>
                <Th k="name">Customer Name</Th>
                <th>Type</th>
                <Th k="country">Country/Region</Th>
                <Th k="riskScore" className="text-right">
                  Risk Score
                </Th>
                <th>Risk Level</th>
                <Th k="status">Status</Th>
                <th>Alerts</th>
                <Th k="assignedTo">Assigned To</Th>
                <Th k="dueDate">Due Date</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const alerts = c.hits.filter((h) => h.status === "Potential Match").length;
                return (
                  <tr key={c.no} onClick={() => setSelected(c.no)} onDoubleClick={() => go({ page: "case", no: c.no })} className={cx("cursor-default", selected === c.no && "[&>td]:!bg-brand-light")}>
                    <td>
                      <input type="radio" readOnly checked={selected === c.no} className="accent-brand" aria-label={`Select ${c.no}`} />
                    </td>
                    <td>
                      <button onClick={() => go({ page: "case", no: c.no })} className="bc-link">
                        {c.no}
                      </button>
                    </td>
                    <td className="max-w-[260px] truncate">{c.name}</td>
                    <td>{c.type}</td>
                    <td>{c.country}</td>
                    <td className="text-right tabular-nums">{c.riskScore}</td>
                    <td>
                      <Pill value={c.risk} />
                    </td>
                    <td>
                      <Pill value={c.status} />
                    </td>
                    <td>{alerts ? <span className="font-semibold text-[#a4262c]">{alerts}</span> : <span className="text-ink-faint">0</span>}</td>
                    <td>{c.assignedTo}</td>
                    <td>{c.dueDate}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-ink-soft">
                    (There is nothing to show in this view)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
