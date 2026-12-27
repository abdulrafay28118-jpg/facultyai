# Rafay AI
## Intelligent multi-agent personal assistant

**Deep Learning Assignment 02 · Technical report**  
**Project:** Rafay AI  
**Repository:** https://github.com/abdulrafay28118-jpg/facultyai  
**Interface:** React and Vite  
**Reference implementation:** Python  
**Data policy:** Synthetic assignment data and user-created browser data only

---

## Abstract

Rafay AI is a browser-based personal assistant that coordinates specialist agents for email triage, academic work, scheduling, routine memory, and daily planning. A natural-language request is classified, routed to the relevant agents, and returned with an explainable result and an approval state. The prototype also includes a live workspace where Rafay can add meetings and inbox items. These entries update the Planner and Inbox views immediately and remain available after refresh through browser local storage.

The project combines a working multi-view website, a dependency-light Python implementation, a reproducible notebook experiment, synthetic sample data, architecture documentation, and evaluation evidence. Side effects remain approval-gated. The assistant never claims to have sent an email or changed a calendar without a confirmed external result.

## 1. Problem and objectives

Faculty members coordinate teaching, research supervision, administration, deadlines, meetings, and communication at the same time. Information is spread across different tools, so a useful assistant must understand a request, find the relevant evidence, and coordinate several kinds of work.

Rafay AI has five objectives:

1. Classify natural-language requests into actionable intents.
2. Route each intent to one or more specialist agents.
3. Extract priorities, deadlines, conflicts, and routine preferences from authorized data.
4. Present a consolidated plan with traceable agent outputs.
5. Preserve user control through explicit approval before external side effects.

## 2. User-facing system

The website opens in a clean first-run state. It addresses Rafay with a time-sensitive greeting and shows zero personal meetings, tasks, and inbox items until the user adds them. Synthetic examples are marked separately from the live browser workspace.

The horizontal navigation contains Home, Inbox, Planner, Memory, and Evidence. The Home view accepts tasks and provides scenario controls. Inbox shows message classification and draft replies. Planner combines schedule entries, tasks, conflicts, and student progress. Memory presents routine patterns and recommendations. Evidence documents the model pipeline, evaluation, limitations, and approval policy.

The live workspace supports user-created meetings and inbox records. A new meeting changes the meeting counter and appears in Planner. A new inbox record changes the inbox counter and appears in Inbox. Both types of records can be removed by the user.

## 3. System architecture

The user interacts with the React interface. The orchestration layer classifies the request and invokes specialist agents. Agents read synthetic sample records or browser-local live records and return structured evidence. The response layer presents the result and marks actions that require approval.

![System architecture diagram](rendered/architecture.png)

*Figure 1. Rafay AI system architecture.*

The Python reference implementation mirrors the same contract. Each agent returns a named result, status, summary, and evidence payload. This makes the multi-agent behavior easy to inspect and test without connecting to private services.

## 4. Multi-agent workflow

The workflow begins with a natural-language request. The classifier selects an intent and identifies the agents required to answer it. The selected agents work in parallel at the application level, and the planner combines their results. Any proposed reply, calendar change, or other external side effect is held behind an approval gate.

![Multi-agent workflow diagram](rendered/workflow.png)

*Figure 2. Multi-agent routing and approval workflow.*

### Agent responsibilities

| Agent | Responsibility | Example output |
|---|---|---|
| Planning Agent | Coordinates the final answer | Consolidated next-day plan |
| Email Agent | Finds urgency, deadlines, and replies | High-priority message and draft reply |
| Academic Agent | Organizes teaching, assessment, and research | Pending academic responsibilities |
| Scheduling Agent | Reviews meetings and detects conflicts | Conflict and suggested time slots |
| Memory Agent | Retrieves recurring routines and preferences | Routine-aware planning recommendation |

## 5. Deep-learning and model component

The notebook provides an educational machine-learning baseline for intent classification and routine retrieval. Short user instructions are converted into TF-IDF vectors. A multinomial logistic-regression classifier learns intent labels such as email triage, daily planning, academic planning, and routine analysis. This provides a transparent supervised baseline with inspectable features and predictions.

The routine-memory experiment uses cosine similarity between TF-IDF vectors. A new request is compared with stored routine descriptions, and the closest records are returned as supporting context.

The current model is intentionally lightweight. A production version could replace the classifier with a fine-tuned Transformer and replace TF-IDF retrieval with sentence embeddings. The agent interfaces would remain unchanged because the orchestrator consumes intent labels, confidence, and evidence rather than a specific model implementation.

