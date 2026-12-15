import { useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Check,
  CheckCircle2,
  XCircle,
  Send,
  Mail,
  ShieldCheck,
  Upload,
  Paperclip,
  Printer,
  Sparkles,
  PanelRightClose,
  PanelRightOpen,
  AlertTriangle,
} from "lucide-react";
import { useStore } from "../store";
import { ActionBar, Btn, Dialog, FactBox, FactRow, FastTab, Field, FieldGrid, Pill, RiskGauge, cx } from "../components/ui";
import { fmtMoney, officers, riskFromScore, type CaseStatus, type KycCase } from "../data";

const FLOW: CaseStatus[] = ["Open", "Pending Documents", "In Review", "Pending Approval", "Approved"];

function Stepper({ status }: { status: CaseStatus }) {
  const idx = status === "Rejected" ? FLOW.length - 1 : FLOW.indexOf(status);
  return (
    <ol className="flex flex-wrap items-center gap-y-2 text-[12px]">
      {FLOW.map((s, i) => {
        const label = status === "Rejected" && i === FLOW.length - 1 ? "Rejected" : s;
        const done = i < idx || (i === idx && (status === "Approved" || status === "Rejected"));
        const current = i === idx;
        return (
          <li key={s} className="flex items-center">
            <span
              className={cx(
                "flex items-center gap-1.5 rounded-full px-2.5 py-1",
                current && status === "Rejected" ? "bg-[#fde7e9] font-semibold text-[#a4262c]" : current ? "bg-brand font-semibold text-white" : done ? "text-brand" : "text-ink-faint",
              )}
            >
              <span
                className={cx(
                  "flex h-4 w-4 items-center justify-center rounded-full border text-[10px]",
                  current ? "border-transparent bg-white/25" : done ? "border-brand bg-brand text-white" : "border-ink-faint",
                )}
              >
                {done && !current ? <Check size={10} /> : i + 1}
              </span>
              {label}
            </span>
            {i < FLOW.length - 1 && <span className={cx("mx-1 h-px w-6", i < idx ? "bg-brand" : "bg-line")} />}
          </li>
        );
      })}
    </ol>
  );
}

