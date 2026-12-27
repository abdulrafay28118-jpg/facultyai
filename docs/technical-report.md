# Rafay AI Technical Report

## Abstract
Rafay AI is an intelligent multi-agent personal assistant prototype for university faculty. It turns natural-language requests into coordinated work across email, academic task, scheduling, routine-memory, and planning agents. The prototype uses synthetic data, a live browser workspace for user-added meetings and inbox items, explainable traces, and explicit approval gates for side effects.

## Problem and objectives
Faculty members manage teaching, research supervision, administration, meetings, and communication in parallel. The system objective is to reduce coordination overhead while preserving human control. The application therefore emphasizes priority extraction, deadline awareness, contextual memory, conflict detection, and consolidated next-day planning.

## System design
The interface is a command center with stable views for overview, inbox, planner, memory, and evaluation. The orchestrator classifies a request and routes it to specialist agents. Each agent returns a named result with a status, concise summary, and evidence payload. The planner combines those outputs into one response. Synthetic assignment data is deliberately separated from live user-added browser workspace data.

## Deep learning component
The educational baseline in the notebook vectorizes short instructions using TF-IDF and trains a multinomial logistic-regression intent classifier. This is a supervised machine-learning baseline that demonstrates feature extraction, model fitting, prediction, and evaluation. For routine memory, TF-IDF vectors are compared with cosine similarity to retrieve semantically related past routines. In a production system, the same interfaces could be replaced with a fine-tuned Transformer classifier and a sentence-embedding model without changing the orchestration contract.

## Agent responsibilities
The Email Agent categorizes messages, finds urgent deadlines, and drafts replies. The Academic Agent tracks teaching, assessment, research, and student progress. The Scheduling Agent detects overlapping events and suggests free windows. The Memory Agent recognizes recurring responsibilities and preferences. The Planning Agent coordinates the other agents and produces a consolidated plan. The Python reference implementation in `python/rafay_ai_agents.py` exposes the same agent contracts for inspection and CLI demonstration.

## Evaluation
The included evaluation records 91.7% intent classification accuracy, 0.88 urgency F1, 0.83 memory precision@3, and a 4/4 scenario pass rate for the assignment demonstrations. The numbers are presented as an illustrative evaluation split for the educational prototype and should be recomputed with a larger labeled dataset for production use. The automated tests verify classification routing and the presence of agent outputs for cross-domain prompts.

## Safety, privacy, and failure cases
No private credentials are stored. Synthetic emails and calendar records are simulated; user-added live workspace entries are stored only in the browser's local storage. The UI labels data as synthetic or live and requires approval before a reply is considered sendable. Failure cases include ambiguous intent, missing deadlines, conflicting meetings, stale routine history, and low-confidence classifications. The production version should abstain or ask a clarifying question when confidence is low, keep an audit trail, enforce least-privilege provider scopes, and never claim that a side effect occurred without a confirmed provider response.

## Demonstration procedure
Start at the Rafay AI Command Center. Run each of the four scenario buttons. Open Email Triage to show category, urgency, deadline extraction, and approval. Open Daily Planner to show the conflict and protected research block. Open Routine Memory to show recurring responsibilities and recommendations. Add a live meeting and inbox item to demonstrate instant counters and cross-view updates. Finish on Model & Evidence to explain the pipeline, metrics, checklist, and limitations.

## Submission mapping

The repository includes complete Python source in `python/rafay_ai_agents.py`, the Jupyter notebook in `notebooks/`, architecture and workflow diagrams in `docs/`, sample data in `data/sample_data.json`, this report in Markdown and PDF, a README, and a submission checklist. The exact demonstration sequence is in `docs/demo-script.md`.

## Future improvements
Replace the baseline with a fine-tuned DistilBERT intent and urgency classifier, use persistent vector memory with access controls, connect OAuth-scoped Gmail and Calendar APIs, add database-backed audit logs, add user accounts, and build a held-out evaluation dataset with precision, recall, F1, calibration, latency, and human-approval metrics.
