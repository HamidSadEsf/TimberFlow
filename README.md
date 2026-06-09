This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# TimberFlow B2B Supplier Delay Triage – Product Case Study

---

## 1. Project Vision
**TimberFlow** is an AI‑assisted supply chain delay triage console engineered for the forestry and timber industries. It bridges the gap between raw, unstructured logistics communications and deterministic operational overrides. By structuring qualitative disruption emails into actionable logistics parameters, the system empowers dispatch operators to make optimized, cost-minimized routing decisions in seconds.

This prototype demonstrates a complete human-in-the-loop product strategy—prioritizing data visibility, operational safety, and clear decision support.

---

## 2. The Problem Space
Sawmills and veneer processing plants operate on tight manufacturing cycles. Disruption to heavy raw-material inflows (e.g., Spruce Logs, Pine Pulpwood) quickly leads to empty kilns, idling workers, and thousands of dollars in lost yield. 

Currently, logistics coordinators face several pain points:
- **High Cognitive Load:** Delay notices arrive as unstructured emails or text alerts with varying terminology. Coordinators must manually parse material types, volumes, and original vs. revised ETAs.
- **Unstructured Mitigation Options:** Choosing a recovery route (diverting cargo to rail, dispatching heavy haul trucks, ordering local spot-market wood, or pulling internal safety reserves) is ad-hoc, with little immediate feedback on budget or schedule impact.
- **High Risk of Error:** Auto-dispatching without validation can cause duplicate shipments, capacity bottlenecks, or expensive, unapproved emergency purchases.

---

## 3. The Solution
TimberFlow structures and visualizes the triage decision pathway. 

### Core Product Features
- **Extracted Variables Dashboard:** Automatically displays key logistics metrics parsed by the simulated AI pipeline: Material, Volume, Shipment ID, Delay Reason, and ETA shifts.
- **Highlighted Text Context:** The left pane highlights the specific sections of the raw email that triggered the extraction, serving as an instant visual verification mechanism.
- **Logistics Recommendation Engine:** Computes three optimal recovery paths (*Diverted Rail*, *Spot Market Purchase*, *Heavy Haul Truck*, *Inventory Drawdown*) based on regional supply conditions.
- **AI Rationale String:** Prominently details the logical reasoning behind each suggested card (e.g., regional spot pricing, safety stock availability) to build trust and accountability.
- **Human-in-the-Loop Safeguard:** Prevents accidental triggers by locking the "Authorize Action" button until the operator selects and confirms a mitigation pathway.

### Technology Stack
- **Framework:** Next.js (App Router) with TypeScript.
- **Styling:** Tailwind CSS (v4) for a premium, high-contrast dark dashboard theme.
- **Icons:** Lucide React.
- **Data:** Simulated B2B delay payload structures matching typical timber supply chains.

---

## 4. Product Impact
As a portfolio case study representing an pre-production prototype, the system is designed to target and improve key operational metrics:

### Key Metrics to Measure
- **Triage Decision Latency:** The speed of resolving a delay notice (target reduction from typical manual times of ~15 minutes to <30 seconds).
- **Cost-Minimization Accuracy:** The percentage of decisions aligned with the lowest-cost recovery pathway that meets the production schedule window.
- **Sawmill Kiln Idle Rate:** Reduction in plant idle hours caused by raw-material stockouts.
- **Operator System Trust:** Evaluated via click-through rates on suggested choices vs. manual overrides.

### Core User Benefits
- **Reduced Cognitive Fatigue:** Dispatchers no longer have to cross-reference multiple maps and email threads.
- **Financial Traceability:** Real-time visibility into the cost implications of logistics overrides before they are pushed to the ERP.
- **Rapid Queue Clearance:** A structured workflow allowing teams to resolve dozens of delays in a single shift.

### Product Manager Key Takeaways
- **Value Over Infrastructure:** Prototyping client-side interactions allows rapid validation of the UX before committing to database schemas or expensive model training.
- **Explainability as a Feature:** Surfacing the "why" (AI reasoning) is critical for driving adoption in high-risk, traditional industries like heavy logistics.

---

## 5. Visual Walkthrough

Below is an interactive DOM recording (rDOM) demonstrating the core user flow: selecting a pending email, reviewing the highlighted terms, evaluating the recommended options with reasoning strings, and authorizing the override to advance the triage queue.

![TimberFlow Triage Walkthrough](assets/rdom-recording.gif)

### Key Actions to Observe in the Recording:
1. **Highlight Matching:** Note how the text in the raw email on the left corresponds directly to the parameters displayed in the "AI Structuring Analysis" panel on the right.
2. **AI Rationale Evaluation:** Observe the detailed reasoning string visible on each transport recommendation card (e.g., confirming the safety buffer capacity).
3. **Approval Gating:** The "Authorize Action" button is disabled until a recommendation card is clicked, protecting against accidental dispatch.
4. **Queue Advance:** Authorizing a route dynamically shifts the ticket to "Resolved", logs the cost savings, and loads the next delay item.

---

## Repository Architecture

```
Predictive Delay Triage/
├── assets/
│   ├── demo.png                # Header or dashboard static fallback image
│   └── rdom-recording.gif      # High-fidelity compiled DOM session recording
├── docs/
│   └── architecture.md         # Technical architecture and decision pipeline details
├── src/
│   ├── app/
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx          # App entry and font loading setup
│   │   └── page.tsx            # Split-screen dashboard page with dynamic states
│   └── data/
│       └── mock.ts             # Forestry raw material delay schemas and templates
├── .gitignore                  # Keeps node_modules, logs, and internal agent configs hidden
├── AGENTS.md                   # Ignored agent rules configuration
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json                # Defines next, react, and lucide-react dependencies
├── postcss.config.mjs
└── tsconfig.json               # Configures path mappings (e.g., src/*)
```

---

## Getting Started

To run the interactive prototype locally:

```bash
# 1. Clone the repository
git clone <repository-url>
cd "Predictive Delay Triage"

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:3010** in your browser to interact with the system.
