# FacultyAI Architecture and Design

## Selected design
- Option A: Quiet academic command center — probability 0.06.
- Option B: Midnight operations desk with luminous mint signals — probability 0.11.
- Option C: Editorial research notebook — probability 0.04.

Chosen: **Midnight operations desk with luminous mint signals**.

### Design movement
A restrained blend of mission control interfaces and editorial academic software: dense enough for real work, calm enough for planning.

### Core principles
1. Make priorities visible before details.
2. Keep agent activity explainable and traceable.
3. Use warm contrast for human approvals and risk states.
4. Make every important result actionable in one click.

### Color philosophy
Near-black blue-gray creates focus; paper-white typography preserves readability; mint marks confirmed intelligence and healthy system state; amber marks review-required decisions; rose marks conflicts or overdue work.

### Layout paradigm
A persistent left command rail, a wide operational canvas, and narrow contextual side panels. Important work is presented as a vertical sequence of decisions rather than a generic centered dashboard grid.

### Signature elements
- Thin mint signal lines and small status dots for agent telemetry.
- Large editorial numeric metrics paired with compact evidence labels.
- Approval cards with a distinct amber edge and explicit next action.

### Interaction philosophy
The interface explains what happened, why it happened, and what the user can approve. Simulated actions are clearly labeled. The user can move from overview to evidence without losing context.

### Animation
Use short 160–220ms transitions, gentle panel fades, and a single pulsing live signal. Never use distracting looping motion for data.

### Typography
Use system sans for functional content and a high-contrast serif display face for section headings. Headings are compact and editorial; labels use uppercase tracking and short words.

### Brand
FacultyAI is the faculty member's operational co-pilot: organized, transparent, and quietly proactive.
Personality: precise, calm, accountable.
Voice: direct and useful. Example lines: “Three decisions are waiting on you.” “Tomorrow is protected around the highest-impact work.”

### Wordmark
A small two-line signal mark: a mint vertical bar beside the word FacultyAI, with the A rendered as a triangular route marker in the final visual identity.

### Signature brand color
Signal mint: #86efc1.

## Technical architecture
- Frontend: React + Vite + TypeScript-compatible JSX.
- UI: CSS modules via a single semantic stylesheet, no external image dependencies.
- Data: local synthetic datasets in `src/data.js`; all destructive or external actions are simulated and gated.
- Orchestration: `src/agents.js` routes user requests to Email, Academic, Scheduling, Memory, and Planning agents.
- Deep learning demonstration: `notebooks/deep_learning_experiment.ipynb` uses TF-IDF/logistic classification and cosine semantic retrieval as an inspectable educational baseline; the UI mirrors these outputs with transparent confidence labels.
- Documentation: `docs/technical-report.md`, diagrams in Mermaid, and scenario cards in the web UI.

## Main views
- `/`: command center overview and assistant console.
- `/inbox`: email triage and approval queue.
- `/planner`: schedule, academic workload, and conflict view.
- `/memory`: routine patterns and retrieved preferences.
- `/evaluation`: deep-learning implementation, metrics, architecture, and assignment checklist.