export function CaseCard({ no }: { no: string }) {
  const { getCase, go, updateCase, setStatus, setHitStatus, toast, setCopilotOpen, user } = useStore();
  const c = getCase(no);
  const [edit, setEdit] = useState(false);
  const [factbox, setFactbox] = useState(true);
  const [dialog, setDialog] = useState<null | "reject" | "request" | "approve">(null);
  const [note, setNote] = useState("");
  const [screening, setScreening] = useState(false);

  if (!c) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-ink-soft">
        <p>KYC case {no} was not found.</p>
        <Btn onClick={() => go({ page: "cases" })}>Back to list</Btn>
      </div>
    );
  }

  const set = (patch: Partial<KycCase>) => updateCase(c.no, patch);
  const closed = c.status === "Approved" || c.status === "Rejected";
  const openHits = c.hits.filter((h) => h.status === "Potential Match");
  const pendingDocs = c.documents.filter((d) => d.status !== "Verified");
  const blockers = [
    openHits.length && `${openHits.length} unresolved screening hit(s)`,
    pendingDocs.length && `${pendingDocs.length} document(s) not verified`,
    c.hits.some((h) => h.status === "Confirmed") && "confirmed sanctions/PEP match",
  ].filter(Boolean) as string[];

  const runScreening = () => {
    setScreening(true);
    setTimeout(() => {
      setScreening(false);
      updateCase(c.no, {}, "Screening re-run against Sanctions, PEP, Adverse Media & Watchlists");
      toast(`Screening complete for ${c.name}: ${openHits.length} potential match(es).`, openHits.length ? "warning" : "success");
    }, 1400);
  };

  const recalcRisk = (factors = c.riskFactors) => {
    const score = Math.min(100, factors.reduce((a, f) => a + f.points, 0));
    updateCase(c.no, { riskFactors: factors, riskScore: score, risk: riskFromScore(score) }, `Risk score recalculated: ${score}`);
  };

  const uploadDoc = () => {
    const id = `D${c.documents.length + 1}`;
    updateCase(c.no, { documents: [...c.documents, { id, type: "Additional Evidence", number: `UP-${Date.now().toString().slice(-5)}`, issuedBy: "Customer portal", expiry: "—", status: "Pending" }] }, "Document uploaded via customer portal");
    toast("Document uploaded and queued for verification.", "success");
  };

  return (
    <div className="flex min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Page header */}
        <div className="bg-white px-6 pt-3">
          <div className="flex items-center gap-2 text-[13px] text-ink-soft">
            <button onClick={() => go({ page: "cases" })} className="rounded p-1 hover:bg-canvas" aria-label="Back">
              <ArrowLeft size={16} />
            </button>
            <span>KYC CASE CARD</span>
            <span className="mx-1">|</span>
            <span>WORK DATE: 15 DEC 2026</span>
            <span className="ml-auto flex items-center gap-1 text-[12px]">
              {edit ? <span className="text-[#107c10]">● Editing</span> : <span>✓ Saved</span>}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-3 pb-3">
            <h1 className="text-[22px] font-semibold">
              {c.no} · {c.name}
            </h1>
            <Pill value={c.status} />
            <Pill value={c.risk} />
          </div>
          <div className="pb-3">
            <Stepper status={c.status} />
          </div>
        </div>

        <ActionBar
          actions={[
            { label: edit ? "Done" : "Edit", icon: edit ? Check : Pencil, onClick: () => setEdit(!edit), disabled: closed },
            "|",
            { label: "Approve", icon: CheckCircle2, primary: true, disabled: closed, onClick: () => setDialog("approve") },
            { label: "Reject", icon: XCircle, disabled: closed, onClick: () => setDialog("reject") },
            { label: "Send for Approval", icon: Send, disabled: closed || c.status === "Pending Approval", onClick: () => { setStatus(c.no, "Pending Approval", "Sent for approval to Compliance Manager"); toast("Approval request sent to Compliance Manager.", "success"); } },
            { label: "Request Information", icon: Mail, disabled: closed, onClick: () => setDialog("request") },
            "|",
            { label: screening ? "Screening…" : "Run Screening", icon: ShieldCheck, disabled: screening, onClick: runScreening },
            { label: "Attach", icon: Paperclip, onClick: uploadDoc },
            { label: "Print", icon: Printer, onClick: () => window.print() },
            { label: "Summarise", icon: Sparkles, onClick: () => setCopilotOpen(true) },
          ]}
          right={
            <button onClick={() => setFactbox(!factbox)} className="rounded p-1.5 text-ink-soft hover:bg-canvas" aria-label="Toggle FactBox pane">
              {factbox ? <PanelRightClose size={17} /> : <PanelRightOpen size={17} />}
            </button>
          }
        />

        {blockers.length > 0 && !closed && (
          <div className="flex items-center gap-2 border-b border-[#f3d6a6] bg-[#fff4ce] px-6 py-2 text-[13px]">
            <AlertTriangle size={15} className="text-[#8a5a00]" />
            <span>
              <b>Approval blocked:</b> {blockers.join(" · ")}.
            </span>
          </div>
        )}

        <div className="flex-1 overflow-auto bg-white px-6">
          <FastTab title="General" summary={`${c.customerNo} · ${c.type} · ${c.country}`}>
            <FieldGrid>
              <div>
                <Field label="No." value={c.no} />
                <Field label="Customer No." value={c.customerNo} />
                <Field label="Name" value={c.name} edit={edit} onChange={(v) => set({ name: v })} important />
                <Field label="Party Type" value={c.type} edit={edit} onChange={(v) => set({ type: v as KycCase["type"] })} options={["Individual", "Business"]} />
                <Field label="Industry / Occupation" value={c.industry} edit={edit} onChange={(v) => set({ industry: v })} />
                <Field label={c.type === "Business" ? "Date of Incorporation" : "Date of Birth"} value={c.dateOfBirthOrInc} edit={edit} onChange={(v) => set({ dateOfBirthOrInc: v })} type="date" />
              </div>
              <div>
                <Field label="Status" value={c.status} />
                <Field label="Assigned To" value={c.assignedTo} edit={edit} onChange={(v) => set({ assignedTo: v })} options={officers} />
                <Field label="Created" value={c.createdAt} />
                <Field label="Due Date" value={c.dueDate} edit={edit} onChange={(v) => set({ dueDate: v })} type="date" />
                <Field label="Next Periodic Review" value={c.nextReview} />
                <Field label="Tax / Registration ID" value={c.taxId} edit={edit} onChange={(v) => set({ taxId: v })} />
              </div>
            </FieldGrid>
          </FastTab>

          <FastTab title="Address & Contact" summary={`${c.city}, ${c.country}`} defaultOpen={false}>
            <FieldGrid>
              <div>
                <Field label="Address" value={c.address} edit={edit} onChange={(v) => set({ address: v })} />
                <Field label="City" value={c.city} edit={edit} onChange={(v) => set({ city: v })} />
                <Field label="Post Code" value={c.postCode} edit={edit} onChange={(v) => set({ postCode: v })} />
                <Field label="Country/Region" value={c.country} edit={edit} onChange={(v) => set({ country: v })} />
              </div>
              <div>
                <Field label="Email" value={c.email} edit={edit} onChange={(v) => set({ email: v })} />
                <Field label="Phone No." value={c.phone} edit={edit} onChange={(v) => set({ phone: v })} />
                <Field label="Source of Funds" value={c.sourceOfFunds} edit={edit} onChange={(v) => set({ sourceOfFunds: v })} />
                <Field label="Expected Annual Volume" value={edit ? c.expectedVolume : fmtMoney(c.expectedVolume)} edit={edit} onChange={(v) => set({ expectedVolume: Number(v) || 0 })} type="number" />
              </div>
            </FieldGrid>
          </FastTab>

          <FastTab title="Identity Documents" summary={`${c.documents.length} documents · ${pendingDocs.length} outstanding`} badge={pendingDocs.length ? <Pill value="Pending" /> : <Pill value="Verified" />}>
            <div className="mb-2 flex gap-1">
              <button onClick={uploadDoc} className="flex items-center gap-1.5 rounded px-2 py-1 text-[13px] text-brand hover:bg-brand-light">
                <Upload size={14} /> Upload document
              </button>
            </div>
            <table className="bc-grid w-full">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>Number</th>
                  <th>Issued By</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {c.documents.map((d) => (
                  <tr key={d.id}>
                    <td className="font-semibold">{d.type}</td>
                    <td>{d.number}</td>
                    <td>{d.issuedBy}</td>
                    <td className={d.status === "Expired" ? "font-semibold text-[#a4262c]" : ""}>{d.expiry}</td>
                    <td>
                      <Pill value={d.status} />
                    </td>
                    <td className="text-right">
                      {d.status !== "Verified" && !closed && (
                        <button
                          onClick={() => {
                            updateCase(c.no, { documents: c.documents.map((x) => (x.id === d.id ? { ...x, status: "Verified" } : x)) }, `${d.type} verified`);
                            toast(`${d.type} verified.`, "success");
                          }}
                          className="text-[12px] font-semibold text-brand hover:underline"
                        >
                          Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </FastTab>

          <FastTab title="Screening Results" summary={`${c.hits.length} checks · ${openHits.length} open`} badge={openHits.length ? <Pill value="Potential Match" /> : undefined}>
            {c.hits.length === 0 ? (
              <p className="text-[13px] text-ink-soft">No screening run yet. Use Run Screening to check Sanctions, PEP and Adverse Media lists.</p>
            ) : (
              <table className="bc-grid w-full">
                <thead>
                  <tr>
                    <th>List</th>
                    <th>Source</th>
                    <th>Matched Name</th>
                    <th className="text-right">Match %</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {c.hits.map((h) => (
                    <tr key={h.id}>
                      <td className="font-semibold">{h.list}</td>
                      <td>{h.source}</td>
                      <td>{h.matchedName}</td>
                      <td className="text-right tabular-nums">{h.score}</td>
                      <td>
                        <Pill value={h.status} />
                      </td>
                      <td className="space-x-3 text-right">
                        {h.status === "Potential Match" && !closed && (
                          <>
                            <button onClick={() => setHitStatus(c.no, h.id, "False Positive")} className="text-[12px] font-semibold text-brand hover:underline">
                              False positive
                            </button>
                            <button onClick={() => setHitStatus(c.no, h.id, "Confirmed")} className="text-[12px] font-semibold text-[#a4262c] hover:underline">
                              Confirm
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </FastTab>

          {c.type === "Business" && (
            <FastTab title="Ultimate Beneficial Owners" summary={`${c.ubos.length} owners`}>
              <table className="bc-grid w-full">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Nationality</th>
                    <th>Role</th>
                    <th className="text-right">Ownership %</th>
                    <th>PEP</th>
                  </tr>
                </thead>
                <tbody>
                  {c.ubos.map((u) => (
                    <tr key={u.name}>
                      <td className="font-semibold">{u.name}</td>
                      <td>{u.nationality}</td>
                      <td>{u.role}</td>
                      <td className="text-right">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-1.5 w-16 bg-canvas">
                            <span className="block h-full bg-brand" style={{ width: `${u.ownership}%` }} />
                          </span>
                          {u.ownership}%
                        </span>
                      </td>
                      <td>{u.pep ? <span className="font-semibold text-[#a4262c]">Yes</span> : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </FastTab>
          )}

          <FastTab title="Risk Assessment" summary={`Score ${c.riskScore} · ${c.risk}`}>
            <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
              <table className="bc-grid w-full">
                <thead>
                  <tr>
                    <th>Risk Factor</th>
                    <th>Assessment</th>
                    <th className="text-right">Max</th>
                    <th className="text-right">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {c.riskFactors.map((f, i) => (
                    <tr key={f.factor}>
                      <td className="font-semibold">{f.factor}</td>
                      <td>{f.value}</td>
                      <td className="text-right text-ink-faint">{f.weight}</td>
                      <td className="text-right">
                        {edit ? (
                          <input
                            type="number"
                            min={0}
                            max={f.weight}
                            value={f.points}
                            onChange={(e) => {
                              const pts = Math.max(0, Math.min(f.weight, Number(e.target.value) || 0));
                              set({ riskFactors: c.riskFactors.map((x, j) => (j === i ? { ...x, points: pts } : x)) });
                            }}
                            className="bc-input w-16 text-right"
                          />
                        ) : (
                          <span className="tabular-nums">{f.points}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={3} className="text-right font-semibold">
                      Total
                    </td>
                    <td className="text-right font-semibold tabular-nums">{c.riskFactors.reduce((a, f) => a + f.points, 0)}</td>
                  </tr>
                </tbody>
              </table>
              <div className="flex flex-col items-center justify-center gap-2">
                <RiskGauge score={c.riskScore} size={170} />
                <Pill value={c.risk} />
                <button onClick={() => recalcRisk()} className="text-[12px] font-semibold text-brand hover:underline">
                  Recalculate score
                </button>
                <p className="text-center text-[11px] text-ink-faint">{c.risk === "High" ? "Enhanced Due Diligence required" : c.risk === "Medium" ? "Standard Due Diligence" : "Simplified Due Diligence eligible"}</p>
              </div>
            </div>
          </FastTab>

          <FastTab title="Audit Trail" summary={`${c.history.length} entries`} defaultOpen={false}>
            <ol className="relative ml-2 border-l border-line text-[13px]">
              {[...c.history].reverse().map((h, i) => (
                <li key={i} className="mb-3 ml-4">
                  <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand" />
                  <div className="text-ink-faint">
                    {h.at} · {h.by}
                  </div>
                  <div>{h.text}</div>
                </li>
              ))}
            </ol>
          </FastTab>
          <div className="h-8" />
        </div>
      </div>

      {/* FactBox pane */}
      {factbox && (
        <aside className="hidden w-[280px] shrink-0 overflow-auto border-l border-line bg-white lg:block">
          <FactBox title="Risk Score">
            <div className="flex flex-col items-center py-1">
              <RiskGauge score={c.riskScore} />
              <span className="mt-1 text-ink-soft">
                {c.risk} risk · {c.risk === "High" ? "EDD" : c.risk === "Medium" ? "SDD" : "Simplified"}
              </span>
            </div>
          </FactBox>
          <FactBox title="KYC Statistics">
            <FactRow label="Documents verified" value={`${c.documents.length - pendingDocs.length} / ${c.documents.length}`} />
            <FactRow label="Open screening hits" value={openHits.length} />
            <FactRow label="Beneficial owners" value={c.ubos.length} />
            <FactRow label="PEP exposure" value={c.ubos.some((u) => u.pep) || c.hits.some((h) => h.list === "PEP" && h.status !== "False Positive" && h.status !== "Clear") ? "Yes" : "No"} />
            <FactRow label="Expected volume" value={fmtMoney(c.expectedVolume)} />
          </FactBox>
          <FactBox title="Customer Details">
            <FactRow label="Customer No." value={c.customerNo} onClick={() => toast("Would open Customer Card in Business Central.", "info")} />
            <FactRow label="Country" value={c.country} />
            <FactRow label="Balance (LCY)" value={fmtMoney(Math.round(c.expectedVolume / 12))} />
            <FactRow label="Credit Limit" value={c.risk === "High" ? "Blocked" : fmtMoney(Math.round(c.expectedVolume / 6))} />
          </FactBox>
          <FactBox title={`Attachments (${c.documents.length})`}>
            <ul className="space-y-1">
              {c.documents.map((d) => (
                <li key={d.id} className="flex items-center gap-1.5 truncate text-brand">
                  <Paperclip size={12} /> {d.type}.pdf
                </li>
              ))}
            </ul>
          </FactBox>
          <FactBox title="Approval Workflow">
            <ol className="space-y-2">
              {[
                { step: "Analyst review", who: c.assignedTo, done: FLOW.indexOf(c.status) >= 2 || closed },
                { step: "Compliance manager", who: "L. Fischer", done: c.status === "Approved" || c.status === "Rejected" },
                { step: "MLRO sign-off (High risk)", who: "R. Patel", done: c.status === "Approved" && c.risk === "High", skip: c.risk !== "High" },
              ].map((s) => (
                <li key={s.step} className={cx("flex items-start gap-2", s.skip && "opacity-40")}>
                  <span className={cx("mt-0.5 h-3 w-3 shrink-0 rounded-full border", s.done ? "border-[#107c10] bg-[#107c10]" : "border-ink-faint")} />
                  <span>
                    <span className="block">{s.step}</span>
                    <span className="text-[12px] text-ink-faint">{s.skip ? "Not required" : s.who}</span>
                  </span>
                </li>
              ))}
            </ol>
          </FactBox>
        </aside>
      )}

      {/* Dialogs */}
      {dialog === "approve" && (
        <Dialog
          title="Approve KYC case?"
          onClose={() => setDialog(null)}
          width={480}
          footer={
            <>
              <Btn
                primary
                onClick={() => {
                  setStatus(c.no, "Approved", `Approved by ${user}${blockers.length ? " (override: " + blockers.join(", ") + ")" : ""}`);
                  updateCase(c.no, { nextReview: c.risk === "High" ? "2027-06-15" : c.risk === "Medium" ? "2028-12-15" : "2029-12-15" });
                  toast(`${c.no} approved. Customer unblocked for trading.`, "success");
                  setDialog(null);
                }}
              >
                {blockers.length ? "Approve anyway" : "Yes"}
              </Btn>
              <Btn onClick={() => setDialog(null)}>No</Btn>
            </>
          }
        >
          <p className="text-[14px]">
            Do you want to approve <b>{c.name}</b>? The customer will be unblocked in Business Central and the next periodic review scheduled.
          </p>
          {blockers.length > 0 && (
            <div className="mt-3 flex gap-2 border-l-4 border-[#c19c00] bg-[#fffbe6] p-3 text-[13px]">
              <AlertTriangle size={16} className="shrink-0 text-[#8a5a00]" />
              <span>Open items: {blockers.join(", ")}. Approving will be logged as a compliance override.</span>
            </div>
          )}
        </Dialog>
      )}
      {(dialog === "reject" || dialog === "request") && (
        <Dialog
          title={dialog === "reject" ? "Reject KYC case" : "Request information from customer"}
          onClose={() => setDialog(null)}
          width={520}
          footer={
            <>
              <Btn
                primary
                disabled={!note.trim()}
                onClick={() => {
                  if (dialog === "reject") {
                    setStatus(c.no, "Rejected", `Rejected: ${note}`);
                    toast(`${c.no} rejected. Customer blocked (All).`, "error");
                  } else {
                    setStatus(c.no, "Pending Documents", `Information requested: ${note}`);
                    toast(`Request sent to ${c.email}.`, "success");
                  }
                  setNote("");
                  setDialog(null);
                }}
              >
                {dialog === "reject" ? "Reject" : "Send"}
              </Btn>
              <Btn onClick={() => setDialog(null)}>Cancel</Btn>
            </>
          }
        >
          {dialog === "request" && <Field label="To" value={c.email} />}
          <label className="mt-3 block text-[13px]">
            <span className="mb-1 block text-ink-soft">{dialog === "reject" ? "Reason for rejection" : "Message"}</span>
            <textarea
              rows={5}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="bc-input"
              placeholder={dialog === "reject" ? "e.g. Unable to verify source of funds" : `e.g. Please provide: ${pendingDocs.map((d) => d.type).join(", ") || "certified ID copy"}`}
            />
          </label>
        </Dialog>
      )}
    </div>
  );
}
