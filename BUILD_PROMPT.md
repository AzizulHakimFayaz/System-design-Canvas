# Master Prompt: Build a System Design Canvas Website

Copy everything inside the prompt block into your coding agent. Use it in Antigravity, Codex, Cursor, or another coding tool that can read and edit a project folder.

---

## COPY FROM HERE

You are my product designer and senior full-stack engineer. Build a polished, working website called **System Design Canvas**. It must let me visually design a software system by dragging components onto a large canvas, connecting them, editing their details, and presenting or exporting the finished diagram.

Do not stop at a mockup, design, or list of suggestions. Inspect the project folder, make a short implementation plan, then build the working product in small, reviewable phases. Keep the app runnable at the end of each phase. When you finish, give me the exact commands to run it and the exact steps to publish it.

### 1. Product purpose

I am making a video about being a Forward Deployed Engineer (FDE). In the video, I will explain what FDE means to me, then design and build a project while explaining what I choose and why. I want this website to be the system-design tool I use on camera.

The app should help me show:

- The users and real workflow behind a system.
- The software components and how data or requests move between them.
- Why I chose each component and the tradeoffs involved.
- How the system is divided into layers and how each layer connects to FDE work such as discovery, alignment, co-design, integration, evaluation, and handoff.

The main use case is an editable architecture diagram for a small support-ticket triage project. A support agent reviews a ticket, sees a suggested summary, urgency, and team, and approves or edits that suggestion. Use synthetic example data only. Do not connect to a real support inbox or send real messages.

### 2. Product and design direction

Make a purpose-built diagram editor, not a generic drawing page. Use the attached/reference screenshots in the conversation as visual guidance:

- The editor should have a component library on the left, a large open canvas in the middle, and a details inspector on the right.
- The canvas should feel like the dark, polished system-design editor in the reference: a subtle grid, clear cards, visible connector lines, colored component accents, compact controls, and a readable dark theme.
- The finished diagram should also be capable of looking like a clean, colorful architecture illustration that is easy to explain in a video.
- Add an optional **isometric / dimensional presentation style** for nodes and groups. It can use 2D vector shapes and shading to create a 3D impression. Keep editing reliable and fast; do not make the entire editor depend on a complicated WebGL scene. Treat fully interactive 3D as a later optional feature unless the chosen stack makes it simple.
- Provide a hand-drawn or sketch visual option if it fits the selected rendering approach. It must remain readable at normal presentation size.
- Use a restrained professional palette. Use color consistently by category or data flow; do not assign random colors.
- Make the product look intentional at desktop and laptop sizes. Keep a usable tablet layout. Mobile can use a simplified view with clear guidance if a full editor cannot fit.

### 3. Work rules

1. First inspect the existing repository and read its README and agent instructions. Reuse the current stack and conventions if they exist.
2. If the folder is empty, choose a well-supported stack that makes a draggable node editor and connected edges reliable. State the choice and why in `docs/decisions.md` before implementation. Prefer a small, maintainable stack and free/open-source dependencies. Do not add a dependency without explaining the reason.
3. Build in the phases below. Do not attempt to write the whole application in one giant file or one unreviewable change.
4. Keep a task checklist in `docs/build-log.md`. Mark tasks complete only after their acceptance criteria are met.
5. After each phase, run the relevant checks and fix failures before moving on. Do not claim an interaction works unless you have tried it in the browser.
6. Use clear names, small components/modules, and comments for non-obvious behavior. Avoid unnecessary abstractions.
7. Do not add sign-in, team accounts, a paid service, a database server, analytics, or external AI calls to the first release. The first release should work locally and keep the user’s diagram in browser storage, with portable file export/import.
8. Do not place API keys, private credentials, customer data, or secrets in the frontend or repository.
9. If a decision depends on my personal FDE definition or my choice of stack, create an obvious editable placeholder and continue. Do not invent personal experience or claims for me.
10. If deployment needs my account or a secret that is not available, finish the deploy-ready files and write the exact remaining steps for me. Do not pretend it has been published.

### 4. Main layout

Build the first screen with these areas:

#### A. Top bar

- Product mark and name: **System Design Canvas** (a short internal code name is fine).
- Editable diagram/project title.
- A clear saved / saving / unsaved status.
- New diagram action, with a confirmation if there is unsaved work.
- Import action.
- Export menu for at least SVG, PNG, and a portable editable JSON file.
- Presentation mode that hides editing panels and maximizes the diagram.
- Help / shortcuts button.

