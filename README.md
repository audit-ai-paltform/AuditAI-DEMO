# Qalyzer (AuditAI) — Omnichannel AI & Manual Quality Assurance Platform

**Qalyzer** (powered by the AuditAI engine) is an end-to-end, tenant-aware omnichannel quality assurance (QA) and compliance monitoring platform covering **Call**, **Chat**, **Bot**, and **Email** interactions. It combines deterministic AI evaluation (via OpenRouter / Google Gemini / AssemblyAI) with human-in-the-loop manual QA auditing, side-by-side audio + transcript review, external email/CRM connectors, and Cloudflare Edge (Workers + D1 + R2) + Node.js/Express/Supabase infrastructure.

---

## Table of Contents

1. [Architecture & Tech Stack](#architecture--tech-stack)
2. [Recent Platform Enhancements](#recent-platform-enhancements)
3. [Complete Page & Layout Reference](#complete-page--layout-reference)
   - [1. Public Home Screen (`HomePage.jsx`)](#1-public-home-screen-homepagejsx)
   - [2. Authentication & Session Lock (`EnterpriseAuthGate.jsx` & `AuditAIConsole.jsx`)](#2-authentication--session-lock-enterpriseauthgatejsx--auditaiconsolejsx)
   - [3. Main Workspace Shell & Navigation Layout](#3-main-workspace-shell--navigation-layout)
   - [4. Dashboard (`AuditDashboard`)](#4-dashboard-auditdashboard)
   - [5. Call Scores (`CallScores`)](#5-call-scores-callscores)
   - [6. Agent Mapping (`AgentMapping`)](#6-agent-mapping-agentmapping)
   - [7. Call Transcripts & Side-by-Side Manual Re-Audit Workspace (`CallTranscripts`)](#7-call-transcripts--side-by-side-manual-re-audit-workspace-calltranscripts)
   - [8. Chat & Email Audit (`OmnichannelChatEmailAudit`)](#8-chat--email-audit-omnichannelchatemailaudit)
   - [9. Critical Alerts (`CriticalAlertsPage`)](#9-critical-alerts-criticalalertspage)
   - [10. Modular Admin, Billing & Supporting Components](#10-modular-admin-billing--supporting-components)
4. [Cloudflare Edge Worker & API Reference (`cloudflare-worker.js`)](#cloudflare-edge-worker--api-reference-cloudflare-workerjs)
5. [Repository Structure](#repository-structure)
6. [Database Schemas & Migrations](#database-schemas--migrations)
7. [Environment Variables](#environment-variables)
8. [Local Development Setup](#local-development-setup)
9. [Build & Deployment (Cloudflare Workers)](#build--deployment-cloudflare-workers)
10. [Testing & Verification](#testing--verification)

---

## Architecture & Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend UI** | React 18, Vite 6, Recharts, Lucide React | Public Home Screen, Auth Gate, Workspace Shell, Charts, Side-by-Side Re-Audit, Omnichannel QA |
| **Edge Runtime** | Cloudflare Workers (`cloudflare-worker.js`) | Serves SPA static assets (`ASSETS`) + full `/api/*` Edge REST API & backend proxy |
| **Edge Storage** | Cloudflare D1 (`auditai-operational-db`), Cloudflare R2 (`auditai-recordings-storage`) | Operational SQLite data (calls, agents, evaluations, omnichannel audits, CRM/mail connections) & recordings |
| **AI Engine** | OpenRouter (`google/gemini-2.5-flash-lite` / `openai/gpt-4o-mini`), AssemblyAI, Google Gemini | Audio transcription, deterministic QA scoring, mistake/compliance detection, and Ask AuditAI assistant |
| **Core Backend (Optional/Proxy)** | Node.js 20+, Express, TypeScript, Zod, BullMQ, Redis, Supabase | Asynchronous audio/scoring/flag/report/retention workers and webhook ingestion |

```text
Browser (React 18 + Vite 6 SPA)
  ├── Static Assets ──▶ Cloudflare Workers ASSETS (not_found_handling = "single-page-application")
  └── /api/* Calls  ──▶ Cloudflare Worker Edge Router (cloudflare-worker.js)
                          ├── Cloudflare D1 (auditai-operational-db) & R2 (auditai-recordings-storage)
                          ├── OpenRouter AI API (STT, Deterministic QA Scoring, Ask AuditAI)
                          ├── External Mail / CRM APIs (Zoho Mail, Gmail, Microsoft 365, Custom CRM)
                          └── Fallback Proxy ──▶ Express API (BACKEND_URL) → Redis/BullMQ → Supabase
```

---

## Recent Platform Enhancements

- **Mandatory Auth Gate & Session Lock**: The workspace dashboard is inaccessible without signing in. Once logged in, refreshing or clicking the browser **Back** button (`popstate` guard) does **not** silently log out or leave the dashboard — it opens a **"Do you want to log out?"** confirmation modal (`Stay Logged In` / `Sign Out`).
- **Home Screen Cleanup & Indian-Law Legal Footer**: Removed the old `03. Root Cause Analysis & Verification Re-Audits` block and redundant KPI strip from the Home Screen; added **Refund Policy**, **Terms and Conditions**, **Privacy Policy**, and **Agreement Policy** modals compliant with current Indian statutes (**DPDP Act, 2023**, **IT Act, 2000 & SPDI Rules, 2011**, **IT Rules, 2021**, **Indian Contract Act, 1872**, **Consumer Protection Act, 2019 & E-Commerce Rules, 2020**, **RBI & GST norms**).
- **Dashboard Critical Alerts Toggle**: Added a header **Critical Alerts: ON / OFF** toggle. When turned **ON**, the **Critical Audit Signals** panel (`Critical`, `High`, `Pending Review`) renders on the Dashboard and unlocks the **Critical Alerts** sidebar tab; removed redundant rate cards (`Misinformation Rate`, `Customer Misunderstanding Rate`, `Compliance Violation Rate`).
- **Call Scores Single-Click vs Double-Click**:
  - **Single-click** any call row expands the **Predictive CSAT**, **Sentiment Progression**, and **Parameter Scoring Detail** report.
  - **Double-click** any call row expands the **Call Transcript** inline.
- **Agent Mapping Status & Bulk CSV Import**:
  - Replaced legacy status labels with clear performance tiers (`Top Performer`, `On Track`, `Needs Coaching`, `At Risk (PIP)`, `Inactive`) derived from real average call scores (`>= 80%` Top Performer, `>= 60%` Needs Coaching, `< 60%` At Risk).
  - Added **Import Agents CSV** (`name,code,process,email`) with file upload, sample CSV loader, and bulk import.
- **Side-by-Side Call Recording + Transcript + Manual Human Re-Audit**:
  - Clicking **Re-Audit Call** inside **Call Transcripts** opens a 2-column side-by-side workspace:
    - **Left Column**: Always-playable HTML5 `<audio controls>` player + speaker-labelled AI transcript (with Devanagari/Roman toggle).
    - **Right Column**: **Manual Human QA Re-Audit** form (`Auditor Name`, `Audit Outcome`, `Manual Parameter Scores`, `Manual Audit Report / Review`, `Save Manual Re-Audit`) and `Manual & Historical Evaluation Runs` table.
- **Omnichannel Chat & Email Audit (AI & Manual) + External Mail Connectors**:
  - Dedicated **Chat & Email Audit** tab supporting both **AI Audit** (deterministic OpenRouter analysis that detects factual/policy/SLA errors and flags issues accurately) and **Manual Human Audit**.
  - External Email / CRM connectors for **Zoho Mail**, **Google Mail (Gmail)**, **Microsoft Outlook / 365**, and **Custom Email / CRM** with one-click inbox sync & AI audit.

---

## Complete Page & Layout Reference

### 1. Public Home Screen (`HomePage.jsx`)
- **Theme & Layout**: Dark-slate canvas (`#070b14`), subtle floating ambient orbs, sticky top navbar (`max-width: 1200px`), `Sora` / `Plus Jakarta Sans` display headings, `DM Sans` body text, and `JetBrains Mono` metadata badges.
- **Top Navbar**: Brand mark (`Qalyzer`), anchor links (`Channels`, `Workflow`, `Plans`), `Dashboard`, `Sign In`, and primary `Open Full Dashboard` CTA.
- **Hero & Interactive Showcase**:
  - Rotating 4-slide capability carousel (`01 · End-to-End QA`, `02 · Product to SOP & Script`, `03 · QA Lead & Manager Intelligence`, `04 · Reports & Trends`).
  - Interactive **Channel Preview Switcher** (`Call`, `Chat`, `Bot`, `Email`) displaying sample customer input, original response, detected deduction flag, and suggested improved response.
- **Workflow & Plans Sections**:
  - `WORKFLOW_CARDS` outlining end-to-end onboarding and QA automation.
  - `PLANS` pricing cards and an interactive **Pilot Request Form** with channel multi-select (`Call`, `Chat`, `Bot`, `Email`).
- **Footer & Indian-Law Legal Modals**:
  - Footer links for **Refund Policy**, **Terms and Conditions**, **Privacy Policy**, **Agreement Policy**, **Demo Class**, and **Dashboard**.
  - Clicking any policy opens a scrollable legal modal citing the applicable Indian Acts and grievance/billing contacts (`grievance@qalyzer.in`, `billing@qalyzer.in`).

---

### 2. Authentication & Session Lock (`EnterpriseAuthGate.jsx` & `AuditAIConsole.jsx`)
- **Access Guard**: Unauthenticated visitors remain on `public_home`; clicking `Dashboard` or `Sign In` opens `EnterpriseAuthGate`.
- **Session Persistence**: Active tab (`auditai.active_tab`) and sidebar collapse preference (`auditai.sidebar.collapsed`) persist across page reloads in `localStorage`.
- **Back-Button & Leave Protection**:
  - When logged in, a `popstate` listener pushes state and intercepts browser Back navigation, opening the **"Do you want to log out?"** confirmation dialog.
  - Users can only exit the workspace by clicking **Sign Out** (either in the top-right header or in the sidebar footer) and confirming **Sign Out** in the modal.
- **Activity Heartbeat**: Sends periodic `/api/user-activity/heartbeat` pings every 30 seconds for active session tracking.

---

### 3. Main Workspace Shell & Navigation Layout
- **2-Pane Desktop Layout (Responsive Mobile Drawer)**:
  - **Left Sidebar**: Collapsible navigation (`sidebarCollapsed`), brand header, and 2 grouped sections:
    - **Dashboard & Analytics**:
      - `Dashboard` (`dashboard`)
      - `Call Scores` (`scores`)
    - **Operations & Configuration**:
      - `Agent Mapping` (`agents`)
      - `Call Transcripts` (`transcripts`)
      - `Chat & Email Audit` (`chat_email_audit`)
      - `Critical Alerts` (`alerts` — dynamically shown when **Critical Alerts: ON**)
    - **Sidebar Footer**: `Back to Front Page` button (triggers logout confirmation).
  - **Main Content Pane (`#070b14`, centered `max-width: 1200px`)**:
    - **Page Header**: Breadcrumb (`Qalyzer / <Group>`), dynamic page title/subtitle, **Critical Alerts: ON / OFF** toggle pill, and **Sign Out (`<User>`)** button.

---

### 4. Dashboard (`AuditDashboard`)
- **Filter & Action Bar**:
  - Date Range selector (`7d`, `14d`, `30d`), Process filter (`All`, `Sales`, `Collections`, `Support`), and Agent dropdown.
  - Action buttons: **Ingest Calls (CSV / CRM)** (opens `CallIngestionModal`), **Add Test Call (Webhook)**, and **Export CSV** (`AuditAI_Dashboard_Export.csv`).
- **Primary KPI Row** (4-column responsive grid):
  - `Calls Audited`
  - `Average Score` (color-coded: Green `>= 80%`, Amber `>= 60%`, Red `< 60%`)
  - `Pending Review`
  - `Failed Audits`
- **Conditional Critical Audit Signals (`PriorityAlerts`)**:
  - Rendered **only** when **Critical Alerts: ON**; displays live `Critical`, `High`, and `Pending Review` pill counters and top priority flags with a **Review Call** action.
- **Analytics Charts Grid**:
  - **AHT Trend** (Recharts `LineChart` of Average Handle Time in seconds) with shortcut to `Call Transcripts`.
  - **Score Distribution** (Recharts `BarChart` by score band) with shortcut to `Call Scores`.
  - **Pareto Defect Analysis** (Recharts defect breakdown chart).

---

### 5. Call Scores (`CallScores`)
- **Status Filter Pills**: `All`, `COMPLETED`, `TRANSCRIBED`, `AI_SCORING`, `FAILED`.
- **Interactive Calls Table**: Columns for expand chevron, `Call ID`, `Agent Code`, `Date`, `Duration`, `Score`, and `Status` (`StatusBadge`).
- **Dual Expand Modes**:
  - **Single-click** (`expandMode === "report"`): Expands the **Predictive CSAT** banner (CSAT score, satisfaction probability, Silence/Dead Air seconds & %, Escalation Risk, Sentiment Progression `Opening → Handling → Closing`), **Parameter Scoring Detail**, and **Agent Coaching** trigger.
  - **Double-click** (`expandMode === "transcript"`): Expands the speaker-labelled **Call Transcript** inline for quick reading.

---

### 6. Agent Mapping (`AgentMapping`)
- **Header Controls**: **Add Agent** form toggle (`Agent Name`, `Code`, `Process`, `Tenure (Minutes)`) and **Import Agents CSV** toggle.
- **Bulk CSV Import Panel**: Accepts `.csv` upload or pasted CSV (`name,code,process,email`) plus a **Load Sample CSV** helper button.
- **Active Agent Roster Table**:
  - Columns: `AGENT NAME`, `EMPLOYEE CODE`, `PROCESS` (inline editable dropdown), `PERFORMANCE STATUS` (inline editable dropdown: `Top Performer`, `On Track`, `Needs Coaching`, `At Risk (PIP)`, `Inactive`), `AVG SCORE` (dynamically computed from audited calls), and `ACTIONS` (Delete).
  - Status automatically reflects actual average score when active (`>= 80%` → `Top Performer`, `>= 60%` → `Needs Coaching`, `< 60%` → `At Risk`).

---

### 7. Call Transcripts & Side-by-Side Manual Re-Audit Workspace (`CallTranscripts`)
- **Top Action Bar**: Switch between `Transcript & Audio` view and `Re-Audit Workspace` (`reaudit` view), plus **Ingest Calls (CSV / CRM)** button.
- **Transcript & Audio View**:
  - Left call selector list + main transcript pane with audio playback, **Raw Devanagari / Roman Hindi** toggle, speaker turns with timestamps, and the **Re-Audit Call** button.
- **Side-by-Side Manual Re-Audit Workspace (`transcriptView === "reaudit"`)**:
  - 2-column responsive CSS grid (`repeat(auto-fit, minmax(360px, 1fr))`):
    - **Left Column (`CALL RECORDING & AI TRANSCRIPT`)**: Always-accessible HTML5 `<audio controls>` player (`Play / Pause Recording` button + duration) above the scrollable speaker-labelled AI transcript with timestamps.
    - **Right Column (`MANUAL HUMAN QA RE-AUDIT`)**:
      - Live calculated `Score: XX%` header.
      - `Auditor Name` input and `Audit Outcome` selector.
      - Editable **Manual Parameter Scores** sliders/inputs.
      - **Manual Audit Report / Review** textarea and **Save Manual Re-Audit** button.
      - **Manual & Historical Evaluation Runs** table below the form showing prior AI and human re-audits.

---

### 8. Chat & Email Audit (`OmnichannelChatEmailAudit`)
- **Channel & Mode Selectors**:
  - **Channel**: `CHAT` or `EMAIL`.
  - **Audit Mode**: `AI` (deterministic OpenRouter QA evaluation) or `MANUAL` (human auditor scoring).
- **External Email / CRM Provider Connector** (visible when `EMAIL` is selected):
  - Supports **Zoho Mail**, **Google Mail (Gmail)**, **Microsoft Outlook / 365**, and **Custom Email / CRM** with prefilled API base URLs, account ID, API key/token, and one-click **Sync & AI Audit** (`POST /api/email/sync`).
- **Audit Submission Form**:
  - Fields: `Agent Name`, `Customer Ref`, `Subject` (Email only), `Content` (with **Load Sample** button).
  - In `MANUAL` mode: `Auditor Name`, `Audit Outcome`, 4 parameter score sliders (`Greeting & Tone`, `Policy & SLA Accuracy`, `Resolution & Clarity`, `Closing & Follow-up`), and `Manual Audit Report`.
- **Recent Channel Audits List**: Displays stored Chat/Email audit cards with score, mode badge (`AI` / `MANUAL`), detected errors/flags, and summary.

---

### 9. Critical Alerts (`CriticalAlertsPage`)
- Accessible from the sidebar whenever **Critical Alerts: ON** is enabled in the top-right header.
- Lists high-severity/critical QA flags across audited calls with severity badges, confidence scores, evidence timestamps, and direct navigation to review the underlying call.

---

### 10. Modular Admin, Billing & Supporting Components
Located in `frontend/src/components/` and `AuditAIConsole.jsx`:

| Component / Module | Purpose |
| --- | --- |
| `EnterpriseAuthGate.jsx` | Multi-role login modal (Client & Super Admin) with 2FA support |
| `AdminAccessControlModule.jsx` | Role-based feature matrix and company module governance |
| `AdminEmailConfigModule.jsx` | Automated daily report email templates and preview |
| `AdminSubscriptionsModule.jsx` | SaaS plan management and tenant allocation |
| `AdminTeamEditorModule.jsx` | Internal team & QA reviewer management |
| `AdminUserActivityModule.jsx` | Live user heartbeat & session activity monitor |
| `AdminUsersModule.jsx` | Platform user directory and role assignment |
| `HomePageCMSModule.jsx` | Cloudflare D1-backed Home Screen CMS editor |
| `PayUBillingModule.jsx` | PayU SHA-512 checkout & Dynamic QR verification |
| `AgentCoachingModal.jsx` | Targeted agent coaching modal launched from Call Scores |
| `AskAuditAIChatbot.jsx` | Floating AI assistant powered by `/api/ai/ask` (OpenRouter) |
| `CloudflareDatabaseModule.jsx` | D1 / R2 operational inspector |
| `EnquiriesManagementModule.jsx` | Pilot & enquiry lead management |
| `KnowledgeHubModule.jsx` | SOP & QA knowledge base |
| `SalesForecastingWidget.jsx` | Sales QA & conversion trend widget |
| `UniversalSearchModule.jsx` | Cross-module search |
| `DataFishingModule.jsx` | Data extraction & inspection utility |

---

## Cloudflare Edge Worker & API Reference (`cloudflare-worker.js`)

`cloudflare-worker.js` serves the built `frontend/dist` SPA via `env.ASSETS` and handles all Edge API endpoints backed by Cloudflare D1 (`env.DB`), R2 (`env.R2`), and OpenRouter (`env.OPENROUTER_API_KEY`):

| Endpoint Group | Routes | Description |
| --- | --- | --- |
| **Auth & 2FA** | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/2fa/configure` | User authentication and 2FA configuration |
| **Calls & Re-Audits** | `GET /api/calls`, `POST /api/calls/import-csv`, `POST /api/call-complete`, `PATCH /api/calls/:id`, `POST /api/calls/:id/re-evaluate`, `GET /api/calls/:id/evaluations` | Call listing, CSV/webhook ingestion, AI transcription/scoring, and manual re-audit runs |
| **Agents** | `GET /api/agents`, `POST /api/agents`, `PATCH /api/agents/:id`, `DELETE /api/agents/:id` | Agent roster CRUD and status/process updates |
| **Omnichannel QA** | `GET /api/omnichannel/audits`, `POST /api/omnichannel/audits`, `POST /api/email/sync` | Chat & Email AI/Manual audits and external email sync |
| **CRM / Mail Connectors** | `GET /api/crm/connections`, `POST /api/crm/connections`, `DELETE /api/crm/connections/:id`, `POST /api/crm/sync` | Zoho Mail, Gmail, Microsoft 365, and CRM sync |
| **Admin Portal & CMS** | `PUT /api/admin-portal/home-cms`, `POST /api/admin-portal/allocate-client-panel`, `PATCH /api/admin-portal/access-control/*`, `POST /api/admin/v1/email/preview`, `PUT /api/admin/v1/plans/*` | Home CMS, tenant allocation, role permissions, email preview, and plans |
| **Billing (PayU & QR)** | `POST /api/billing/checkout`, `POST /api/payments/payu/initiate`, `POST /api/payments/payu/callback`, `POST /api/billing/qr/verify` | PayU payment initiation/callback and QR verification |
| **Telemetry & AI Assistant** | `POST /api/user-activity/heartbeat`, `POST /api/ai/ask` | Session heartbeat and Ask AuditAI assistant |

Any unhandled `/api/*` path falls back to `env.BACKEND_URL` (`https://auditai-api.onrender.com`).

---

## Repository Structure

```text
audit-ai-main/
├── cloudflare-worker.js              # Cloudflare Worker entrypoint (SPA ASSETS + Edge API + OpenRouter)
├── wrangler.toml                     # Root Wrangler config (D1, R2, ASSETS, build command)
├── package.json                      # Backend scripts, TypeScript, Express, BullMQ, Vitest
├── frontend/
│   ├── index.html                    # SPA HTML shell & Google Fonts (Sora, DM Sans, JetBrains Mono)
│   ├── package.json                  # React 18, Vite 6, Recharts, Lucide React
│   └── src/
│       ├── main.jsx                  # React entrypoint + ErrorBoundary
│       ├── AuditAIConsole.jsx        # Core console shell, Auth lock, Dashboard, Scores, Agents, Transcripts, Chat/Email
│       ├── lib/
│       │   ├── api.js                # Frontend REST client (callsApi, agentsApi, omnichannelApi, crmApi, authApi, etc.)
│       │   └── supabaseClient.js     # Supabase client helper
│       └── components/               # HomePage, EnterpriseAuthGate, Admin*, PayUBilling, AskAuditAI, etc.
├── database/
│   ├── cloudflare_d1_schema.sql      # Cloudflare D1 operational schema
│   ├── cloudflare/                   # D1 worker & schema helpers
│   └── migrations/                   # SQL migrations 001 through 013+ (Postgres / Supabase)
└── src/                              # Node.js + Express + TypeScript backend & BullMQ workers
    ├── index.ts / worker.ts          # API server & standalone BullMQ worker entrypoints
    ├── modules/                      # Calls, flags, settings, integrations, reports
    ├── providers/                    # AssemblyAI, Gemini, Claude, OpenAI, OpenRouter adapters
    ├── queues/                       # BullMQ queue definitions
    ├── workers/                      # Audio, AI evaluation, flag analysis, report, retention workers
    └── routes/                       # Express route mounting
```

---

## Database Schemas & Migrations

- **Cloudflare D1**: `database/cloudflare_d1_schema.sql` (applied to `auditai-operational-db`).
- **Supabase / Postgres**: `database/migrations/` (`001_initial_schema.sql` through `013_saas_multi_tenant...` and beyond). Apply in filename order when running the full Node.js/Supabase backend.

---

## Environment Variables

- **Cloudflare Worker (`wrangler.toml` / Cloudflare Secrets)**:
  - `VITE_TENANT_ID`: Default tenant UUID.
  - `BACKEND_URL`: Upstream Express API URL for fallback proxy.
  - `OPENROUTER_API_KEY` *(secret)*: Required for Edge STT, deterministic AI QA scoring, omnichannel evaluation, and Ask AuditAI.
  - `OPENROUTER_STT_MODEL` / `OPENROUTER_MODEL` *(optional)*: Override default OpenRouter models.
- **Node.js Backend (`.env`)**:
  - `NODE_ENV`, `PORT`, `API_PREFIX`, `CORS_ORIGIN`, `REQUIRE_TENANT_AUTH`
  - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - `REDIS_URL` (or `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`), `RUN_INLINE_WORKERS`
  - `ASSEMBLYAI_API_KEY`, `GEMINI_API_KEY`, `INTEGRATION_ENCRYPTION_KEY`, `KNOWLARITY_WEBHOOK_SECRET`
- **Frontend (`frontend/.env`)**:
  - Only browser-safe `VITE_*` variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_TENANT_ID`). Never place server secrets in `frontend/.env`.

---

## Local Development Setup

1. **Install dependencies**:
   ```powershell
   npm ci
   cd frontend; npm ci; cd ..
   ```
2. **Run Frontend Dev Server (Vite)**:
   ```powershell
   cd frontend; npm run dev
   ```
3. **Run Backend API + Workers (optional, if running local Node.js backend)**:
   ```powershell
   docker run --name auditai-redis -p 6379:6379 redis:7-alpine
   npm run dev
   ```
4. **Run Cloudflare Worker Locally**:
   ```powershell
   npx wrangler dev
   ```

---

## Build & Deployment (Cloudflare Workers)

The root `wrangler.toml` automatically builds `frontend/` (`cd frontend && npm install && npm run build`) and deploys both the SPA static assets (`frontend/dist`) and `cloudflare-worker.js`:

```powershell
npx wrangler deploy
```

- **Worker Name**: `auditai-demo`
- **D1 Binding**: `env.DB` (`auditai-operational-db`)
- **R2 Binding**: `env.R2` (`auditai-recordings-storage`)

---

## Testing & Verification

```powershell
# Backend checks
npm run typecheck
npm run lint
npm run format:check
npm test

# Frontend production build verification
cd frontend; npm run build
```

---

## License

Private and proprietary — AuditAI / Qalyzer Engineering.
