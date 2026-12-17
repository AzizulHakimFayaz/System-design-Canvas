# FDE Video Screen-Recording Guide — System Design Canvas

This guide provides a 10-shot screen-recording checklist aligned with **Section 12 of `BUILD_PROMPT.md`** for recording your Forward Deployed Engineer (FDE) walkthrough using **System Design Canvas**.

> **Note on personal voice:** This guide intentionally includes `[YOUR PERSONAL FDE DEFINITION PLACEHOLDER]` blocks and optional narration prompts. Fill those in with your own words and lived experience before recording — do not read placeholder text verbatim.

---

## Pre-Recording Setup Checklist

- [ ] **Display resolution:** Set screen or recording window to **1920×1080 (1080p)** at 100% browser zoom (`Ctrl+0`) for sharp card labels and connector text.
- [ ] **Start state:** Start with a **blank canvas** (click **New Diagram** if the sample is already loaded, or clear `localStorage` in a fresh browser profile) so Shot 1 begins cleanly.
- [ ] **Pointer visibility:** Ensure mouse cursor highlighting/click rings are enabled in your screen recorder if desired, and keep **FDE Lens** toggled **OFF** until Shot 6.
- [ ] **Visual style:** Start in **Technical Dark** (default). Optionally switch to **Isometric 2.5D** or **Sketch** during Shot 9 if you want to highlight presentation polish.
- [ ] **Data disclaimer:** Keep the synthetic-data framing clear — this is a learning prototype for a support-ticket triage flow, not connected to a live customer inbox.

---

## Personal Intro Slot (Before or During Shot 1)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [YOUR PERSONAL FDE DEFINITION PLACEHOLDER]                              │
│                                                                         │
│ In your own words (30–60 seconds):                                      │
│ • What "Forward Deployed Engineer" means to you                         │
│ • How you approach bridging user workflows, system design, and code     │
│ • Why you are designing this support-ticket triage prototype today      │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 10-Shot Recording Checklist

### Shot 1 — Blank canvas & the user's workflow/problem
- **On-screen actions:**
  1. Show the open, empty **System Design Canvas** workspace (left component library, open center canvas, right empty inspector).
  2. Briefly hover or point to the canvas area as you frame the problem.
  3. *(Optional)* Drop a single **Canvas Note** summarizing the goal: *"Support agent reviews ticket + suggested summary/urgency/team, then approves or edits."*
- **Optional narration prompt:**
  > *"Before placing a single service box, an FDE starts with the user and the workflow. Here's the problem we're designing for: a support agent opens a ticket, needs quick context — a summary, urgency level, and routing team — and always keeps final say to approve or edit before anything happens."*

---

### Shot 2 — Add the support agent and web interface
- **On-screen actions:**
  1. In the left library under **People & Clients**, drag (or click) **Support Agent** onto the left side of the canvas.
  2. Under **Compute** (or search `"web"`), drag **Web Frontend** to the right of the Support Agent.
  3. Drag a connection from **Support Agent → Web Frontend** and label it in the right inspector (e.g., `HTTPS / Browser UI`).
- **Optional narration prompt:**
  > *"First I place the real operator — our Support Agent — and the Web Interface they work in. Notice how connecting them immediately forces us to name what crosses that boundary."*

---

### Shot 3 — Add the API and backend components, connecting them while explaining request flow
- **On-screen actions:**
  1. Add **API Service** (or **API Gateway** + **Backend API**), **Ticket Service**, and **Triage Service** from the left component library, moving left-to-right with generous whitespace.
  2. Connect **Web Frontend → Backend API → Ticket Service** and **Backend API → Triage Service**.
  3. Click each edge and set readable labels and payload descriptions in the inspector (e.g., `REST`, `Ticket + review payload`, `Classify request`).
- **Optional narration prompt:**
  > *"Next, the frontend talks to a clean Backend API, which coordinates two responsibilities: a Ticket Service for ticket state and decisions, and a Triage Service that generates the suggested summary, urgency, and team."*

---

### Shot 4 — Add the database and monitoring components
- **On-screen actions:**
  1. From **Data**, drag **Relational Database** below/right of the backend services and connect **Ticket Service → Relational Database** (`SQL / reads & writes`, payload: `Tickets, suggestions, and reviewer decisions`).
  2. From **Operations**, drag **Metrics / Monitoring** (and/or **Logs**) and connect **Backend API / Triage Service → Monitoring** (`Telemetry / logs`).
  3. Click **Fit View** so the full left-to-right architecture sits comfortably on screen.
- **Optional narration prompt:**
  > *"Now we make the system durable and observable: a local Relational Database stores tickets, generated suggestions, and what the human actually approved or edited; Monitoring tracks latency, errors, and how often agents override suggestions."*

---

