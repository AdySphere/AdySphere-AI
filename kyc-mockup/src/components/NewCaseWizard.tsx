import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useStore } from "../store";
import { Btn, Dialog, Field, Pill, RiskGauge, cx } from "./ui";
import { officers, riskFromScore, type KycCase, type PartyType } from "../data";

const STEPS = ["Customer", "Identity", "Screening", "Risk", "Finish"];
const HIGH_RISK = ["Panama", "United Arab Emirates", "Russia", "Iran", "Myanmar", "Nigeria"];
const COUNTRIES = ["United Kingdom", "Germany", "United States", "Singapore", "United Arab Emirates", "Panama", "Brazil", "Chile", "India", "South Africa", "Hong Kong SAR"];

export function NewCaseWizard() {
  const { setWizardOpen, addCase, cases, go, toast, user } = useStore();
  const [step, setStep] = useState(0);
  const [screened, setScreened] = useState<"idle" | "running" | "done">("idle");
  const [f, setF] = useState({
    name: "",
    type: "Business" as PartyType,
    country: "United Kingdom",
    industry: "Commodity Trading",
    email: "",
    phone: "",
    city: "",
    address: "",
    postCode: "",
    dob: "",
    taxId: "",
    docType: "Certificate of Incorporation",
    docNo: "",
    docExpiry: "",
    sourceOfFunds: "Operating revenue",
    volume: "500000",
    channel: "Non face-to-face",
    assignedTo: user,
  });
  const upd = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  const countryPts = HIGH_RISK.includes(f.country) ? 24 : ["Hong Kong SAR", "Singapore", "Brazil", "Chile", "India", "South Africa"].includes(f.country) ? 10 : 5;
  const industryPts = /trad|cash|crypto|real estate|gold|metal/i.test(f.industry) ? 14 : 8;
  const volumePts = Number(f.volume) > 2_000_000 ? 12 : Number(f.volume) > 500_000 ? 8 : 4;
  const channelPts = f.channel === "Non face-to-face" ? 8 : 3;
  const pepPts = screened === "done" && /a/i.test(f.name.slice(0, 1)) ? 10 : 0; // deterministic mock "hit"
  const score = Math.min(100, countryPts + industryPts + volumePts + channelPts + pepPts);

  const canNext = step === 0 ? f.name.trim().length > 1 && f.email.includes("@") : step === 2 ? screened === "done" : true;

  const finish = () => {
    const nextNo = `KYC-${String(Math.max(...cases.map((c) => Number(c.no.split("-")[1]))) + 1).padStart(6, "0")}`;
    const risk = riskFromScore(score);
    const c: KycCase = {
      no: nextNo,
      customerNo: `C${10450 + cases.length}`,
      name: f.name,
      type: f.type,
      country: f.country,
      industry: f.industry,
      email: f.email,
      phone: f.phone,
      address: f.address,
      city: f.city,
      postCode: f.postCode,
      dateOfBirthOrInc: f.dob,
      taxId: f.taxId,
      status: f.docNo ? "In Review" : "Pending Documents",
      risk,
      riskScore: score,
      assignedTo: f.assignedTo,
      createdAt: "2026-12-15",
      dueDate: "2026-12-29",
      nextReview: "—",
      sourceOfFunds: f.sourceOfFunds,
      expectedVolume: Number(f.volume) || 0,
      documents: f.docNo ? [{ id: "D1", type: f.docType, number: f.docNo, issuedBy: "—", expiry: f.docExpiry || "—", status: "Pending" }] : [],
      hits: [
        { id: "H1", list: "Sanctions", source: "OFAC / EU / UN", matchedName: "—", score: 0, status: "Clear" },
        pepPts
          ? { id: "H2", list: "PEP", source: "Global PEP Database", matchedName: f.name.split(" ")[0] + " (similar)", score: 62, status: "Potential Match" }
          : { id: "H2", list: "PEP", source: "Global PEP Database", matchedName: "—", score: 0, status: "Clear" },
      ],
      ubos: [],
      history: [
        { at: "2026-12-15 09:00", by: user, text: "Case created via onboarding wizard" },
        { at: "2026-12-15 09:01", by: "System", text: `Initial screening complete; risk score ${score}` },
      ],
      riskFactors: [
        { factor: "Country / Jurisdiction", value: f.country, weight: 30, points: countryPts },
        { factor: "Industry / Occupation", value: f.industry, weight: 20, points: industryPts },
        { factor: "PEP / Sanctions exposure", value: pepPts ? "Potential match" : "None", weight: 25, points: pepPts },
        { factor: "Product / Service", value: `Expected volume ${f.volume}`, weight: 15, points: volumePts },
        { factor: "Delivery channel", value: f.channel, weight: 10, points: channelPts },
      ],
    };
    addCase(c);
    setWizardOpen(false);
    toast(`${nextNo} created for ${f.name}.`, "success");
    go({ page: "case", no: nextNo });
  };

  return (
    <Dialog
      title="New KYC Onboarding"
      onClose={() => setWizardOpen(false)}
      width={820}
      footer={
        <>
          <Btn onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
            Back
          </Btn>
          {step < STEPS.length - 1 ? (
            <Btn primary onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
              Next
            </Btn>
          ) : (
            <Btn primary onClick={finish}>
              Finish
            </Btn>
          )}
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[170px_1fr]">
        <ol className="space-y-1 text-[13px]">
          {STEPS.map((s, i) => (
            <li key={s} className={cx("flex items-center gap-2 rounded px-2 py-1.5", i === step ? "bg-brand-light font-semibold text-brand-dark" : i < step ? "text-ink" : "text-ink-faint")}>
              <span className={cx("flex h-5 w-5 items-center justify-center rounded-full text-[11px]", i < step ? "bg-brand text-white" : i === step ? "border-2 border-brand" : "border border-ink-faint")}>
                {i < step ? <Check size={12} /> : i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>

        <div className="min-h-[340px]">
          {step === 0 && (
            <>
              <h3 className="mb-1 text-[16px] font-semibold">Who are you onboarding?</h3>
              <p className="mb-4 text-[13px] text-ink-soft">Basic customer details. These create the Customer record in Business Central (blocked until KYC is approved).</p>
              <Field label="Party Type" value={f.type} edit onChange={upd("type")} options={["Business", "Individual"]} />
              <Field label={f.type === "Business" ? "Legal Name *" : "Full Name *"} value={f.name} edit onChange={upd("name")} />
              <Field label="Country/Region" value={f.country} edit onChange={upd("country")} options={COUNTRIES} />
              <Field label={f.type === "Business" ? "Industry" : "Occupation"} value={f.industry} edit onChange={upd("industry")} />
              <Field label="Email *" value={f.email} edit onChange={upd("email")} type="email" />
              <Field label="Phone No." value={f.phone} edit onChange={upd("phone")} />
              <Field label="Address" value={f.address} edit onChange={upd("address")} />
              <Field label="City" value={f.city} edit onChange={upd("city")} />
              <Field label="Assign To" value={f.assignedTo} edit onChange={upd("assignedTo")} options={officers} />
            </>
          )}
          {step === 1 && (
            <>
              <h3 className="mb-1 text-[16px] font-semibold">Identity & documents</h3>
              <p className="mb-4 text-[13px] text-ink-soft">Capture the primary identity document. More can be attached on the case card.</p>
              <Field label={f.type === "Business" ? "Date of Incorporation" : "Date of Birth"} value={f.dob} edit onChange={upd("dob")} type="date" />
              <Field label="Tax / Registration ID" value={f.taxId} edit onChange={upd("taxId")} />
              <Field
                label="Document Type"
                value={f.docType}
                edit
                onChange={upd("docType")}
                options={f.type === "Business" ? ["Certificate of Incorporation", "Trade Licence", "Register of Shareholders"] : ["Passport", "National ID", "Driving Licence"]}
              />
              <Field label="Document No." value={f.docNo} edit onChange={upd("docNo")} />
              <Field label="Expiry Date" value={f.docExpiry} edit onChange={upd("docExpiry")} type="date" />
              <Field label="Source of Funds" value={f.sourceOfFunds} edit onChange={upd("sourceOfFunds")} />
              <Field label="Expected Annual Volume (USD)" value={f.volume} edit onChange={upd("volume")} type="number" />
              <Field label="Onboarding Channel" value={f.channel} edit onChange={upd("channel")} options={["Non face-to-face", "Face-to-face"]} />
              <div className="mt-4 rounded border-2 border-dashed border-line p-6 text-center text-[13px] text-ink-soft">Drag & drop document scans here (mock)</div>
            </>
          )}
          {step === 2 && (
            <>
              <h3 className="mb-1 text-[16px] font-semibold">Sanctions, PEP & adverse media screening</h3>
              <p className="mb-4 text-[13px] text-ink-soft">Screen <b>{f.name}</b> against global lists. In production this calls your screening provider API via Power Automate.</p>
              {screened === "idle" && (
                <Btn
                  primary
                  onClick={() => {
                    setScreened("running");
                    setTimeout(() => setScreened("done"), 1500);
                  }}
                >
                  Run screening
                </Btn>
              )}
              {screened === "running" && (
                <div className="flex items-center gap-2 text-[13px] text-ink-soft">
                  <Loader2 size={16} className="animate-spin text-brand" /> Checking OFAC SDN, EU, UN, UK HMT, PEP and adverse media…
                </div>
              )}
              {screened === "done" && (
                <table className="bc-grid mt-2 w-full">
                  <thead>
                    <tr>
                      <th>List</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["Sanctions (OFAC / EU / UN / HMT)", "Watchlists", "Adverse Media"].map((l) => (
                      <tr key={l}>
                        <td>{l}</td>
                        <td>
                          <Pill value="Clear" />
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td>Politically Exposed Persons</td>
                      <td>{pepPts ? <Pill value="Potential Match" /> : <Pill value="Clear" />}</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </>
          )}
          {step === 3 && (
            <>
              <h3 className="mb-1 text-[16px] font-semibold">Initial risk assessment</h3>
              <p className="mb-4 text-[13px] text-ink-soft">Calculated from your risk matrix. Analysts can adjust it on the case card.</p>
              <div className="flex flex-wrap items-center gap-8">
                <div className="flex flex-col items-center">
                  <RiskGauge score={score} size={180} />
                  <Pill value={riskFromScore(score)} />
                </div>
                <table className="bc-grid flex-1">
                  <tbody>
                    {[
                      ["Country / Jurisdiction", countryPts, 30],
                      ["Industry / Occupation", industryPts, 20],
                      ["PEP / Sanctions", pepPts, 25],
                      ["Product / Volume", volumePts, 15],
                      ["Delivery channel", channelPts, 10],
                    ].map(([l, p, m]) => (
                      <tr key={l}>
                        <td>{l}</td>
                        <td className="text-right tabular-nums">
                          {p} <span className="text-ink-faint">/ {m}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <h3 className="mb-1 text-[16px] font-semibold">Ready to create the KYC case</h3>
              <p className="mb-4 text-[13px] text-ink-soft">Choose Finish to create the case. The customer stays blocked until the case is approved.</p>
              <Field label="Customer" value={f.name} important />
              <Field label="Type / Country" value={`${f.type} · ${f.country}`} />
              <Field label="Risk" value={`${score} (${riskFromScore(score)})`} />
              <Field label="Initial status" value={f.docNo ? "In Review" : "Pending Documents"} />
              <Field label="Assigned to" value={f.assignedTo} />
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}
