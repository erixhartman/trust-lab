"""Export aggregate results and one allowlisted fictional case to the static preview."""
import json
from pathlib import Path
from .benchmark import LOCK, OUT, load_split, report
from .generate import DATA

def export():
    lock = json.loads(LOCK.read_text())
    results = report(*load_split("holdout"), lock)["results"]
    rows = json.loads((DATA / "holdout/events.json").read_text())
    event = next(row for row in rows if row["score"] >= max(lock["cutoffs"].values()))
    case = {key: event[key] for key in ("event_id", "score", "amount_cents", "timestamp", "evidence_ids")}
    return dict(results=results, cutoffs=lock["cutoffs"], case=case, run="holdout-v1")

if __name__ == "__main__":
    (Path(__file__).resolve().parents[1] / "web/data.json").write_text(
        json.dumps(export(), indent=2) + "\n")