### Shot 5 — Explain component choices, tradeoffs, and what would prompt revisiting
- **On-screen actions:**
  1. Click 2–4 major nodes one by one (e.g., **Web Frontend**, **Backend API**, **Relational Database**, **Triage Service**) so the right **Details Inspector** is visible on camera.
  2. Highlight or fill in the **Technology**, **Why this choice**, **Tradeoff**, and **Assumption / Constraint** fields on camera (or walk through them if using the pre-built sample).
- **Optional narration prompt:**
  > *"Every box on an architecture diagram is a tradeoff, not a logo collection. For each core component, let's look at what I chose, why it fits a learning prototype, what limitation we accept today, and what metric or constraint would make us revisit it later."*

---

### Shot 6 — Turn on the FDE lens and connect technical layers to FDE work
- **On-screen actions:**
  1. Toggle **FDE Lens** **ON** in the top toolbar so the 7 colored layer badges and compact legend appear without covering nodes or lines.
  2. Ensure key nodes are tagged across the 7 layers (`User & Workflow`, `Outcome & Rules`, `UI & Human Review`, `Frontend & API`, `Backend & Data`, `Triage Logic & Evaluation`, `Operations & Handoff`).
  3. Hover/point along the legend while walking through how technical layers map to **discovery, alignment, co-design, integration, evaluation, and handoff**.
- **Optional narration prompt:**
  > *"Here is why this tool exists for an FDE story: when I turn on the FDE Lens, the exact same technical diagram maps directly to FDE work — from discovery and outcome alignment on the left, to co-designing the review UI, integrating the API and database, evaluating triage logic, and handing off monitoring."*

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [YOUR PERSONAL FDE DEFINITION PLACEHOLDER]                              │
│                                                                         │
│ Connect Shot 6 back to your own FDE experience (15–30 seconds):         │
│ • Which of these 7 layers do you spend the most time on, and why?       │
│ • One lesson you want viewers to remember about engineering vs. FDE     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

### Shot 7 — Show the UI / frontend / backend boundary and human approve/edit loop
- **On-screen actions:**
  1. *(Tip: You can click **Load Sample** if you want to switch to the polished Support-Ticket Triage diagram, or highlight the feedback edge on your live diagram.)*
  2. Pan/zoom smoothly toward the **Support Agent ↔ Web Interface ↔ Backend API** loop.
  3. Select the feedback edge showing the **human approve / edit decision** flowing from the UI back to the Backend API and Database.
- **Optional narration prompt:**
  > *"Notice the loop at the center of this design: the Triage Service never auto-sends or auto-closes a ticket. The suggestion surfaces in the UI, the support agent approves or edits it, and that decision is saved back through the API so we can measure real agreement over time."*

---

### Shot 8 — Explain deterministic/mocked first triage logic vs. optional future model
- **On-screen actions:**
  1. Select the **Mock / Rule-Based Classifier** (or Triage Logic) node and show its rationale/tradeoff in the inspector.
  2. Point out the **dashed optional future Model Adapter** node and its dashed connection labeled `"Later if justified"` (or add one from **Compute → External Service**, mark it optional/future, and connect with a dashed edge).
  3. Emphasize the synthetic-data note.
- **Optional narration prompt:**
  > *"In v1, our triage logic is deterministic and rule-based on synthetic examples. An LLM or ML model sits on a dashed 'later if justified' branch — we only earn that complexity once evaluation against labeled examples proves rules fall short."*

---

### Shot 9 — Enter presentation mode and show the final diagram
- **On-screen actions:**
  1. Toggle **FDE Lens** on/off as desired (show how clean the architecture looks with or without FDE tags).
  2. Click **Presentation Mode** in the top bar — left library, right inspector, and editing controls hide, and the diagram fits the full screen.
  3. *(Optional)* Before or after entering Presentation Mode, briefly preview **Technical Dark**, **Isometric 2.5D**, and **Sketch** styles to show the same diagram remains intact across styles.
  4. Exit Presentation Mode via the obvious exit button (or `Esc`).
- **Optional narration prompt:**
  > *"When it's time to walk stakeholders or viewers through the finished system, Presentation Mode clears away the editor chrome and frames the entire data flow cleanly."*

---

### Shot 10 — Export the diagram and save the editable project file
- **On-screen actions:**
  1. Open the **Export** menu in the top bar.
  2. Export **PNG** (or **SVG**) to show you get a crisp diagram image ready for slides or video overlays.
  3. Export **Project JSON (`.json`)** to show the portable, versioned (`1.0.0`) editable file that preserves layout, notes, rationale, and visual settings.
  4. Point out the **Saved** status indicator in the top bar (local browser persistence).
- **Optional narration prompt:**
  > *"Finally, I can export a crisp SVG or PNG for slides and video overlays, and save the portable `.json` project file so anyone can re-open, inspect, and evolve the exact same architecture diagram later."*