## 6. Data and privacy

The repository contains synthetic emails, meetings, academic tasks, routine records, and student progress data. The dataset is stored in `data/sample_data.json`. The browser workspace stores only the user-created entries in local storage for the prototype.

The system follows these rules:

- No private credentials are included.
- Synthetic and live data are visibly separated.
- Email sending requires approval.
- Calendar modifications require approval.
- The assistant does not report an external action as completed without provider confirmation.
- Low-confidence or ambiguous requests should be clarified before action.

## 7. Evaluation

The educational evaluation records the following illustrative results from the included experiment and scenario checks:

| Measure | Result | Interpretation |
|---|---:|---|
| Intent classification accuracy | 91.7% | Correct routing on the illustrative labeled split |
| Urgency F1 | 0.88 | Balance between urgent-message precision and recall |
| Routine precision@3 | 0.83 | Relevant routine records in the top three results |
| Assignment scenario pass rate | 4/4 | Email, daily planning, routine, and collaboration flows pass |
| Automated frontend tests | 3/3 | Routing and multi-agent behavior pass |

The metrics are suitable for demonstrating the prototype. They should be recomputed on a larger held-out dataset before production use. The automated JavaScript tests verify email classification, cross-domain routing, and routine recognition. The Python CLI provides a repeatable request-level demonstration.

## 8. Demonstration evidence

The following screenshots show the working interface and its major views.

![System screenshot](system-screenshot.png)

*Figure 3. Rafay AI system homepage in the desktop layout.*

![Mobile homepage](screenshots/home-mobile.png)

*Figure 4. Responsive mobile layout with the same first-run experience.*

![Inbox workspace](screenshots/inbox.png)

*Figure 5. Inbox workspace with urgency, categories, deadline evidence, and an approval gate.*

![Planner workspace](screenshots/planner.png)

*Figure 6. Planner workspace with schedule entries, a detected conflict, tasks, and student progress.*

The recommended demonstration sequence is documented in `docs/demo-script.md`. It covers the four assignment scenarios and shows how adding a meeting or inbox item changes the live workspace.

## 9. Limitations and failure cases

The current prototype uses synthetic data and browser storage. It does not connect to Gmail, Google Calendar, or a persistent user database. Its baseline classifier can make mistakes when a request is ambiguous or uses vocabulary that is absent from the small training set. Routine retrieval can return a weak match when historical examples are sparse. Scheduling suggestions depend on the supplied calendar records and do not include provider availability.

A production implementation should add OAuth-scoped provider connectors, persistent audit logs, user accounts, encrypted storage, a larger held-out dataset, confidence calibration, and human approval metrics. It should also abstain or ask a clarifying question when the model confidence is low.

## 10. Reproduction instructions

Install the frontend dependencies and run the website:

```bash
npm install
npm run dev
```

Run the Python reference implementation in one-shot mode:

```bash
python3 python/rafay_ai_agents.py \
  --request "Plan my next working day and summarize urgent email" \
  --data data/sample_data.json
```

Run the interactive Python mode:

```bash
python3 python/rafay_ai_agents.py
```

The notebook uses the packages listed in `python/requirements.txt`:

```bash
pip install -r python/requirements.txt
jupyter notebook notebooks/deep_learning_experiment.ipynb
```

Run the frontend tests and production build:

```bash
npm test
npm run build
```

## 11. Repository contents

- `src/` — React interface, agent orchestration, styles, and synthetic frontend data.
- `python/rafay_ai_agents.py` — inspectable Python multi-agent reference implementation.
- `notebooks/deep_learning_experiment.ipynb` — TF-IDF classification and routine retrieval experiment.
- `data/sample_data.json` — standalone synthetic dataset.
- `docs/rendered/` — architecture and workflow images.
- `docs/screenshots/` — desktop, mobile, Inbox, and Planner evidence.
- `docs/demo-script.md` — step-by-step demonstration procedure.
- `docs/submission-checklist.md` — assignment requirement mapping.
- `docs/technical-report.pdf` — PDF version of this report.

## Conclusion

Rafay AI demonstrates an intelligent multi-agent personal assistant with a working web interface, an inspectable Python implementation, a reproducible model experiment, live user-added workspace data, explainable agent results, and approval-gated actions. The architecture separates interface, orchestration, specialist agents, model work, evidence, and side-effect control so the prototype can be extended without changing the user-facing workflow.
