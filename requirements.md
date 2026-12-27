# Rafay AI Product Requirements

## Purpose
Rafay AI is a working web prototype of an intelligent multi-agent personal assistant for Rafay. It must go beyond a chatbot by showing specialized agents, memory, planning, tool-style integrations, and approval-gated actions.

## Product experience
- The product is branded Rafay AI throughout the interface.
- The homepage uses Rafay's real local time and chooses Good morning, Good afternoon, or Good evening automatically.
- The first run is intentionally empty: no seeded tasks, live meetings, live inbox counts, or schedule appear on the homepage.
- Rafay can add a task and due time directly from the homepage before any schedule exists.
- Rafay can add meetings in real time with a title, date, time, and location; the meeting counter and Planner update immediately and entries persist in browser storage.
- Rafay can add inbox items in real time with a sender, subject, and message preview; the inbox counter and Inbox view update immediately and entries persist in browser storage.
- Homepage copy stays minimal; controls and button labels carry the interaction instead of explanatory paragraphs.
- Navigation is horizontal at the top with a light, solid, minimal visual system and clear typography.

## Required capabilities
- Natural-language request understanding with intent, entities, deadlines, and priorities.
- Email Agent: summarize, categorize, detect urgency/deadlines, draft replies, and require approval before sending.
- Academic Agent: manage teaching, assignments, examinations, research supervision, deadlines, reminders, and student progress.
- Scheduling Agent: review calendar data, detect conflicts, suggest slots, and generate priority-based schedules.
- Memory Agent: identify recurring routines, remember preferences, retrieve relevant prior context, and suggest productivity improvements.
- Planning Agent: decompose complex instructions, coordinate agents, combine outputs, and create a daily plan.
- Deep-learning evidence: intent/priority classification and semantic memory retrieval demonstrated in a notebook with evaluation metrics.
- Four assignment scenarios must be demonstrable from the UI.

## Safety and data
- Use synthetic sample emails, calendar entries, academic tasks, student progress, and routine history as clearly labeled demo data; keep user-added meetings and inbox items separate as live workspace data.
- Never send email or modify calendars without explicit approval.
- Clearly identify simulated actions, limitations, privacy considerations, and failure cases. Do not claim Gmail or Google Calendar synchronization until an account connector is explicitly authorized.

## Submission artifacts
Source code, notebook, architecture diagram, workflow diagram, sample datasets, model documentation, evaluation results, screenshots/demo-ready UI, technical report PDF source/content, and README with setup/run instructions.