#### B. Left component library

- Search field that filters components as the user types.
- Collapsible categories with a small, consistent icon for each item.
- Each component can be dragged onto the canvas.
- Clicking a component should also add it near the center of the visible canvas, for keyboard and trackpad users.
- Show a short hint explaining drag-and-drop.
- Include an empty search state and a way to clear the search.

Include these component categories and starter items:

**People and clients:** user, support agent, browser, mobile app, admin.

**Edge and security:** DNS, CDN, WAF, rate limiter, load balancer, API gateway.

**Compute:** web frontend, API service, worker, serverless function, container cluster, external service.

**Data:** relational database, document store, cache, object storage, search index, shared store.

**Messaging:** message queue, event stream, notification service.

**Operations:** logs, metrics/monitoring, alerting, secrets/configuration.

Each item should have a stable type identifier, human-readable name, category, icon, default size, default accent, and editable default fields. Keep the palette data separate from the canvas rendering code so adding an item later is straightforward.

#### C. Main canvas

- Large, pannable, zoomable canvas with a subtle dark grid.
- Place, select, move, and delete components.
- Drag components from the library onto the canvas and show a visible drop location.
- Support multi-select and moving multiple selected nodes together if the chosen editor library supports it cleanly.
- Make connection points visible when a node is selected or hovered.
- Connect one component to another by dragging from an output handle to an input handle. Show a temporary line while the user is dragging.
- Give each connection a direction arrow. Support selecting and deleting a connection.
- Let the user give a connection a label such as `HTTPS`, `REST`, `gRPC`, `publishes event`, or `reads from`.
- Make connection routing readable: avoid passing directly through nodes; use smooth curves or elbows; update connections as nodes move.
- Support zoom in/out, display current zoom, fit diagram, and reset view.
- Support panning by a hand tool or a space-drag gesture. Prevent accidental page scrolling while the pointer is operating the canvas.
- Include undo and redo for important canvas changes.
- Add notes or callouts that can be positioned near a group of components.
- Make empty-canvas guidance useful without covering the canvas after the first component is placed.
- Optional minimap, if it does not distract from the first version.

#### D. Right details inspector

When nothing is selected, show a helpful empty state and quick usage hints.

When a component is selected, allow editing:

- Display name.
- Technology or implementation choice, for example `React`, `FastAPI`, `SQLite`, or `Rules engine`.
- Responsibility / what this part does.
- Why this choice fits the project.
- Tradeoff or limitation.
- Assumption or constraint.
- FDE connection / project layer (for example discovery, user workflow, interface, integration, evaluation, operations, handoff).
- Optional color/category override.

When a connection is selected, allow editing:

- Label / protocol.
- What data or event passes through it.
- Direction and line style, if supported.

Changes in the inspector should update the canvas immediately and save automatically. Validate that labels are not accidentally lost when the user changes focus.

### 5. FDE teaching support

The website is being used to teach system design as part of an FDE project. Include a lightweight way to show the relationship between a technical layer and the FDE work involved. Do not turn the editor into a course platform.

Add an optional **FDE lens** or **Project layers** view that can be toggled on/off. It should let me group or tag components with one of these layers:

1. User and workflow — discovery and observation.
2. Outcome and rules — success measures and alignment.
3. UI and human review — co-design and human decision-making.
4. Frontend and API — translating workflow into a usable contract.
5. Backend and data — integration, permissions, and persistence.
6. Triage logic and evaluation — testing against known examples.
7. Operations and handoff — monitoring, ownership, and feedback.

When FDE lens is on, show restrained colored layer tags or outlines and a small legend. Do not obscure components, connections, or notes. Make it possible to turn the lens off for a clean exported architecture diagram.

### 6. Starter sample: Support-ticket triage

Provide a sample diagram that demonstrates the core product, with editable nodes and connections. It should include:

- Support agent.
- Web interface / ticket queue.
- Backend API.
- Ticket service.
- Triage service.
- Mock/rule-based classifier for the first prototype.
- Local database storing tickets, suggestions, and reviewer decisions.
- Optional future model adapter shown as a dashed, explicitly “later if justified” component.
- Monitoring/logging component.
- A human approve/edit loop from the suggestion back through the UI.

