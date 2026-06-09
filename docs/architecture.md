# System Architecture & Technical Design: TimberFlow

## System Overview
TimberFlow is a visual B2B prototype showcasing an AI‑powered supply chain delay triage pipeline for the forestry and timber industries. It intercepts unstructured supplier delay notices, parses them into deterministic logistics tokens, and generates optimized rerouting choices to mitigate costly sawmill down-time.

```mermaid
graph TD
    A[Unstructured Email Ingress] --> B[AI Entity Extraction NLP]
    B --> C{Structured Variables}
    C -->|materialType| D[Decision Matrix & Routing Engine]
    C -->|volume| D
    C -->|delayReason| D
    D --> E[Alternative Transport Options]
    E --> F[Human-in-the-Loop Triage Console]
    F -->|Operator Authorization| G[Warehouse ERP Update / Reroute Dispatch]
```

---

## 1. Data Pipeline Architecture

### Ingest Layer
The prototype simulates incoming communication from raw suppliers (e.g., Nordic Forestry AB, Carpathian Timber, Oregon Pine Corp). Unstructured text describes transport disruptions like axle failures, customs border inspections, or highway wildfire pass closures.

### AI Extraction Model (Simulated)
The NLP extraction model processes the email body to extract five core logistics variables:
- **Material Type:** Standardized timber categories (e.g., *Spruce Logs*, *Pine Pulpwood*, *Douglas Fir Timbers*).
- **Volume:** Quantified payload sizing (e.g., *400m³*, *250 tons*).
- **Impacted Shipment ID:** Unique transport identifier (e.g., *SE-492*, *PIN-883*, *DF-71*).
- **Delay Reason:** Root-cause categories for reporting and downstream metrics.
- **ETA Delta:** Chronological deviation (original ETA vs. revised ETA) to calculate delay latency.

### Logistics Engine
The system translates the parsed payload into four operational mitigation routes:
1. **Diverted Rail:** Moving the lumber onto adjacent rail networks to bypass local line blockages.
2. **Spot Market Purchase:** Sourcing equivalent wood volume from local spot suppliers near the target mill.
3. **Heavy Haul Truck:** Offloading cargo from stalled railcars/checkpoints onto regional flatbeds for direct road shipping.
4. **Inventory Drawdown:** Tapping into mill safety-stock buffer reserves to keep kilns active.

---

## 2. Interface Design & Human-in-the-Loop (HITL) Strategy

### Cognitive Split-Screen Layout
- **Left Panel (Ingress / Raw Email):** Simulates an email client viewer. The extracted parameters are highlighted directly inside the raw body text using semi-transparent markers, allowing operators to verify the AI's entity-extraction accuracy instantly.
- **Right Panel (Action Control Console):** Displays the structured entity cards and lists three recommended mitigation pathways.

### Trust Engineering via AI Reasoning
To encourage operator trust and minimize operational mistakes, each recommended card displays:
- **Match Confidence Score:** A percentage metric indicating algorithmic suitability.
- **Cost Impact:** Immediate delta showing budget increases or stock transfers.
- **AI Rationale String:** Plain-text explanation justifying the recommendation based on local parameters (e.g., spot-market stock levels or internal safety buffers).

### Authorization Lock
To prevent automated errors or accidental triggers:
- The **"Authorize Action"** button is locked until a mitigation card is clicked.
- Selecting a card generates a confirmation banner showing the financial and timing trade-offs.
- Authorization triggers a visual state update, clearing the ticket and automatically loading the next queue item.
