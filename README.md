# FacultyAI — Intelligent Multi-Agent Personal Assistant

FacultyAI is a working web prototype for Deep Learning Project-Based Assignment 02. It provides a command center for a university faculty member and demonstrates natural-language understanding, specialized agents, memory, task planning, simulated email/calendar tools, approval gates, and an inspectable deep-learning baseline.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. To build for production, run `npm run build`. To run the logic tests, run `npm test`.

## Assignment coverage

The command center provides four one-click scenarios from the assignment. The Email Triage view summarizes and classifies synthetic inbox messages, extracts deadlines, drafts replies, and requires approval before the simulated send action. The Daily Planner view shows academic tasks, student progress, scheduling conflicts, and a priority-based schedule. Routine Memory shows recurring activities, learned preferences, and productivity recommendations. Model & Evidence documents the classifier, semantic retrieval, agent workflow, metrics, and submission checklist.

## Architecture

`src/agents.js` contains the orchestration logic. `src/data.js` contains synthetic data only. `notebooks/deep_learning_experiment.ipynb` demonstrates intent classification and semantic retrieval. See `architecture.md`, `requirements.md`, and `docs/technical-report.md` for the design and report.

## Privacy and limitations

This prototype intentionally uses synthetic data. It does not connect to Gmail or Google Calendar, and it does not send email or alter a calendar. Any future integration must add authenticated server-side providers, audit logging, consent screens, rate limiting, and safe failure handling. The educational classifier is a transparent baseline rather than a production-trained foundation model; its metrics are based on the included illustrative evaluation split.