Use arrows and labels to show the request/data flow. Arrange it left-to-right, leave enough whitespace, and avoid crossing lines. Add a few realistic example notes with rationale and tradeoffs. Make clear in the UI that this is a learning prototype with synthetic data; do not imply it has production accuracy or real business results.

### 7. Save, file format, and export

- Automatically save the current project locally in the browser.
- Show an understandable saved status and handle browser storage failures without losing the current in-memory diagram.
- Support JSON export and import using a documented, versioned project schema. Include nodes, their details, edges, labels, notes, visual settings, project title, and canvas layout.
- Validate imported files and show a useful error for invalid or unsupported versions. Do not silently erase the current diagram on a failed import.
- Support SVG export that preserves text, arrows, and the chosen visual style.
- Support PNG export at a crisp presentation resolution. Include an option for transparent or dark background if straightforward.
- Make exported images fit the content bounds with reasonable margins.
- Give exported files readable names based on the project title.
- Keep a portable editable project export clearly distinguished from an image export.

### 8. Presentation quality

- Presentation mode should hide the library, inspector, editing toolbar, and irrelevant controls.
- Fit the diagram to the available screen while respecting its aspect ratio.
- Provide an obvious way to exit presentation mode.
- The user should be able to zoom/pan during presentation if practical.
- Ensure text and connection labels remain readable on a 1080p recording.
- Avoid flicker, oversized motion, and animated effects that make screen recordings difficult to follow.
- Make the canvas usable in a screen recording: pointer visible, labels legible, no tooltips covering important elements, and no distracting toast that stays on screen.

### 9. Accessibility, keyboard, and responsive behavior

- Use semantic buttons and labels; provide accessible names for icon-only controls.
- All non-drag operations must also be possible by clicking or keyboard where practical.
- Show visible focus states and preserve keyboard navigation in side panels.
- Provide keyboard shortcuts for select, pan, delete, undo/redo, zoom, and fit view. Show shortcuts in Help.
- Do not make color the only way to identify categories or FDE layers.
- Respect reduced-motion preference.
- Make contrast good enough for small text and labels on the dark background.
- On smaller screens, let the library and inspector collapse into drawers or tabs. Keep the canvas usable; explain when desktop is recommended.
- Check for overflow, clipped controls, and dialogs that cannot be closed by keyboard.

### 10. Build the product in these small tasks

Track these tasks in `docs/build-log.md`. Work in sequence. Each phase should leave a runnable app.

#### Phase 0 — Inspect and plan

- [ ] List the repository files and inspect existing instructions.
- [ ] Identify framework, scripts, build command, and current deployment setup.
- [ ] Write a one-page implementation plan and chosen stack in `docs/decisions.md`.
- [ ] Write the product acceptance checklist in `docs/build-log.md`.
- [ ] Confirm the editor approach supports draggable nodes, edges, custom node UI, and serialization before adding dependencies.

**Done when:** I can understand the architecture choice and see a task plan before implementation begins.

#### Phase 1 — Working app shell

- [ ] Create app entry point and route if the existing framework needs one.
- [ ] Add top bar, left library panel, central canvas area, and right inspector panel.
- [ ] Add responsive panel collapse behavior.
- [ ] Add dark theme colors, typography, spacing, borders, focus, hover, disabled, and selected states.
- [ ] Add empty-canvas, empty-inspector, and loading/error states.
- [ ] Ensure the app starts with one documented command.

**Done when:** the editor shell renders without overflow at desktop and can adapt to a narrow viewport.

#### Phase 2 — Component catalog

- [ ] Define component metadata in a separate data module.
- [ ] Render categories and component rows/cards with consistent icons.
- [ ] Add search filtering across component names and categories.
- [ ] Add a no-results state and clear-search control.
- [ ] Implement click-to-add near the viewport center.
- [ ] Implement drag-to-add and position the new node at the pointer drop point.
- [ ] Prevent adding an accidental duplicate when a drag ends outside the canvas.

**Done when:** every required starter component can be searched, clicked, and dragged into the diagram.

#### Phase 3 — Canvas navigation and node placement

