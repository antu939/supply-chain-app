> **[← Back to Architecture & Overview](./docs/README.md)** | **User Manual & Operational Guide (Current)**

# Supply Chain Workspace — Complete Operational Manual

Read this before clicking randomly through the interface and assuming something is broken. This application does not guess what you meant, does not hide empty states behind fake numbers, and does not forgive skipped prerequisites. Every rule in this manual reflects the exact behavior implemented in the codebase. Follow the sequence in order.

---

## Table of Contents

- [1. System Architecture, Hard Boundaries, and Non-Goals](#1-system-architecture-hard-boundaries-and-non-goals)
  - [1.1 Two-Module Architecture](#11-two-module-architecture)
  - [1.2 Hard Boundaries and Non-Goals (Read Before Complaining)](#12-hard-boundaries-and-non-goals-read-before-complaining)
  - [1.3 What Crosses Between Modules (and What Does Not)](#13-what-crosses-between-modules-and-what-does-not)
- [2. Startup, Same-Origin Rules, and Storage Reality](#2-startup-same-origin-rules-and-storage-reality)
  - [2.1 Why Double-Clicking `index.html` Breaks the App](#21-why-double-clicking-indexhtml-breaks-the-app)
  - [2.2 Correct Local Startup Command](#22-correct-local-startup-command)
  - [2.3 Origin Lock-In and Browser Storage Warnings](#23-origin-lock-in-and-browser-storage-warnings)
- [3. First-Time Interface Orientation](#3-first-time-interface-orientation)
  - [3.1 Top Navigation Shell](#31-top-navigation-shell)
  - [3.2 Blank Onboarding State vs. Active Dashboard](#32-blank-onboarding-state-vs-active-dashboard)
- [4. Phase I: BOM & Compliance (`BOM & Compliance`)](#4-phase-i-bom--compliance-bom--compliance)
  - [4.1 The Three-Layer Data Model (Why Things Are Separated)](#41-the-three-layer-data-model-why-things-are-separated)
  - [4.2 Step 1: Creating Companies, Optional Compliance, and Plants](#42-step-1-creating-companies-optional-compliance-and-plants)
  - [4.3 Step 2: Building the BOM Tree (`BOM Tree`)](#43-step-2-building-the-bom-tree-bom-tree)
  - [4.4 Step 3: Linking Companies to BOM Nodes](#44-step-3-linking-companies-to-bom-nodes)
  - [4.5 Step 4: Company Supply Links and Plant-to-Plant Routes](#45-step-4-company-supply-links-and-plant-to-plant-routes)
  - [4.6 Step 5: Downstream Supply Chain Tracing (`Trace Downstream`)](#46-step-5-downstream-supply-chain-tracing-trace-downstream)
  - [4.7 Step 6: Market Access Assessment (`Market Access`) and Upstream Alerts](#47-step-6-market-access-assessment-market-access-and-upstream-alerts)
  - [4.8 BOM Integrity Validation and Duplicate Company Merging](#48-bom-integrity-validation-and-duplicate-company-merging)
- [5. Phase II: Sales & Operations (`Sales & Operations`)](#5-phase-ii-sales--operations-sales--operations)
  - [5.1 Bridging Setup: Product SKU, Assembly Factories, and Target Markets](#51-bridging-setup-product-sku-assembly-factories-and-target-markets)
  - [5.2 Editing Production and Demand Curves](#52-editing-production-and-demand-curves)
  - [5.3 Production Batches: Consolidation, Confirmation, and Editing](#53-production-batches-consolidation-confirmation-and-editing)
  - [5.4 Splitting Batches into Multi-Market Shipments & Saved Lanes](#54-splitting-batches-into-multi-market-shipments--saved-lanes)
  - [5.5 Logistics Tracking, Status Definitions, In-Transit Edits, and Milestones](#55-logistics-tracking-status-definitions-in-transit-edits-and-milestones)
  - [5.6 Daily Simulation Execution Order and the `D+1` Rule](#56-daily-simulation-execution-order-and-the-d1-rule)
  - [5.7 Sales `Overview` KPI Definitions](#57-sales-overview-kpi-definitions)
- [6. Complete Guide to Reading the Bottom Trend Chart](#6-complete-guide-to-reading-the-bottom-trend-chart)
  - [6.1 Where the Chart Appears (and Why There Is No Legend)](#61-where-the-chart-appears-and-why-there-is-no-legend)
  - [6.2 The Five Visual Elements Decoded](#62-the-five-visual-elements-decoded)
  - [6.3 How Filters Change What Lines Appear](#63-how-filters-change-what-lines-appear)
  - [6.4 Four Common Chart Patterns and How to Diagnose Them](#64-four-common-chart-patterns-and-how-to-diagnose-them)
- [7. Optional Extension: AI Assistant (`AI Assistant`)](#7-optional-extension-ai-assistant-ai-assistant)
  - [7.1 You Do Not Need This to Use the App](#71-you-do-not-need-this-to-use-the-app)
  - [7.2 What Is Actually Built Under the Hood](#72-what-is-actually-built-under-the-hood)
  - [7.3 Hard Limits and Why It Might Fail for You](#73-hard-limits-and-why-it-might-fail-for-you)
- [8. Common Mistakes & Blunt Troubleshooting](#8-common-mistakes--blunt-troubleshooting)
- [9. Undo History, Full Backups, and Regression Verification](#9-undo-history-full-backups-and-regression-verification)

---

## 1. System Architecture, Hard Boundaries, and Non-Goals

### 1.1 Two-Module Architecture

`supply-chain-app` is a pure HTML/CSS/JavaScript application with zero build step and zero server-side backend. The top shell (`index.html` + `app/app.js`) hosts two embedded business modules plus an optional side panel:

1. **`BOM & Compliance`** (`modules/bom/`): Upstream entity directory (companies and plants), product BOM trees, company-level supply links, plant-to-plant routes, downstream impact tracing, and manual market-access assessment logs.
2. **`Sales & Operations`** (`modules/sales/`): Downstream operational planning for a single active business plan—factory production curves, production batches, proportional multi-market shipment allocation, customs/putaway milestone tracking, market demand forecasting, and daily inventory/shortfall simulation.
3. **`AI Assistant`** (`app/ai-sidebar.js` + `shared/ai-*.js`): Optional client-side sidebar for querying or narrowly mutating workspace data via your own external OpenAI-compatible API key.

### 1.2 Hard Boundaries and Non-Goals (Read Before Complaining)

This is a focused local workstation tool, not SAP, Oracle NetSuite, or a legal compliance consultancy. Do not expect features that were deliberately excluded:

| Category | What Is Implemented | What Is Explicitly NOT Implemented |
| :--- | :--- | :--- |
| **Storage & Persistence** | Browser `localStorage` on your local machine plus manual JSON file export/import. | **No cloud database, no remote sync, no accounts, no login, no multi-user editing.** If you wipe browser site data without exporting JSON backups, your data is permanently gone. |
| **SKU & Scenario Scope** | One active operational plan simulating daily factory/market inventory and demand gaps. | **No multi-SKU independent warehouse balances.** Node stock, production curves, and demand curves are tracked at the node level, not split across separate SKU ledgers. **No parallel Scenario A vs. Scenario B branching.** |
| **Logistics Network** | Direct `Factory → Target Market` shipments with optional stopover port notes and a strict `D+1` sellable rule. | **No intermediate transit warehouse, 3PL hub, or bonded warehouse inventory modeling.** Stopover ports (`Stopover Port`) are timeline notes only and hold zero stock. |
| **BOM Structure** | Component hierarchy (`Qty per Unit`), linked companies per node, company links per edge, and plant routes per company link. | **No supplier volume split percentages** in BOM links (links express existence only). **No automatic BOM cost roll-up, no purchase orders, no MRP material explosion.** |
| **Compliance & Market Access** | Manual 4-color company compliance status, deterministic upstream warning banner, and manual evidence/open-item records per market. | **No automated risk scoring, no weighted algorithm, no built-in regulatory database, no AI auto-verification, no legal guarantee.** Marking a market `Verified` records human sign-off only. |
| **Financials** | Basic unit manufacturing cost, fixed/unit freight, and market last-mile/fulfillment/commission unit estimates. | **No multi-currency conversion, no tax/tariff calculation engine, no accounts payable/receivable, no invoicing.** |
| **AI Integration** | Local tool handlers, privacy redaction/anonymizer, read-only default, timed write grants, and local audit vouchers. | **No hosted AI model, no bundled API key, no built-in web search engine.** Everything depends on your own API endpoint, model capability, and browser CORS rules. |

### 1.3 What Crosses Between Modules (and What Does Not)

Do not assume the two modules are one giant database:

- **Shared (Read-Only from BOM into Sales)**: Final assembly plants attached to companies on a BOM root node are exposed to `Sales & Operations` so you can pick them as factories (`+ Select Factory` or candidate tiles). You can also view top-level BOM components in the read-only `Product & BOM Reference…` drawer inside Sales.
- **Independent**: `BOM & Compliance` stores its workspace under `bom-flow-sim-v5`. `Sales & Operations` stores its workspace under `sc-sales-world-v2`. **Exporting JSON in BOM does NOT back up Sales, and exporting JSON in Sales does NOT back up BOM.**

---

## 2. Startup, Same-Origin Rules, and Storage Reality

### 2.1 Why Double-Clicking `index.html` Breaks the App

Do **not** open `index.html` by double-clicking it in Finder or File Explorer (`file://...`). Modern browsers treat local `file://` pages as opaque or isolated origins, which breaks `localStorage` sharing and postMessage communication between the main shell, the BOM iframe, and the Sales iframe.

### 2.2 Correct Local Startup Command

Open a terminal in the `supply-chain-app` folder and start any static local HTTP server. Python 3 is the simplest option (no dependencies required):

```bash
cd supply-chain-app
python3 -m http.server 8765
```

Open Chrome, Edge, or Safari and go to:

```text
http://127.0.0.1:8765/
```

Leave the terminal window open while you use the app. Closing it stops the local static server.

### 2.3 Origin Lock-In and Browser Storage Warnings

- Browser `localStorage` is strictly keyed to `scheme + host + port`. Data saved on `http://127.0.0.1:8765/` will **not** appear if you later open `http://localhost:8765/` or `http://127.0.0.1:8000/`. Pick one URL (`http://127.0.0.1:8765/`) and stick to it.
- Watch the status pill in the top-right bar:
  - `Ready`: Workspace is empty.
  - `Saved`: Changes are written to `localStorage`.
  - `Save error`: Browser storage is blocked (e.g., private/incognito restrictions or quota full). Stop working and export JSON immediately if you see this.

---

## 3. First-Time Interface Orientation

### 3.1 Top Navigation Shell

The global header bar stays fixed at the top:

- **Left — Brand (`Supply Chain`)**: Clicking it returns to `Overview`.
- **Center — Primary Tabs**:
  - **`Overview`**: Blank onboarding screen before data exists; live cross-module summary after data exists.
  - **`BOM & Compliance`**: Upstream modeling workspace.
  - **`Sales & Operations`**: Downstream scheduling and simulation workspace.
- **Right — Controls**:
  - **`Ready` / `Saved`**: Persistence indicator.
  - **`AI Assistant`**: Toggles the optional right-hand AI sidebar.
  - **`⋯` (`More Options`) → `Refresh Data`**: Forces the shell and active module to reload state from `localStorage`.

### 3.2 Blank Onboarding State vs. Active Dashboard

When you open the app with zero saved records, **`Overview`** is intentionally empty of fake sample clutter. Do not assume it failed to load. It displays a 3-step onboarding card:

1. **`01 Set Up Assembly Company & Plant`**
2. **`02 Build BOM & Compliance`**
3. **`03 Plan Sales & Operations`**

Below the steps are two direct jump buttons (**`Set Up Company & Plant`** and **`New Product BOM`**) and two module entry cards.

Once you create at least one real record (a company, BOM, factory, market, batch, or shipment), **`Overview`** automatically switches to the active dashboard containing:
- **4 Summary Cards**: `Companies & Plants`, `Product BOMs`, `Active Shipments`, `Target Markets` (all clickable shortcuts).
- **2 Module Cards**: Quick counts plus direct sub-view buttons (`BOM Tree`, `Companies`, `Market Access`, `Overview`, `Supply & Batches`, `Logistics & Customs`, `Markets & Demand`).
- **`Attention Required`**: Actionable alerts (e.g., overdue unconfirmed shipments, customs holds, stockout risks). Clicking an alert jumps straight to the offending entity.
- **`Recent Activity`**: Up to 5 recently inspected companies, BOMs, shipments, or markets.

---

## 4. Phase I: BOM & Compliance (`BOM & Compliance`)

Click **`BOM & Compliance`** in the top bar. Its internal navigation has three views: **`BOM Tree`**, **`Companies`**, and **`Market Access`**.

### 4.1 The Three-Layer Data Model (Why Things Are Separated)

Before clicking anything, understand the three independent layers so you stop expecting the app to auto-link things behind your back:

1. **Company & Plant Directory (`Companies`)**: Every legal entity exists **once** globally with one profile, one compliance status, and its own list of plants.
2. **BOM Component References (`BOM Tree`)**: Each component node (`A`, `B`, `C`) independently links one or more companies from the global directory. Reusing a component definition does **not** copy old company links.
3. **Supply Links & Plant Routes**: Supply links exist **only on specific parent–child BOM edges**. Just because Company X is on Child B and Company Y is on Parent A does **not** mean X supplies Y—you must explicitly draw that link on the `A–B` edge.

### 4.2 Step 1: Creating Companies, Optional Compliance, and Plants

Start in **`Companies`** (click **`Set Up Company & Plant`** from onboarding, or click **`Companies`** in the BOM header).

1. Click **`+ New Company`**.
2. Fill out the **`Company Profile`** dialog:
   - **`Company Name`** (*required*): The **only** mandatory field. Names are normalized (case, whitespace, full/half-width characters) and checked globally. If a matching name already exists, creation is blocked on purpose—reuse the existing record instead of creating duplicates.
   - **`Location`**, **`Contact`**, **`Notes`**: All optional. Leave blank if you do not have them yet.
   - **`Compliance`** (*optional—safe to skip for now*): Four-color status radio group plus optional `Notes / Rationale`:
     | Color | Label | Meaning |
     | :--- | :--- | :--- |
     | Red | **`Severe`** | Confirmed severe compliance violation. Triggers red upstream alert in Market Access. |
     | Yellow | **`At Risk`** | Potential issue requiring review. Triggers yellow upstream alert in Market Access. |
     | Green | **`Compliant`** | Verified compliant with supporting evidence. |
     | Gray | **`Unverified`** | **Default for new companies.** Not yet checked. Means neither pass nor fail. |
     - **Do not stall here if you lack compliance data.** Leaving it `Unverified` blocks nothing. You can update it anytime from the company drawer.
   - **`Custom Fields`** (*optional*): Arbitrary key-value rows (e.g., Tax ID, ISO-9001 Cert). Checking **`Sync`** copies the field name (with empty value) to other company profiles so your directory keeps consistent schema columns.
3. **Add Plants (`+ Add Plant`) — CRITICAL FOR PHASE II**:
   - Click any company card in the grid to open its right-hand detail drawer.
   - Click **`+ Add Plant`**, enter `Plant Name` (required) and optional `Location`, `Contact`, `Notes`, `Custom Fields`, then save.
   - **Rule**: Your final assembly company (the one you will attach to your finished product root node) **must** have its assembly plant(s) created here if you want `Sales & Operations` to recognize them automatically.
4. **Navigating Large Directories**:
   - Press `/` anywhere on the `Companies` page to jump to the search box (searches name, location, contact, notes, custom fields, plant names, and compliance notes).
   - Filter by role (`All`, `Supplier`, `Receiver`, `Both`, `Unlinked`) or by compliance status, and sort by `Name`, `Supply Links`, `Plants`, `BOM Nodes`, or `Compliance`.

### 4.3 Step 2: Building the BOM Tree (`BOM Tree`)

Switch to **`BOM Tree`**.

1. Click **`+ New BOM`** (top-right button or empty-stage button) and enter the finished product name. This creates the **`Finished Good`** / **`ROOT`** node.
2. **Add Child Components**:
   - Click **`+ Sub-item`** on any node card (or select a node and click **`+ Component`** in the subbar).
   - Enter `Component Name`, **`Qty per Unit`** (must be `> 0`), and optional `Unit` (`pcs`, `kg`, etc.).
   - To reuse an existing material definition already in the project, select it from **`Reuse Component Definition`**. The app blocks cycles—a component cannot contain itself directly or indirectly.
   - **Canvas shortcut**: Drag from a node's output port (`+` handle on the right in horizontal mode, or bottom in vertical mode) and drop on blank canvas to create a sub-item at that position, or drop onto another node's input port to reparent (reparenting clears old supply links on the moved edge).
3. **Edit or Delete Components**:
   - Click the pencil icon on any node card to edit `Name`, `Part Code`, `Qty per Unit`, `Unit`, and `Notes`, or click **`Delete Branch…`** to delete that component and its entire subtree.
   - You cannot delete the `ROOT` node directly; to delete an entire BOM, open **`⋯` → `Delete Current BOM…`**.
4. **Canvas Controls (Subbar & Bottom-Right)**:
   - **BOM Switcher**: Dropdown in the top-left subbar switches between multiple BOMs.
   - **`Outline`**: Toggles a collapsible tree list on the canvas for quick navigation.
   - **`Vertical` / `Horizontal`**: Toggles layout orientation (Horizontal = Parent Left → Child Right; Vertical = Parent Top → Child Bottom). Switching orientation only changes display coordinates—it never modifies relationships or company data.
   - **`Auto Layout`** and **`Fit View`**: Cleans up messy node placement and centers the graph.

### 4.4 Step 3: Linking Companies to BOM Nodes

1. On any BOM node card, click **`Companies`** to open that node's **`NODE COMPANIES`** page.
2. Click **`+ Add Company`**.
   - If the company already exists from Step 4.2, select the reuse mode and pick it from the directory. A single node cannot reference the same company ID twice.
   - If it does not exist yet, create it right there (it is added to global `Companies` automatically).
3. Repeat for the `ROOT` finished product node (link your final assembly company here!) and for every sub-component node you want to track.
4. To remove a company from a node without deleting its global profile: open the company card from that node's view and click **`Unlink from "<Node Name>"`** at the bottom of the drawer.

### 4.5 Step 4: Company Supply Links and Plant-to-Plant Routes

Once both a parent node and its child node have companies attached:

1. Return to **`BOM Tree`** and click the **`+ Link`** (or `N links`) pill centered on the wire connecting parent and child.
2. You are now on **`SUPPLY LINKS`**—a two-column bipartite board:
   - Left column (**`Receiver`**): Companies linked to the **parent** node.
   - Right column (**`Supplier`**): Companies linked to the **child** node.
   - Missing a company on either side? Click **`Add`** or **`Manage`** directly in that column header.
3. **Establish a Company Supply Link**:
   - Click one company card on either side (it highlights as selected, and opposite-side cards show `+ Link` or `Plant Routes`).
   - Click an unlinked company on the opposite side → the `Supplier → Receiver` supply link is immediately created.
   - Click blank board space or `Clear` to deselect.
4. **Establish Plant-to-Plant Routes (`Plant Routes`)**:
   - With a company selected, click the **`Set Routes`** / **`N routes`** pill on the curved arrow (or click an already-linked opposite company).
   - The right-hand drawer opens with **`Receiver Plants`** on the left and **`Supplier Plants`** on the right.
   - Click one plant on one side, then click one plant on the opposite side to bind the exact factory-to-factory shipping path. Click **`+ Plant`** in either column header if a company's plants are missing.
   - To remove a company supply link or plant route, open it in the drawer and remove the binding.

### 4.6 Step 5: Downstream Supply Chain Tracing (`Trace Downstream`)

When an upstream supplier has a compliance failure or shutdown, trace its blast radius:

1. Go to **`Companies`** and click **`Trace Downstream`** in the toolbar (or open any company's drawer and click **`Trace`**).
2. Click the company you want to trace from.
3. The view switches to **`Downstream Trace`**:
   - Irrelevant companies are hidden.
   - The starting company is tagged **`START`**.
   - Every reachable downstream company across **all** BOMs is layered left-to-right into tiers with directional arrows.
   - Any company attached to a BOM finished-good root node is tagged **`ROOT`**.
   - Every node keeps its compliance status dot and label.
4. Click any node in the trace to open its profile drawer. Click **`Re-select`** to pick another starting point, or **`Exit Trace`** to return to the full grid.

> **Hard Limit**: Tracing reads only the explicit supply links you built in Step 4.5. If a trace stops early or says `No downstream companies`, you either reached the end of the chain or forgot to create links on the BOM edges.

### 4.7 Step 6: Market Access Assessment (`Market Access`) and Upstream Alerts

Open **`Market Access`** from the top bar (or click **`Access`** on the BOM `ROOT` node).

1. Select **`Entity`** (dropdown lists only companies linked to the active BOM's root finished-good node) and **`Target Market`**:
   - Built-in markets: `China Mainland`, `European Union`, `United States`, `United Kingdom`, `Japan`, `South Korea`, `Canada`, `Australia`, `India`.
2. **Automatic Upstream Compliance Warning (Read This Carefully)**:
   - As soon as you select an `Entity`, the app traverses upstream across the active BOM's supply links and inspects every upstream supplier's compliance status.
   - If any upstream company is **`Severe`** (red), a red **`Upstream Severe Compliance Alert`** banner appears listing up to 3 company names (+ count of additional severe and `At Risk` companies).
   - If none are `Severe` but at least one is **`At Risk`** (yellow), a yellow **`Upstream Compliance Risk`** banner appears.
   - **What it does NOT do**: It does **not** compute a numerical risk score, does **not** weight categories, does **not** invoke AI, and does **not** flip your `Access Status`. Humans make the decision.
3. **Logging Evidence, Open Items, and Status**:
   - **`Key Evidence`**: Click **`+ Add Evidence`** to record `Evidence Title` (required), `Summary` (optional), and `Source / Reference` (document name, URL, or report ID).
   - **`Open Items`**: Click **`+ Add Item`** to track unresolved verification tasks (`Item Title` + optional `Details`).
   - **`Access Status`**: Select **`Pending`**, **`Verified`**, or **`Blocked`**.
   - **Non-Negotiable Validation Rules**:
     - If **`Key Evidence`** is empty, you can **only** save as **`Pending`**.
     - If **`Open Items`** still has any item in it, you **cannot** save as **`Verified`**.
   - Click **`Save Assessment`**. Assessments are saved independently per `BOM × Entity × Target Market`. Switching entity or market with unsaved edits prompts you before discarding.

### 4.8 BOM Integrity Validation and Duplicate Company Merging

- **Validate BOM Integrity**: Click **`⋯` → `Validate BOM Integrity`** in the BOM top-right bar to scan the active BOM for missing company links, unlinked edges, missing plant routes, severe compliance suppliers, and unverified entities.
- **Duplicate Company Review**: If legacy imported data contains multiple company records with the same normalized name, a warning banner (`N duplicate company groups`) appears at the top of `Companies`. Click **`Review "<Name>"`** to inspect addresses, contacts, nodes, and plants. Merge **only** if they are genuinely the same legal entity—merged records migrate all node links, plants, and assessments to the master record and preserve the old archive under `Merge History`.

---

## 5. Phase II: Sales & Operations (`Sales & Operations`)

Click **`Sales & Operations`** in the top bar. Its internal navigation has four views: **`Overview`**, **`Supply & Batches`**, **`Logistics & Customs`**, and **`Markets & Demand`**.

### 5.1 Bridging Setup: Product SKU, Assembly Factories, and Target Markets

Do not expect charts to render out of thin air. Complete these three setup actions first:

1. **Register Product / SKU (Recommended)**:
   - Click the top-left SKU chip (starts as **`No Product`**) to open **`BOM & Product Reference`**.
   - Click **`+ Register SKU`** (or **`Edit SKU`**) to set Product Name, `Sales SKU` (used to validate daily CSV imports), `Unit`, and `Unit Mfg Cost ($)`.
   - In the same drawer, **`Sync Local Entities`** refreshes factory names from BOM `localStorage`, and **`Import BOM`** lets you attach an external BOM JSON file read-only if you did not build BOM in the same browser.
2. **Select Assembly Factories (`Supply & Batches`)**:
   - Go to **`Supply & Batches`**.
   - Any active plant belonging to a BOM final assembly company appears automatically as a candidate card with an accent **`Select`** badge. Click it to adopt it into Sales scheduling.
   - Or click **`+ Select Factory`** (top-right) to search BOM assembly plants or type a brand-new standalone factory under **`Add factory manually`**.
   - **Existing Factory Stock**: Click **`Stocktake Inventory`** (top-right of the Production Curve card) to record actual physical inventory already sitting at the selected factory on `Today`.
3. **Create Target Markets (`Markets & Demand`)**:
   - Go to **`Markets & Demand`** and click **`+ Add Market`**.
   - Fill in `Market Name`, `Region Code` (e.g., `US`, `EU`, `UK`), `City / Port`, and **`Initial Sellable Inventory`** (opening stock on the workspace's inventory anchor date).
   - Click **`Market Settings`** (or click a market row from `Overview`) to edit `Priority`, `Last-Mile Cost / Unit ($)`, `Fulfillment Cost / Unit ($)`, `Channel Commission / Unit ($)`, or to click **`Stocktake Sellable Inventory`** to override today's physical count.

### 5.2 Editing Production and Demand Curves

Both **`Production Curve`** (in `Supply & Batches`) and **`Demand Forecast Curve`** (in `Markets & Demand`) use the same functional curve editor:

- The X-axis origin is **hard-locked to local `Today`** and advances automatically with the calendar.
- Each curve controls its own horizon independently via the toolbar buttons **`1M`** (30d), **`2M`** (60d), **`3M`** (90d), **`6M`** (180d), or the custom day box (`7`–`365d`).
- The badge `Next Nd Total` displays the live integral (area under the curve) over the visible horizon.

Use any combination of these **three input methods**:

1. **Method A — `Rate Points` Mode (Drag Daily Rates)**:
   - Default mode. Drag control dots vertically (rate per day) or horizontally (date).
   - Click empty space in the plot area to insert a new control point.
   - Click any control point to select it and use the bottom contextual bar to type an exact `Date` and `Daily Output` / `Daily Demand`, click **`Apply`**, or click **`Delete`**.
2. **Method B — `Select Range` Mode (Range Total Averaging & Custom Shaping)**:
   - Use this when you know a lump-sum target ("we will produce 5,000 units across these 14 days" or "holiday demand over these 10 days will be ~2,400 units") without knowing daily granularity.
   - Click **`Select Range`** in the top-left mode toggle, then click-and-drag horizontally across the date interval on the chart.
   - In the contextual bar below the chart, click **`Set Range Total`**, confirm `Start Date` / `End Date`, type **`Range Total`**, and pick a **`Distribution`**:
     - **`Uniform`**: Flat average (`totalQty / days`) across the entire interval.
     - **`Custom Shape`**: Places draggable diamond anchors inside the hatched block. Drag anchors up or down to tilt or peak the curve—**the integral total stays mathematically locked to your entered `Range Total`**.
   - Click the pill label at the top of any range block later to edit its total inline, toggle **`Switch to Uniform`** / **`Custom Shape`**, or click **`Revert to Rate`** to remove the block.
3. **Method C — `Import CSV` (Exact Daily Records)**:
   - Click **`Import CSV`** in the curve toolbar. Either choose a `.csv` file or paste CSV text directly.
   - **Strict Validation Rules**:
     - Must include a header row and at least one data row.
     - Required columns: `date` (YYYY-MM-DD), `sku`, `qty`.
     - **Weekly/monthly rows, duplicate dates, malformed dates, and negative quantities are rejected.**
     - If you configured a `Sales SKU`, the `sku` column must match it.
   - Example:
     ```csv
     date,sku,qty
     2026-12-06,SKU-G200,120
     2026-12-07,SKU-G200,145
     2026-12-08,SKU-G200,130
     ```
   - Imported records render as vertical bars overlaid on the curve and merge by date (re-importing a date overwrites that date's imported value).

### 5.3 Production Batches: Consolidation, Confirmation, and Editing

Instead of dispatching daily dribbles, consolidate a span of factory production into a **Production Batch**:

1. **Create a Batch from the Curve (Fastest)**:
   - In **`Supply & Batches`**, switch to **`Select Range`**, drag across the production window on the curve, and click **`Create Batch`** in the selection bar. Start date, end date, and integrated quantity populate automatically.
   - *Note*: While a range is selected on the curve, the top-right **`+ New Batch`** button intentionally hides so you do not click the wrong one. Click **`Cancel`** on the selection bar to restore the top-right button.
2. **Create a Batch Manually**:
   - Click **`+ New Batch`** in the top-right header, specify `Batch Code`, `Start Date`, `End Date`, and `Wait Days` (`extraWaitDays` for QC/packing/staging after production finishes).
   - **Availability Formula**: Production occupies the half-open window `[startDate, endDate)` and releases to factory available stock on `Available Date = endDate + extraWaitDays`.
3. **Inspecting, Editing, and Confirming a Batch**:
   - Click any row in **`Production Batches`** to open the Batch drawer.
   - **`Market Allocation`** shows exact `Allocated`, `Dispatched`, `Planned`, and `Remaining` units plus clickable links to every shipment drawing from that batch.
   - While a batch is **`Planned`**, you can edit its code, dates, wait days, and notes, or click **`Delete Batch`**.
   - Once production actually finishes, click **`Confirm Completion`** and enter **`Actual Completed Quantity`**. The batch status changes to **`Completed`**, locks its planned fields, and overrides the curve integral with the confirmed production quantity.

### 5.4 Splitting Batches into Multi-Market Shipments & Saved Lanes

To allocate a consolidated batch to one or more target markets:

1. In **`Supply & Batches`**, click **`Schedule Shipment`** on the batch row (or **`+ Schedule Shipment`** inside the Batch drawer).
2. **`Schedule Batch Shipment`** opens with a live allocation summary bar (`Batch Total`, `Previously Allocated`, `This Allocation`, `Remaining`).
   - Total allocation across prior and new shipments is strictly capped at **`100%`**. Exceeding 100% disables submission.
3. Click **`+ Add Market Allocation`** to add as many destination rows as needed. For each row:
   - Choose **`Target Market`** and enter **`Allocation (%)`**. **`Computed Qty`** updates live.
   - Optionally select a **`Saved Lane`** to autofill carrier, mode, transit/customs/putaway days, freight costs, and ports.
   - Fill or adjust:
     | Field | Notes |
     | :--- | :--- |
     | **`Dispatch Date`** | Defaults to the batch's `Available Date`. |
     | **`Transport Mode`** | `Ocean` (default 18d), `Ocean Express` (14d), `Air` (5d), `Rail` (16d), `Truck` (5d). |
     | **`Transit Days`** | Port-to-port / linehaul transit duration (`>= 0`). |
     | **`Customs / Putaway (d)`** | Separate integer days for customs clearance and warehouse receiving/putaway (`>= 0`). |
     | **`Carrier`** | Carrier or forwarder name. |
     | **`Fixed Freight ($)`** / **`Unit Freight ($)`** | Shipment total logistics cost = `Fixed Freight + (Unit Freight × qty)`. |
     | **`Origin Port`** / **`Destination Port`** | Optional port codes or names. |
     | **`Notes`** | Free-text operational notes. |
4. Click **`Create Shipment`**. All market allocation rows are validated and committed atomically.

**Saving Reusable Routes (`Saved Lanes`)**:
- Go to **`Logistics & Customs` → `Saved Lanes`** (or `⋯ → Shipping Lanes…`), click **`+ New Lane`**, and save standard `Origin Factory → Target Market` templates so you never have to retype the same transit days, ports, and freight rates repeatedly.

**Alternative Shipment Creation Paths**:
- **Single-Market Replenishment**: In **`Markets & Demand`**, click **`+ Replenish`** (right panel header) to open `New Shipment` pre-targeted to that market.
- **Bulk CSV Import**: In **`Logistics & Customs`**, click **`Import CSV`** and provide:
  ```csv
  from,to,depart_date,qty,mode,transit_days,carrier
  Factory A,US West,2026-12-10,500,sea_express,14,Matson
  ```

### 5.5 Logistics Tracking, Status Definitions, In-Transit Edits, and Milestones

Open **`Logistics & Customs`**:
- **Top Navigator (`Market ↔ Factory`)**: Click a market or factory card to filter the shipment table to that corridor without crossing spaghetti lines.
- **Toolbar**: Search by shipment code, carrier, B/L number, or port; filter by status chips (`All`, `In Transit`, `Customs / Putaway`, `Pending Confirmation`, `Planned`, `Dispatch Due`, `Blocked`, `Shelved`); click **`Filters`** to reveal advanced filters for **`Full-Cycle Elapsed %`** (`0–50%`, `50–70%`, `70–100%`, or custom min/max) and **`Key Milestone`** date thresholds (`Putaway Complete`, `Earliest Sellable`, `Port Arrival`, `Customs Release` across `Planned / Actual`, `Planned`, `Projected ETA`, or `Confirmed Actual Only`).

**Complete Shipment Operational Status Reference**:

| Badge | Meaning |
| :--- | :--- |
| **`Planned`** | Scheduled in the future; dispatch date has not arrived yet. |
| **`Dispatch Due`** | Planned dispatch date has passed, factory inventory validation passed, but **no actual dispatch confirmation has been recorded**. |
| **`In Transit`** | Actual dispatch confirmed; currently moving toward port/border. |
| **`Arrival Due`** | Expected port arrival date has passed without an actual arrival confirmation. |
| **`At Customs`** | Actual port arrival confirmed; awaiting customs release. |
| **`Customs Due`** | Expected customs release date has passed without confirmation. |
| **`Putaway`** | Actual customs release confirmed; moving to market warehouse putaway. |
| **`Putaway Due`** | Expected putaway date has passed without confirmation. |
| **`Shelved`** | Putaway complete confirmed. (Held as `Next-Day Sellable` on day `D`; joins market available inventory on `D+1`.) |
| **`Blocked`** | Failed inventory validation (e.g., factory lacked sufficient stock at dispatch). Excluded from replenishment totals until fixed. |
| **`Cancelled`** | Cancelled prior to actuals. |

**Making Changes While Cargo Is In Transit**:
Click any shipment row to open the right-hand inspector drawer:
1. **`Shipment Details & Docs`**:
   - Before any actual milestone is recorded, you may edit `Dispatch Date`, `Quantity`, `Source Batch`, or click **`Cancel Shipment`**.
   - **After actuals are recorded**, `Dispatch Date`, `Quantity`, and `Source Batch` lock to protect historical facts, but you can still freely edit **`Transport Mode`**, **`Transit Days`**, **`Customs Days`**, **`Putaway Days`**, **`Carrier`**, **`Fixed/Unit Freight`**, **`Origin/Destination Port`**, **`B/L No.`**, **`Tracking No.`**, **`Container No.`**, **`Voyage No.`**, and **`Notes`**, then click **`Save`**.
   - Click **`+ Stopover Port`** to add (or `Remove` to delete) intermediate port calls.
2. **`Progress & Milestones`**:
   - Click **`Confirm Actual`** beside **`Dispatched`**, **`Port Arrival`**, **`Customs Release`**, or **`Putaway Complete (D)`** to record the real date.
   - Subsequent estimated dates automatically cascade forward from your latest confirmed milestone, while original planned dates remain visible for comparison.
   - Made a mistake on a confirmed date? Click **`Correct / Amend`** on that milestone (or open **`⋯ → Confirmed Facts Ledger…`** in the Sales top-right menu) to supersede the record with a corrected date/quantity and audit reason.

### 5.6 Daily Simulation Execution Order and the `D+1` Rule

If numbers ever look off by one day, read this exact daily settlement order used by `sim-engine.js` before calling it a bug:

1. **`D+1` Sellable Release**: Any shipment whose putaway completed **yesterday** (`D-1`) converts into today's market sellable inventory at the start of the day. (Putaway completed **today** stays in `Shelved · Sellable Next Day` until tomorrow.)
2. **Factory Batch Release**: Any production batch whose `Available Date` is today releases its authoritative quantity (confirmed actual quantity if completed, otherwise curve integral) into factory available inventory.
3. **Shipment Validation & Dispatch**: Shipments departing today are checked against factory available inventory. Valid shipments deduct from the factory; insufficient stock marks planned shipments **`Blocked`** (confirmed actual dispatches obey reality first and log an explicit inventory conflict/adjustment).
4. **Market Demand Deduction**: Today's market demand (imported daily CSV if present, else curve evaluation) is deducted from market sellable inventory. Any unmet remainder becomes today's **`Demand Gap`**.
5. **End-of-Day Stocktake**: If an `inventory_stocktake` fact is recorded for today on a factory or market, it resets that node's ending balance **after** today's movements and demand are settled.

### 5.7 Sales `Overview` KPI Definitions

Do not misread the top KPI strip on `Sales & Operations → Overview`:

- **`Available Inventory`**: End-of-day available stock (factory + market pooled when unfiltered; single factory or single market when filtered; shows `—` if you filter by **both** a specific factory and a specific market simultaneously, because market stock cannot be split by origin factory).
- **`In Transit`**: Cargo with confirmed actual dispatch that has not yet been confirmed arrived, cleared, or shelved.
- **`Customs / Putaway`**: Confirmed arrived awaiting customs release **plus** confirmed cleared awaiting warehouse putaway.
- **`Shelved · Sellable Next Day`**: Confirmed shelved **today**—physically in the warehouse, locked until tomorrow (`D+1`).
- **`Projected Dispatched · Unconfirmed`** *(shown only when `> 0`)*: Planned shipments past their dispatch date that passed inventory checks and were deducted from projected factory stock, but still lack actual dispatch confirmation.
- **`Pending Production Release`** *(shown only when `> 0`)*: Output accumulating inside an active production batch window that has not yet reached its `Available Date`.
- **`7-Day Expected Putaway`**: Executable, un-shelved shipments whose expected putaway falls within `[Today, Today + 7]`.
- **`Markets at Risk`**: Count of target markets with any projected demand gap inside the selected horizon (`Next 7 / 30 / 60 / 90 Days`).
- **`Open Exceptions`**: Count of active conflicts, blocked shipments, and overdue unconfirmed milestones.

---

## 6. Complete Guide to Reading the Bottom Trend Chart

### 6.1 Where the Chart Appears (and Why There Is No Legend)

The exact same SVG trend chart (`renderTrendChartSvg`) appears in two locations:
1. Bottom of **`Sales & Operations → Overview`**.
2. Bottom-left of **`Sales & Operations → Markets & Demand`** (`Sellable Inventory & Projected Gap`).

**There is intentionally no legend printed inside the SVG.** Read Section 6.2 instead of guessing what the colors mean.

### 6.2 The Five Visual Elements Decoded

X-axis = calendar dates starting from **`Today`** through your selected horizon (`7` / `30` / `60` / `90` days). Y-axis = units (auto-scaled to 115% of the peak value, rounded up to the nearest 100).

| Visual Element | Exact Metric | What It Tells You |
| :--- | :--- | :--- |
| **Dark blue solid line (`#0047ab`) + pale blue shaded fill underneath** | **Available Inventory** (end-of-day sellable stock) | Your real sellable buffer at the end of each day. Slopes downward as demand consumes stock; steps upward on `D+1` when replenishments become sellable. **Touching 0 means stockout.** |
| **Blue dashed line (`#0066cc`, 4px dash)** | **Pipeline Volume** (`inTransit + atBorder + inCustoms + shelvedPendingNextDay + projectedInPipeline`) | Everything currently moving through logistics toward the market(s). Rises when shipments depart; drops when shipments enter sellable stock. |
| **Ochre / amber vertical spikes (`#c86400`)** | **Newly Sellable Arrivals (`D+1`)** | Spikes rising from the X-axis on exact days when stock converts to sellable. **Hover your mouse directly over any amber vertical line** to see a tooltip: `YYYY-MM-DD Newly Sellable +N`. |
| **Red solid line (`#d92d20`)** *(single-market view only)* | **Daily Demand Gap** | Exact number of units of demand that cannot be fulfilled on each day. Flat at 0 = 100% fulfilled. **Any rise above 0 = real daily shortage.** |
| **Pale red vertical shaded band** *(single-market view only)* | **Projected Gap Window** | Full-height vertical highlight spanning consecutive stockout days. Matches the start date, end date, peak shortfall, and total gap printed in the **`Projected Gaps & Replenishment`** card beside it. |

### 6.3 How Filters Change What Lines Appear

Do not panic when lines appear or disappear as you switch dropdown filters:

| Active Filter Scope | Dark Blue Solid + Fill (Available) | Blue Dashed (Pipeline) | Amber Spikes (Arrivals) | Red Solid + Pale Red Band (Gap) | Why |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Single Market** (`Markets & Demand`, or `Overview` = `All Factories` + 1 Market) | Yes | Yes | Yes | **Yes** | Complete single-market diagnosis. |
| **All Markets Aggregate** (`Overview` = `All Factories` + `All Markets`) | Yes | Yes | Yes | **Hidden** | Hides aggregate gap lines so excess inventory in Market A does not mask a stockout in Market B. Check the **`Target Markets`** card above the chart for per-market red **`Gap`** tags. |
| **Single Factory** (`Overview` = 1 Factory + any Market filter) | **Hidden** | Yes | Yes | **Hidden** | Market inventory is pooled across factories and cannot be attributed to one factory. Chart switches to **`Selected Factory Replenishment Trend`** showing only that factory's pipeline and arrivals. |

### 6.4 Four Common Chart Patterns and How to Diagnose Them

1. **Healthy Sawtooth**: Dark blue line slopes down steadily, an amber spike fires *before* it hits 0, and the dark blue line jumps back up. No red bands. Nothing to fix.
2. **Late Replenishment (Classic Mistake)**: Dark blue line hits 0, a pale red band + red solid line appear, **a blue dashed line is already elevated above it**, and an amber spike lands *inside* or *to the right of* the red band. Meaning: you already shipped stock, but it arrives too late. Fix by switching mode (e.g., `Ocean` → `Air`), expediting customs/putaway, or shipping an earlier batch.
3. **Unreplenished Stockout**: Dark blue line drops to 0, pale red band continues to the right edge, and **both the blue dashed line and amber spikes are flat at 0**. Meaning: you never scheduled a shipment. Go to `Supply & Batches` (allocate a batch) or click `+ Replenish`.
4. **Aggregate Dashboard Looks Fine, But `Markets at Risk` > 0**: On `Overview` (`All Markets`), the combined dark blue line stays well above 0 while `Markets at Risk` shows `1 / 3`. Meaning: one market is overstocked while another is starving. Click the red `Gap` market row to inspect its single-market chart.

---

## 7. Optional Extension: AI Assistant (`AI Assistant`)

### 7.1 You Do Not Need This to Use the App

The **`AI Assistant`** button at the top right opens an optional, experimental sidebar. **Every operational capability in Sections 4–6 works 100% locally with zero AI configuration.** If you do not want to manage external API keys or debug third-party model endpoints, ignore this button completely.

### 7.2 What Is Actually Built Under the Hood

If you choose to test it, here is what the codebase actually provides:

1. **Configuration (`Settings` tab)**:
   - Fields: `API Base URL` (OpenAI-compatible endpoint), `API Key`, `Model` (placeholder default `deepseek-v4.1-flash`—replace with your provider's real model ID), `Reasoning Effort` (`low` / `medium` / `high` / `none`), `Max Output Tokens` (64–4096), `Max Tool Calls` (1–12), `Max Model Rounds` (1–12), `Max Total Tokens` (500–100000), and `Streaming` toggle.
   - **Key Handling**: Your `API Key` is kept **only** in the current tab's `sessionStorage` and closure memory. It is never written into `localStorage` settings, never exported in JSON backups, never written to audit logs, and disappears when you close the tab.
2. **Live Context Chip**:
   - The bar under the AI header shows what module and entity drawer you currently have open (e.g., `Context: Sales & Operations · Shipment SHP-001`). Click **`Clear`** to detach context or **`Attach`** to re-attach.
3. **Privacy Redaction Layer**:
   - Before payloads leave the browser, real company/factory/market/product names and sensitive fields pass through a local anonymizer (`shared/ai-anonymizer.js` + `ai-privacy.js`). When confirmation is required, the sidebar pauses and displays **`Confirm Redacted Content`** so you can inspect exactly what will be sent (`Confirm & Send` or `Cancel`).
4. **Read-Only Default (`Read`) and Six Query Tools**:
   - By default, the assistant runs in **`Read`** mode and can only call 6 local read-only query tools backed by the exact same `SCDataStore` / `SC.SimEngine` / `SC.TimeSeries` calculations used by the UI. It cannot alter business data.
5. **Timed Write Authorization (`Write`) and Hard-Blocked Operations**:
   - Click the **`Read`** pill at the top of the sidebar to open the authorization drawer.
   - You may grant temporary write access for **`15 min`**, **`30 min`**, or **`60 min`**, scoped strictly to two narrow actions:
     - **`Shipment ETA Adjustment`** (updates planned/revised ETA while preserving immutable `originalPlan` and recalculating stockout impact).
     - **`BOM Compliance Update`** (updates a company's four-color compliance status and reason).
   - Click **`Revoke`** anytime to drop back to `Read`.
   - **Hard-Blocked Even Under Write Grant**: Deletions, cancellations, bulk multi-record edits, overwriting confirmed actual dates (`*ActualDate`), ambiguous targets, and stale workspace versions (`VERSION_CONFLICT`) are rejected in code.
6. **Independent Audit Vouchers & One-Click Undo (`Audit` tab)**:
   - Every committed AI write generates a local audit voucher (stored in `sc-ai-audit-v1`, separate from chat messages in `sc-ai-chat-v1`) recording target ID, timestamp, field before/after diffs, and simulated stockout impact, with an **`Undo`** button.
   - Clicking **`New`** or **`Clear`** wipes only chat messages; **audit vouchers remain intact**.

### 7.3 Hard Limits and Why It Might Fail for You

- **Model Variance**: Cheaper or smaller models frequently fail at multi-step tool calling or strict JSON adherence. The client has fallback parsers, but garbage-in from a weak model still produces mediocre answers.
- **Browser CORS Blocks**: Requests go directly from your browser to your configured `Base URL` so no untrusted proxy ever sees your API key. If your API vendor forbids browser cross-origin requests (CORS), calls will fail immediately unless you put a trusted local reverse proxy in front of it or wrap the app in Electron/Tauri.
- **No Built-In Web Search**: External web research is disabled by default unless separately configured; the model cannot browse live compliance news for you out of the box.
- **Bottom Line**: Explore it at your own discretion. Treat the main workspace UI and deterministic simulation engine—not an LLM reply—as the source of truth.

---

## 8. Common Mistakes & Blunt Troubleshooting

| Problem You Think Is a Bug | What Actually Happened and How to Fix It |
| :--- | :--- |
| **"I opened `index.html` and my BOM factories aren't showing up in Sales."** | You double-clicked `index.html` (`file://`) instead of running `python3 -m http.server 8765`, **OR** you forgot to add a Plant (`+ Add Plant`) to the company linked to your BOM `ROOT` node. Fix both, then click `Sync Local Entities` inside Sales' SKU drawer. |
| **"The screen is completely blank on startup!"** | You have not entered any data yet. Follow the 3 steps printed right in the middle of the page. |
| **"My `Trace Downstream` graph says `No downstream companies`."** | You linked companies to BOM nodes, but never clicked the `+ Link` pill on the BOM edges to establish `Supplier → Receiver` links (Section 4.5). |
| **"`Market Access` refuses to save `Verified`!"** | Either you added zero `Key Evidence` items, or you still have unresolved items sitting in `Open Items`. Clear open items and add at least one evidence record. |
| **"`Market Access` isn't auto-calculating a risk score!"** | It is not supposed to. Automated risk scoring was deliberately removed. You get deterministic upstream red/yellow compliance alerts; you make the status call yourself. |
| **"I confirmed `Putaway Complete` for today, why is today's `Available Inventory` still 0?"** | Because of the `D+1` rule (Section 5.6). Stock put away on day `D` sits in **`Shelved · Sellable Next Day`** today and enters **`Available Inventory`** tomorrow (`D+1`). |
| **"Where did the red gap line and red shaded bands go on the `Overview` chart?"** | You are viewing `All Markets` (aggregate) or a `Single Factory`. Red gap lines/bands appear **only** when a single market is selected (Section 6.3). |
| **"My data vanished!"** | You either changed the browser/port/host (e.g., `localhost` vs `127.0.0.1` or port `8000` vs `8765`) or cleared browser site storage without exporting your two JSON backups. |
| **"AI Assistant fails immediately with a network error."** | Check your `API Base URL` and `API Key` in `Settings`. If both are valid, your provider is blocking browser CORS requests—use a CORS-enabled endpoint or a local proxy. |

---

## 9. Undo History, Full Backups, and Regression Verification

### 9.1 Undo and Redo

Both **`BOM & Compliance`** and **`Sales & Operations`** maintain their own in-session undo/redo stacks accessible from their top bars:
- **Undo**: `⌘Z` (macOS) / `Ctrl+Z` (Windows/Linux)
- **Redo**: `⇧⌘Z` (macOS) / `Ctrl+Shift+Z` (Windows/Linux)

### 9.2 Full Backup Procedure (Two Separate Exports)

Because BOM and Sales persist to separate `localStorage` keys, a complete backup requires **two** JSON files:
1. Open **`BOM & Compliance`** → click **`Export JSON`** (top bar or `⋯ → Export Backup (JSON)`).
2. Open **`Sales & Operations`** → click **`Export JSON`** (top bar or `⋯ → Export Backup (JSON)`).

Remember: **`Import JSON` replaces the current workspace** for that module.

### 9.3 Running Automated Regression Tests (Optional)

If Node.js is installed on your machine (zero `npm install` needed), run the full 15-script regression suite from the `supply-chain-app` root directory to verify the BOM model, Sales simulation engine, fact ledger, batch allocation, privacy redaction, and AI tool handlers:

```bash
set -e
for file in tests/*.js modules/sales/tests/engine.test.js modules/bom/tests/regression.js; do
  node "$file"
done
```
