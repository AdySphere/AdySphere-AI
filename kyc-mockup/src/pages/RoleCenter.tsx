import { Plus, ShieldAlert, FileSearch, ClipboardCheck, BarChart3 } from "lucide-react";
import { useStore } from "../store";
import { ActionBar, Cue, Pill } from "../components/ui";
import type { CaseStatus, RiskLevel } from "../data";

const TODAY = "2026-12-15";

export function RoleCenter() {
  const { cases, go, setWizardOpen, user } = useStore();
  const active = cases.filter((c) => !["Approved", "Rejected"].includes(c.status));
  const count = (s: CaseStatus) => cases.filter((c) => c.status === s).length;
  const overdue = active.filter((c) => c.dueDate < TODAY).length;
  const dueSoon = active.filter((c) => c.dueDate >= TODAY && c.dueDate <= "2026-12-18").length;
  const alerts = cases.flatMap((c) => c.hits).filter((h) => h.status === "Potential Match").length;
  const expiredDocs = cases.flatMap((c) => c.documents).filter((d) => d.status === "Expired").length;

  const statuses: CaseStatus[] = ["Open", "Pending Documents", "In Review", "Pending Approval", "Approved", "Rejected"];
  const maxStatus = Math.max(...statuses.map(count), 1);
  const risks: { r: RiskLevel; color: string }[] = [
    { r: "Low", color: "#107c10" },
    { r: "Medium", color: "#c19c00" },
    { r: "High", color: "#d13438" },
  ];
  const total = cases.length || 1;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-auto">
      <ActionBar
        actions={[
          { label: "New KYC Case", icon: Plus, primary: true, onClick: () => setWizardOpen(true) },
          { label: "KYC Cases", icon: ClipboardCheck, onClick: () => go({ page: "cases" }) },
          { label: "Screening Alerts", icon: ShieldAlert, onClick: () => go({ page: "alerts" }) },
          { label: "Run Batch Screening", icon: FileSearch },
          { label: "Risk Report", icon: BarChart3 },
        ]}
      />

      <div className="space-y-6 px-6 py-5">
        {/* Headline */}
        <div>
          <p className="text-[13px] text-ink-soft">Headline</p>
          <h1 className="mt-1 text-[26px] font-light text-ink">
            Good morning, {user.split(" ")[0] === "A." ? "Ama" : user}! <span className="text-brand">{overdue + dueSoon} KYC reviews</span> need attention this week.
          </h1>
        </div>

        {/* Cues */}
        <section>
          <h2 className="mb-2 text-[15px] font-semibold">Compliance Activities</h2>
          <div className="flex flex-wrap gap-3">
            <Cue label="Open Cases" value={active.length} onClick={() => go({ page: "cases", filter: "active" })} />
            <Cue label="Pending Documents" value={count("Pending Documents")} accent="#c19c00" onClick={() => go({ page: "cases", filter: "Pending Documents" })} />
            <Cue label="In Review" value={count("In Review")} onClick={() => go({ page: "cases", filter: "In Review" })} />
            <Cue label="Awaiting My Approval" value={count("Pending Approval")} accent="#8764b8" onClick={() => go({ page: "cases", filter: "Pending Approval" })} />
            <Cue label="High Risk (Active)" value={active.filter((c) => c.risk === "High").length} accent="#d13438" onClick={() => go({ page: "cases", filter: "High" })} />
            <Cue label="Screening Alerts" value={alerts} accent="#d13438" onClick={() => go({ page: "alerts" })} />
            <Cue label="Expired Documents" value={expiredDocs} accent="#d13438" onClick={() => go({ page: "cases", filter: "Pending Documents" })} />
            <Cue label="Due ≤ 3 Days" value={dueSoon} accent="#c19c00" onClick={() => go({ page: "cases", filter: "active" })} />
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_1fr_1.2fr]">
          {/* Cases by status chart */}
          <section className="bg-white p-4 shadow-card">
            <h2 className="mb-3 text-[15px] font-semibold">Cases by Status</h2>
            <div className="space-y-2">
              {statuses.map((s) => (
                <button key={s} onClick={() => go({ page: "cases", filter: s })} className="group grid w-full grid-cols-[130px_1fr_28px] items-center gap-2 text-left text-[13px]">
                  <span className="truncate text-ink-soft group-hover:text-brand">{s}</span>
                  <span className="h-4 bg-canvas">
                    <span className="block h-full bg-brand transition-all" style={{ width: `${(count(s) / maxStatus) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold">{count(s)}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Risk distribution donut */}
          <section className="bg-white p-4 shadow-card">
            <h2 className="mb-3 text-[15px] font-semibold">Customer Risk Distribution</h2>
            <div className="flex items-center gap-6">
              <svg viewBox="0 0 42 42" className="h-36 w-36 -rotate-90">
                {(() => {
                  let acc = 0;
                  return risks.map(({ r, color }) => {
                    const pct = (cases.filter((c) => c.risk === r).length / total) * 100;
                    const el = <circle key={r} cx="21" cy="21" r="15.915" fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-acc} />;
                    acc += pct;
                    return el;
                  });
                })()}
              </svg>
              <ul className="space-y-2 text-[13px]">
                {risks.map(({ r, color }) => (
                  <li key={r} className="flex items-center gap-2">
                    <span className="h-3 w-3" style={{ background: color }} />
                    <span className="w-16">{r}</span>
                    <span className="font-semibold">{cases.filter((c) => c.risk === r).length}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* My assigned cases */}
          <section className="bg-white shadow-card">
            <h2 className="px-4 pb-2 pt-4 text-[15px] font-semibold">My Assigned Cases</h2>
            <table className="bc-grid w-full">
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Customer</th>
                  <th>Risk</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {active
                  .filter((c) => c.assignedTo === user)
                  .concat(active.filter((c) => c.assignedTo !== user))
                  .slice(0, 6)
                  .map((c) => (
                    <tr key={c.no} className="cursor-pointer" onClick={() => go({ page: "case", no: c.no })}>
                      <td>
                        <span className="bc-link">{c.no}</span>
                      </td>
                      <td className="max-w-[180px] truncate">{c.name}</td>
                      <td>
                        <Pill value={c.risk} />
                      </td>
                      <td className={c.dueDate < TODAY ? "font-semibold text-[#a4262c]" : ""}>{c.dueDate}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        </div>

        {/* Recent activity */}
        <section className="bg-white p-4 shadow-card">
          <h2 className="mb-3 text-[15px] font-semibold">Recent Activity</h2>
          <ul className="divide-y divide-line text-[13px]">
            {cases
              .flatMap((c) => c.history.map((h) => ({ ...h, no: c.no, name: c.name })))
              .sort((a, b) => b.at.localeCompare(a.at))
              .slice(0, 6)
              .map((h, i) => (
                <li key={i} className="flex items-center gap-4 py-2">
                  <span className="w-32 shrink-0 text-ink-faint">{h.at}</span>
                  <button onClick={() => go({ page: "case", no: h.no })} className="bc-link w-24 shrink-0 text-left">
                    {h.no}
                  </button>
                  <span className="flex-1 truncate">
                    {h.text} <span className="text-ink-faint">— {h.name}</span>
                  </span>
                  <span className="shrink-0 text-ink-soft">{h.by}</span>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
