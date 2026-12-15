import { useEffect, useState } from "react";
import { Sparkles, X, Send } from "lucide-react";
import { useStore } from "../store";
import { fmtMoney, type KycCase } from "../data";

/** Mock AI assistant. Responses are generated locally from case data so the
 *  demo runs offline; swap `summarise` for a call to your LLM endpoint later. */
function summarise(c: KycCase): string[] {
  const openHits = c.hits.filter((h) => h.status === "Potential Match");
  const pendingDocs = c.documents.filter((d) => d.status !== "Verified");
  const pepUbo = c.ubos.filter((u) => u.pep);
  const out = [
    `${c.name} is a ${c.type.toLowerCase()} customer in ${c.country} (${c.industry}) with expected annual volume of ${fmtMoney(c.expectedVolume)}.`,
    `Current risk score is ${c.riskScore}/100 (${c.risk}). Top driver: ${[...c.riskFactors].sort((a, b) => b.points - a.points)[0].factor.toLowerCase()}.`,
  ];
  if (openHits.length) out.push(`${openHits.length} screening hit(s) still need a decision: ${openHits.map((h) => `${h.list} – "${h.matchedName}" (${h.score}%)`).join("; ")}.`);
  if (pendingDocs.length) out.push(`Outstanding documents: ${pendingDocs.map((d) => `${d.type} (${d.status})`).join(", ")}.`);
  if (pepUbo.length) out.push(`Beneficial owner ${pepUbo.map((u) => u.name).join(", ")} is flagged as PEP – Enhanced Due Diligence and senior management sign-off required.`);
  out.push(
    c.risk === "High"
      ? "Recommendation: apply EDD, obtain source-of-wealth evidence and escalate to the MLRO before approval."
      : openHits.length || pendingDocs.length
        ? "Recommendation: resolve the open items above, then send for approval."
        : "Recommendation: standard due diligence is complete – case can be approved.",
  );
  return out;
}

export function CopilotPane() {
  const { copilotOpen, setCopilotOpen, route, getCase, cases } = useStore();
  const current = route.page === "case" ? getCase(route.no) : undefined;
  const [msgs, setMsgs] = useState<{ me?: boolean; text: string | string[] }[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!copilotOpen) return;
    setMsgs([
      current
        ? { text: summarise(current) }
        : {
            text: [
              `You have ${cases.filter((c) => !["Approved", "Rejected"].includes(c.status)).length} open KYC cases, ${cases.filter((c) => c.risk === "High" && c.status !== "Rejected").length} of them high risk.`,
              `${cases.flatMap((c) => c.hits).filter((h) => h.status === "Potential Match").length} screening alerts are waiting for a decision.`,
              "Open a case and I'll summarise it, highlight risk drivers and draft the next action.",
            ],
          },
    ]);
  }, [copilotOpen, current?.no]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!copilotOpen) return null;

  const ask = () => {
    if (!q.trim()) return;
    const answer = current
      ? `Draft note for ${current.no}: "Reviewed ${current.name}. Risk ${current.risk} (${current.riskScore}). ${current.hits.filter((h) => h.status === "Potential Match").length} open screening hit(s). Next step: ${current.status === "Pending Documents" ? "chase outstanding documents" : "complete review and send for approval"}."`
      : "This is a mock assistant for the demo. Connect an LLM endpoint (Azure OpenAI / Claude / Copilot Studio) to answer free-form questions.";
    setMsgs((m) => [...m, { me: true, text: q }, { text: answer }]);
    setQ("");
  };

  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l border-line bg-white">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <Sparkles size={18} className="text-[#8764b8]" />
        <span className="font-semibold">AI Assist</span>
        <span className="rounded-sm bg-[#f3eefa] px-1.5 text-[11px] font-semibold text-[#8764b8]">Preview</span>
        <button onClick={() => setCopilotOpen(false)} className="ml-auto rounded p-1 text-ink-soft hover:bg-canvas">
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 space-y-3 overflow-auto p-4 text-[13px]">
        {msgs.map((m, i) =>
          m.me ? (
            <div key={i} className="ml-8 rounded bg-brand px-3 py-2 text-white">
              {m.text}
            </div>
          ) : (
            <div key={i} className="rounded border border-line bg-[#faf9f8] p-3">
              {Array.isArray(m.text) ? (
                <ul className="list-disc space-y-1.5 pl-4">
                  {m.text.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : (
                m.text
              )}
              <p className="mt-2 text-[11px] text-ink-faint">AI-generated content may be incorrect.</p>
            </div>
          ),
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-line p-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          placeholder={current ? "Ask about this case…" : "Ask a question…"}
          className="bc-input"
        />
        <button onClick={ask} className="rounded p-1.5 text-brand hover:bg-brand-light" aria-label="Send">
          <Send size={16} />
        </button>
      </div>
    </aside>
  );
}
