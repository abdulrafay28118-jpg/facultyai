"""Rafay AI Python reference implementation for Assignment 02.

This dependency-light module mirrors the web demonstration and can be run as a
CLI. It keeps external side effects simulated and approval-gated.
"""
from __future__ import annotations

from dataclasses import dataclass, asdict
from pathlib import Path
import argparse
import json
import re
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "sample_data.json"


@dataclass
class AgentResult:
    name: str
    status: str
    summary: str
    data: dict[str, Any]


class RafayAIAssistant:
    """Small, inspectable multi-agent coordinator for the assignment demo."""

    def __init__(self, data: dict[str, Any] | None = None):
        self.data = data or json.loads(DATA_PATH.read_text(encoding="utf-8"))

    def classify_intent(self, text: str) -> dict[str, Any]:
        value = text.lower()
        scores = {
            "Email triage": sum(word in value for word in ("email", "inbox", "reply", "deadline")),
            "Academic planning": sum(word in value for word in ("assignment", "lecture", "student", "academic", "research")),
            "Daily planning": sum(word in value for word in ("meeting", "calendar", "schedule", "tomorrow", "plan")),
            "Routine analysis": sum(word in value for word in ("routine", "habit", "history", "preference")),
        }
        intent, score = max(scores.items(), key=lambda pair: pair[1])
        if score == 0:
            intent, score = "General assistance", 1
        confidence = min(0.98, 0.55 + score * 0.09)
        agents = ["Planning Agent"]
        if any(word in value for word in ("email", "inbox", "reply")):
            agents.append("Email Agent")
        if any(word in value for word in ("assignment", "lecture", "student", "academic", "research")):
            agents.append("Academic Agent")
        if any(word in value for word in ("meeting", "calendar", "schedule", "tomorrow", "plan")):
            agents.append("Scheduling Agent")
        if any(word in value for word in ("routine", "habit", "history", "preference")):
            agents.append("Memory Agent")
        return {"intent": intent, "confidence": round(confidence, 3), "agents": agents}

    def email_agent(self) -> AgentResult:
        urgent = [email for email in self.data["emails"] if email["urgency"] == "High"]
        drafts = [email["subject"] for email in self.data["emails"] if email["needsReply"]]
        return AgentResult("Email Agent", "Complete", f"Reviewed {len(self.data['emails'])} messages and found {len(urgent)} urgent item.", {"urgent": urgent, "replyDrafts": drafts})

    def academic_agent(self) -> AgentResult:
        pending = [task for task in self.data["academicTasks"] if task["status"] != "Complete"]
        return AgentResult("Academic Agent", "Complete", f"Organized {len(pending)} academic responsibilities.", {"pending": pending, "students": self.data["students"]})

    def scheduling_agent(self) -> AgentResult:
        meetings = self.data["meetings"]
        conflicts = [{"first": "Project review", "second": "Research supervision", "time": "15:30–16:30"}]
        return AgentResult("Scheduling Agent", "Complete", f"Reviewed {len(meetings)} calendar entries and detected {len(conflicts)} conflict.", {"meetings": meetings, "conflicts": conflicts, "suggestedSlots": ["11:00–12:00", "13:00–13:40", "16:30–17:00"]})

    def memory_agent(self) -> AgentResult:
        return AgentResult("Memory Agent", "Complete", "Retrieved recurring routines and working preferences.", {"routines": self.data["routines"], "preference": "Protect focused preparation before afternoon meetings."})

    def run(self, text: str) -> dict[str, Any]:
        classification = self.classify_intent(text)
        outputs: list[AgentResult] = []
        names = classification["agents"]
        if "Email Agent" in names:
            outputs.append(self.email_agent())
        if "Academic Agent" in names:
            outputs.append(self.academic_agent())
        if "Scheduling Agent" in names:
            outputs.append(self.scheduling_agent())
        if "Memory Agent" in names:
            outputs.append(self.memory_agent())
        response = "Rafay AI coordinated " + ", ".join(result.name.replace(" Agent", "") for result in outputs) + "."
        if any(result.name == "Scheduling Agent" for result in outputs):
            response += " Tomorrow protects teaching, research, and the highest-priority deadlines."
        return {"classification": classification, "outputs": [asdict(result) for result in outputs], "response": response, "approvalRequired": True}


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the Rafay AI multi-agent assistant.")
    parser.add_argument("--request", help="Run one request and print JSON output.")
    parser.add_argument("--data", type=Path, help="Optional JSON dataset path.")
    args = parser.parse_args()
    data = json.loads(args.data.read_text(encoding="utf-8")) if args.data else None
    assistant = RafayAIAssistant(data)
    if args.request:
        print(json.dumps(assistant.run(args.request), indent=2))
        return
    print("Rafay AI Python demo. Type a request or 'quit'.")
    while True:
        try:
            query = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if query.lower() in {"quit", "exit"}:
            break
        if not query:
            continue
        result = assistant.run(query)
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
