import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { initialCases, type CaseStatus, type HitStatus, type KycCase } from "./data";

/* ------------------------------------------------------------------ */
/* Routing: hash based so deep links survive inside iframes / add-ins  */
/*   #/            role center                                          */
/*   #/cases       KYC case list                                        */
/*   #/cases/:no   KYC case card                                        */
/*   #/alerts      screening alerts                                     */
/* ------------------------------------------------------------------ */
export type Route =
  | { page: "home" }
  | { page: "cases"; filter?: string }
  | { page: "case"; no: string }
  | { page: "alerts" };

const parseHash = (): Route => {
  const [path, query] = window.location.hash.replace(/^#/, "").split("?");
  const parts = path.split("/").filter(Boolean);
  const params = new URLSearchParams(query ?? "");
  if (parts[0] === "cases" && parts[1]) return { page: "case", no: decodeURIComponent(parts[1]) };
  if (parts[0] === "cases") return { page: "cases", filter: params.get("filter") ?? undefined };
  if (parts[0] === "alerts") return { page: "alerts" };
  return { page: "home" };
};

export const toHash = (r: Route) =>
  r.page === "home" ? "#/" : r.page === "case" ? `#/cases/${encodeURIComponent(r.no)}` : r.page === "cases" ? `#/cases${r.filter ? `?filter=${r.filter}` : ""}` : "#/alerts";

/* ------------------------------------------------------------------ */
/* Embed bridge                                                         */
/*   ?embed=1  hides the app shell (host – BC / Power Apps – owns it)   */
/*   Outgoing:  { source:"adysphere-kyc", type, payload } to parent     */
/*   Incoming:  { target:"adysphere-kyc", type:"navigate"|"openCase" }  */
/* ------------------------------------------------------------------ */
export const isEmbedded = new URLSearchParams(window.location.search).get("embed") === "1";

export const postToHost = (type: string, payload: unknown) => {
  if (window.parent !== window) window.parent.postMessage({ source: "adysphere-kyc", type, payload }, "*");
};

interface Toast {
  id: number;
  kind: "info" | "success" | "warning" | "error";
  text: string;
}

interface Store {
  route: Route;
  go: (r: Route) => void;
  cases: KycCase[];
  getCase: (no: string) => KycCase | undefined;
  updateCase: (no: string, patch: Partial<KycCase>, historyText?: string) => void;
  setStatus: (no: string, status: CaseStatus, note?: string) => void;
  setHitStatus: (no: string, hitId: string, status: HitStatus) => void;
  addCase: (c: KycCase) => void;
  toasts: Toast[];
  toast: (text: string, kind?: Toast["kind"]) => void;
  dismissToast: (id: number) => void;
  copilotOpen: boolean;
  setCopilotOpen: (v: boolean) => void;
  wizardOpen: boolean;
  setWizardOpen: (v: boolean) => void;
  user: string;
}

const Ctx = createContext<Store | null>(null);

const STORAGE_KEY = "adysphere-kyc-cases-v1";
const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(parseHash);
  const [cases, setCases] = useState<KycCase[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as KycCase[]) : initialCases;
    } catch {
      return initialCases;
    }
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const user = "A. Mensah";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch {
      /* storage may be blocked inside some iframes – demo still works in memory */
    }
  }, [cases]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = useCallback((r: Route) => {
    window.location.hash = toHash(r);
    postToHost("navigated", r);
  }, []);

  const toast = useCallback((text: string, kind: Toast["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const updateCase = useCallback(
    (no: string, patch: Partial<KycCase>, historyText?: string) =>
      setCases((cs) =>
        cs.map((c) =>
          c.no === no
            ? { ...c, ...patch, history: historyText ? [...c.history, { at: now(), by: user, text: historyText }] : c.history }
            : c,
        ),
      ),
    [],
  );

  const setStatus = useCallback(
    (no: string, status: CaseStatus, note?: string) => {
      updateCase(no, { status }, note ?? `Status changed to ${status}`);
      postToHost("caseStatusChanged", { no, status });
    },
    [updateCase],
  );

  const setHitStatus = useCallback(
    (no: string, hitId: string, status: HitStatus) =>
      setCases((cs) =>
        cs.map((c) =>
          c.no === no
            ? {
                ...c,
                hits: c.hits.map((h) => (h.id === hitId ? { ...h, status } : h)),
                history: [...c.history, { at: now(), by: user, text: `Screening hit ${hitId} marked as ${status}` }],
              }
            : c,
        ),
      ),
    [],
  );

  const addCase = useCallback((c: KycCase) => {
    setCases((cs) => [c, ...cs]);
    postToHost("caseCreated", { no: c.no, name: c.name });
  }, []);

  // Messages from the host page (BC control add-in, Power Apps, Lovable shell...)
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.target !== "adysphere-kyc") return;
      if (d.type === "openCase" && d.payload?.no) go({ page: "case", no: d.payload.no });
      if (d.type === "navigate" && d.payload?.page) go(d.payload as Route);
      if (d.type === "reset") {
        setCases(initialCases);
        go({ page: "home" });
      }
    };
    window.addEventListener("message", onMsg);
    postToHost("ready", { version: "0.1.0" });
    return () => window.removeEventListener("message", onMsg);
  }, [go]);

  const value = useMemo<Store>(
    () => ({
      route,
      go,
      cases,
      getCase: (no) => cases.find((c) => c.no === no),
      updateCase,
      setStatus,
      setHitStatus,
      addCase,
      toasts,
      toast,
      dismissToast,
      copilotOpen,
      setCopilotOpen,
      wizardOpen,
      setWizardOpen,
      user,
    }),
    [route, go, cases, updateCase, setStatus, setHitStatus, addCase, toasts, toast, dismissToast, copilotOpen, wizardOpen],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
};

export const resetDemo = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.location.hash = "#/";
  window.location.reload();
};
