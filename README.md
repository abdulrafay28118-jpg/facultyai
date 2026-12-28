# Rafay AI — Intelligent Multi-Agent Personal Assistant

Rafay AI is a working web prototype for Deep Learning Project-Based Assignment 02. It provides a minimal personal command center and demonstrates natural-language understanding, specialized agents, memory, task planning, live user-added meetings and inbox items, simulated email/calendar tools, approval gates, and an inspectable machine-learning baseline.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. To build for production, run `npm run build`. To run the logic tests, run `npm test`.

## JARVIS mode

The command center supports a real conversational assistant through the Vite server and browser voice controls. Copy `.env.example` to `.env`, set `OPENAI_API_KEY`, then run `npm run dev`. The key is read only by the server-side `/api/assistant` middleware and is never bundled into the browser. If the API is unavailable, Faculty AI falls back to its local multi-agent router. Voice input uses the browser Web Speech API, and voice output uses the browser speech synthesis API.

## Python reference implementation

The assignment asks for complete Python source code as well as a working prototype. The dependency-light reference implementation is in `python/rafay_ai_agents.py` and uses `data/sample_data.json`.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r python/requirements.txt
python python/rafay_ai_agents.py
```

## Assignment coverage

The command center provides four one-click scenarios from the assignment. The Email Triage view summarizes and classifies synthetic inbox messages, extracts deadlines, drafts replies, and requires approval before the simulated send action. The Daily Planner view shows academic tasks, student progress, scheduling conflicts, and a priority-based schedule. Routine Memory shows recurring activities, learned preferences, and productivity recommendations. The Live Workspace lets Rafay add meetings and inbox items instantly; these persist in browser storage and appear in the counters, Planner, and Inbox. Model & Evidence documents the classifier, semantic retrieval, agent workflow, metrics, and submission checklist.

## Architecture

`src/agents.js` contains the web orchestration logic. `src/data.js` and `data/sample_data.json` contain synthetic data. `python/rafay_ai_agents.py` provides the complete Python agent reference implementation. `notebooks/deep_learning_experiment.ipynb` demonstrates intent classification and semantic retrieval. See `architecture.md`, `requirements.md`, `docs/technical-report.md`, `docs/submission-checklist.md`, and `docs/demo-script.md` for the design, report, and submission mapping.

## Privacy and limitations

The assignment demonstration uses synthetic sample data and separately labeled user-added browser workspace data. It does not connect to Gmail or Google Calendar, and it does not send email or alter a calendar. Any future provider integration must add authenticated server-side providers, audit logging, consent screens, rate limiting, and safe failure handling. The educational classifier is a transparent TF-IDF/logistic-regression baseline rather than a production-trained foundation model; its metrics are based on the included illustrative evaluation split and are documented in the notebook and report.
