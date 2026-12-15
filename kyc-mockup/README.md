# AdySphere KYC – Business Central-style mockup

A clickable mockup of a KYC / customer due diligence app, laid out like the Dynamics 365 Business Central
web client and Power Platform model-driven apps:

- **Role Center** with a headline, cue tiles, charts, an assigned-cases list and recent activity
- **List page** (KYC Cases) with an action bar, filter pane, search, sorting and Open in Excel (CSV export)
- **Card page** (KYC Case) with a status stepper, collapsible FastTabs (General, Address, Identity Documents,
  Screening Results, UBOs, Risk Assessment, Audit Trail) and a FactBox pane (risk gauge, stats, attachments,
  approval workflow)
- **Screening Alerts** worklist where you mark hits as false positive or confirmed
- **New KYC Onboarding** wizard in the style of BC assisted setup: customer details, identity, screening, risk score, finish
- **AI Assist** side panel that summarises a case and recommends next steps (mocked locally, no API key needed)
- Approve, reject, request-info and send-for-approval actions, each writing to the audit trail

**Live demo:** https://adysphere-kyc-mockup.vercel.app (embedded mode: https://adysphere-kyc-mockup.vercel.app/?embed=1)

All data is mock data, kept in `localStorage`. The ↺ button in the top bar resets it.

## Stack (Lovable-compatible)

Vite, React 18, TypeScript, Tailwind CSS 3 and lucide-react. This is the same stack Lovable generates, so the
code can be moved into a Lovable project unchanged.

```bash
npm install
```

```bash
npm run dev            # http://localhost:8080
```

```bash
npm run build          # static site in dist/
```

```bash
npm run build:single   # one self-contained HTML file in dist-single/index.html
```

## Hosting

| Target | How |
|---|---|
| **Lovable** | Create a Lovable project, connect it to GitHub, then copy the contents of this folder (`src/`, `index.html`, configs, `package.json`) to the root of that repo. Lovable picks up the changes, and **Publish** gives you a URL. |
| **MVP demo env / any static host** (Vercel, Netlify, Azure Static Web Apps, S3) | Build command `npm run build`, output folder `dist`, root directory `kyc-mockup`. |
| **No server at all** | Share or upload `dist-single/index.html`. It's one file and runs from disk, SharePoint or Teams. |

Routing is hash-based (`#/cases/KYC-000124`) and asset paths are relative, so no rewrite rules are needed
and deep links work inside iframes.

## Embedding

### URL options
- `?embed=1` hides the app's own top bar so the host (BC or Power Apps) supplies the chrome
- `#/`, `#/cases`, `#/cases?filter=High`, `#/cases/KYC-000124` and `#/alerts` deep-link to a page

### postMessage bridge
The app → host messages are `{ source: "adysphere-kyc", type, payload }`:

| type | payload |
|---|---|
| `ready` | `{ version }` |
| `navigated` | the route object |
| `caseStatusChanged` | `{ no, status }` |
| `caseCreated` | `{ no, name }` |

The host → app messages are `{ target: "adysphere-kyc", type, payload }`:

| type | payload |
|---|---|
| `openCase` | `{ no }` |
| `navigate` | `{ page: "home" \| "cases" \| "alerts" }` |
| `reset` | `{}` |

`embed/host-test.html` is a small page that plays the host's role so you can try the bridge locally
(`npm run dev`, then open the file, or pass `?src=https://your-url/`).

### Business Central
`embed/bc-extension/` is a starter AL extension:
- the control add-in `ADY KYC Viewer` loads the app in an iframe and passes its events to AL
- the page `ADY KYC Workspace` (search for "KYC Workspace" in BC) hosts it
- a **KYC Workspace** action is added to the Customer Card

Before you deploy it:
1. `KycAppUrlLbl` in `KycWorkspace.Page.al` points at the Vercel demo. Change it if you host somewhere else.
2. Check `application`/`runtime` in `app.json` against your BC version.
3. Publish from VS Code with the AL Language extension.

If you don't need events, the standard **Web Page Viewer** control add-in (`usercontrol(Viewer; WebPageViewer)`)
can display the URL with no custom JavaScript.

### Power Platform
- **Model-driven app:** add a sitemap subarea of type *URL* that points to `https://your-url/?embed=1`, or put an
  iframe control on a form.
- **Power Pages:** paste `<iframe src="https://your-url/?embed=1" style="width:100%;height:900px;border:0"></iframe>`
  into a page's code editor.
- **Canvas app:** canvas apps can't show arbitrary iframes. Use a PCF code component that wraps the iframe,
  or a `Launch()` button.

The host must allow the page to be framed, meaning no `X-Frame-Options: DENY` and no restrictive `frame-ancestors`.
Lovable, Vercel and Netlify all allow framing by default.

## Wiring to real data later
Field names in `src/data.ts` mirror what a BC table extension or a Dataverse table would hold. Replace the
`StoreProvider` actions in `src/store.tsx` with calls to the BC API or OData endpoints, or the Dataverse Web API.
The screening and AI calls are isolated: `runScreening` in `CaseCard.tsx`/`NewCaseWizard.tsx` and `summarise`
in `CopilotPane.tsx`.

> This is a UI mockup with fictitious data. It does no real identity verification or sanctions screening.