- [ ] Add the canvas grid and a coordinate model that remains stable when zooming/panning.
- [ ] Support selecting one node and moving it with the pointer.
- [ ] Add clear selected, hovered, focused, and disabled states.
- [ ] Support pan mode and zoom controls.
- [ ] Support zoom around pointer or viewport center without jumping.
- [ ] Add fit-to-content and reset-view controls.
- [ ] Keep page scroll from hijacking canvas gestures.
- [ ] Add delete for selected items with appropriate safeguards.
- [ ] Add an option to duplicate a selected node.

**Done when:** nodes stay where expected through drag, zoom, pan, and fit operations.

#### Phase 4 — Connections

- [ ] Render input/output handles on nodes.
- [ ] Start a connection by dragging an output handle.
- [ ] Draw a live preview line that follows the pointer.
- [ ] Complete a connection by dropping on a valid input handle.
- [ ] Cancel connection on escape, invalid target, or pointer release on empty canvas.
- [ ] Draw arrows with direction and readable route.
- [ ] Keep edges attached when either endpoint moves.
- [ ] Select an edge without selecting its node underneath.
- [ ] Edit edge label, payload description, direction, and style in the inspector.
- [ ] Delete an edge and undo/redo the deletion.
- [ ] Avoid accidental duplicate edges or clearly support intentional duplicates.

**Done when:** I can create, label, select, move endpoints, edit, and delete a connection reliably.

#### Phase 5 — Inspector and design rationale

- [ ] Build the component inspector fields listed in section 4D.
- [ ] Save changes as the user types or when each field loses focus; avoid stale values.
- [ ] Render short technology and responsibility labels on the node card.
- [ ] Keep longer rationale, tradeoffs, constraints, and notes in the inspector or a detail popover.
- [ ] Add validation and character limits only where they improve readability.
- [ ] Add “why this choice?” prompts as hints, not as required filler text.

**Done when:** selecting a node explains what it does and lets me record why I chose it and what its tradeoff is.

#### Phase 6 — Notes, groups, and FDE lens

- [ ] Add movable canvas notes/callouts with editable text.
- [ ] Add a lightweight way to group nodes visually or tag them with one FDE layer.
- [ ] Add the toggleable FDE lens and legend.
- [ ] Make the visual layer tags optional in presentation and export.
- [ ] Include clear empty states and short labels for each FDE layer.

**Done when:** I can show the technical architecture and explain the related FDE work without covering the diagram.

#### Phase 7 — Sample project

- [ ] Build the support-ticket triage sample from section 6.
- [ ] Use synthetic example content only.
- [ ] Include component rationales and tradeoffs.
- [ ] Keep the future model connection visually distinct and labeled as optional/later.
- [ ] Add a `Load sample` action and ask before replacing a non-empty project.
- [ ] Make the diagram fit the canvas on first load.

**Done when:** a first-time user can load the sample and understand the project’s main data flow at a glance.

#### Phase 8 — Local persistence and file handling

- [ ] Define a versioned JSON schema and document it.
- [ ] Save/load projects to browser storage and display save status.
- [ ] Handle storage errors gracefully.
- [ ] Export editable JSON.
- [ ] Import JSON with schema validation, useful errors, and non-destructive failure behavior.
- [ ] Add new-project confirmation and recoverable undo if project replacement is accidental.
- [ ] Make file names safe and readable.

**Done when:** a refresh preserves work, and export/import round-trips nodes, edges, notes, rationale, and layout.

#### Phase 9 — Image exports and presentation mode

- [ ] Export SVG at content bounds.
- [ ] Export a crisp PNG using the selected background and visual style.
- [ ] Confirm exports include node text, connection labels, arrows, and notes.
- [ ] Add presentation mode and exit action.
- [ ] Fit the diagram on screen for presentation.
- [ ] Hide edit-only controls without changing the underlying project.
- [ ] Keep animation subtle or disabled in presentation mode.

**Done when:** I can present the diagram in the browser and save an image that matches what I see.

#### Phase 10 — Visual styles and optional depth

- [ ] Add one coherent default dark technical style.
- [ ] Add an optional sketch/hand-drawn style if it can be kept legible.
- [ ] Add an optional isometric / dimensional treatment using efficient 2D rendering.
- [ ] Keep style changes reversible and included in the project file.
- [ ] Ensure port positions and edge routing still work in every style.
- [ ] Export each style faithfully.

**Done when:** the same editable system can be shown as a precise technical diagram or a more illustrative diagram without losing connections or labels.

#### Phase 11 — Quality, accessibility, and security review

