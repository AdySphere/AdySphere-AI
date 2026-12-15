import { StoreProvider, useStore } from "./store";
import { Shell } from "./components/Shell";
import { Toasts } from "./components/ui";
import { CopilotPane } from "./components/CopilotPane";
import { NewCaseWizard } from "./components/NewCaseWizard";
import { RoleCenter } from "./pages/RoleCenter";
import { CaseList } from "./pages/CaseList";
import { CaseCard } from "./pages/CaseCard";
import { Alerts } from "./pages/Alerts";

function Routes() {
  const { route, wizardOpen } = useStore();
  return (
    <Shell>
      {route.page === "home" && <RoleCenter />}
      {route.page === "cases" && <CaseList key={route.filter ?? "all"} initialFilter={route.filter} />}
      {route.page === "case" && <CaseCard key={route.no} no={route.no} />}
      {route.page === "alerts" && <Alerts />}
      <CopilotPane />
      {wizardOpen && <NewCaseWizard />}
      <Toasts />
    </Shell>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Routes />
    </StoreProvider>
  );
}