- [ ] Run the project’s build, lint, and type checks if configured.
- [ ] Open the app in a browser and exercise the critical flows manually.
- [ ] Check drag, connect, relabel, move, delete, undo, redo, save, reload, export, import, sample load, and presentation mode.
- [ ] Check the dark canvas and exports at a normal screen-recording resolution.
- [ ] Check keyboard navigation, focus, shortcuts, reduced motion, contrast, and dialog behavior.
- [ ] Check desktop, tablet, and narrow screens.
- [ ] Check browser console and fix app errors and warnings caused by our code.
- [ ] Confirm no secrets or real customer data are present.
- [ ] Add a known limitations section so the first release does not claim unsupported features.

**Done when:** all critical flows work in the browser, project checks pass, and known limits are documented accurately.

#### Phase 12 — Publish preparation

- [ ] Write `README.md` with product summary, screenshots, prerequisites, install/run/build commands, file format, and limitations.
- [ ] Add an appropriate open-source license only if I specify one or the project policy allows it; do not invent ownership terms.
- [ ] Add browser tab title, description, favicon, and social preview image if the host supports it.
- [ ] Add a concise privacy note: first release stores projects in the user’s browser unless the app explicitly implements another storage model.
- [ ] Ensure direct refresh and static asset paths work on the selected deployment host.
- [ ] Configure the production build and document environment variables. Avoid environment variables unless genuinely needed.
- [ ] Create a deploy guide for the selected static host, including exact commands and settings.
- [ ] Check that the published URL uses HTTPS and loads in a private/incognito window.
- [ ] Verify refresh, import/export, and local save after deployment.
- [ ] Prepare a rollback/redeploy note and record the release date/version.

**Done when:** I can follow the written deployment steps and reach a working public version without guessing settings.

### 11. Required documentation files

Create or update these project documents:

- `README.md` — what the app does, how to run it, how to use it, how to build it, and its first-release limits.
- `docs/decisions.md` — stack decision, canvas/editor approach, storage/file approach, export approach, and tradeoffs.
- `docs/build-log.md` — phases above with checkboxes and dated progress.
- `docs/project-format.md` — JSON schema, version field, example project, and import compatibility rules.
- `docs/deploy.md` — exact build and publish instructions for the chosen host.
- `docs/recording-guide.md` — a screen-recording order for demonstrating the app in my FDE video.

### 12. Screen-recording order for my FDE video

Prepare the app and sample diagram so I can record this story:

1. Show the blank canvas and explain the user’s workflow/problem.
2. Add the support agent and web interface.
3. Add the API and backend components, connecting them while explaining request flow.
4. Add the database and monitoring components.
5. Explain for each major component: what I chose, why it fits this learning project, its tradeoff, and what would make me revisit it.
6. Turn on the FDE lens and connect the technical layers to discovery, alignment, co-design, integration, evaluation, and handoff.
7. Show the UI/frontend/backend boundary and a human approve/edit loop.
8. Explain that the first triage logic is deterministic or mocked and that a model is only a future option after evaluation supports it.
9. Enter presentation mode and show the final diagram.
10. Export the diagram and save the editable project file.

Create this as a shot checklist with on-screen actions, optional narration prompts, and places for me to add my own definition of FDE. Do not write personal experience in my voice as if it happened to me.

### 13. Final response from the coding agent

When the work is complete, report:

1. What was built, with paths to the important files.
2. The chosen stack and the reason it fits this product.
3. The exact command to run the development version.
4. The exact build command and any checks actually run, with results.
5. How to operate the drag/connect/edit/save/export/presentation flows.
6. The exact steps to publish it and any account/secret step still requiring me.
7. The limits of this first release and the best next features.

Do not claim publication, testing, or complete behavior unless you actually performed it.

## COPY TO HERE

---

## How to use this prompt

1. Open the project folder you want the coding agent to work in.
2. Paste the full prompt above into the agent.
3. Attach the system-design canvas screenshots as visual references if the coding agent supports image input.
4. Let it complete the first phase and review its stack choice and task plan before it builds the rest.
5. Ask it to continue phase by phase until the publish checklist is complete.

The key product requirement is a true editable canvas: components are draggable, connections attach to component handles, and the diagram can be saved and exported. The dimensional look is a visual style layered onto that editor; it should not make the system diagram hard to edit or explain.
