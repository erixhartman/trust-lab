"""Select on development or evaluate the frozen configuration on holdout."""
import argparse
import hashlib
import json
from pathlib import Path

from .generate import DATA, digest
from .policy import Event, evaluate

OUT = DATA.parent / "experiments"
LOCK = OUT / "policy-v1.json"
CAPS = {"broad": 500, "balanced": 250, "narrow": 100}


def load_split(split):
    manifest = json.loads((DATA / "manifest.json").read_bytes())
    def read(kind):
        name = f"{split}/{kind}.json"
        raw = (DATA / name).read_bytes()
        if hashlib.sha256(raw).hexdigest() != manifest["sha256"][name]:
            raise ValueError(f"Unexpected checksum for {name}")
        return json.loads(raw)
    events = [Event(row["event_id"], row["amount_cents"], row["score"])
              for row in read("events")]
    return events, read("labels")


def select(events, labels):
    candidates = []
    for cutoff in range(101):
        result = evaluate(events, labels, cutoff, 500, 30)
        candidates.append((result["tp"], -result["reviews"], cutoff))
    return {name: max(row for row in candidates if -row[1] <= cap)[2]
            for name, cap in CAPS.items()}


def report(events, labels, lock):
    rows = {name: evaluate(events, labels, cutoff, 500, 30)
            for name, cutoff in lock["cutoffs"].items()}
    return dict(run_id="holdout-v1", config_hash=digest(lock), results=rows,
                feasible={cap: [name for name, row in rows.items() if row["reviews"] <= cap]
                          for cap in CAPS.values()})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("stage", choices=["select", "holdout"])
    stage = parser.parse_args().stage
    fingerprint = digest(json.loads((DATA / "manifest.json").read_bytes()))
    if stage == "select":
        output = dict(manifest_hash=fingerprint, caps=CAPS, primary_capacity=250,
                      cutoffs=select(*load_split("development")))
        path = LOCK
    else:
        lock = json.loads(LOCK.read_bytes())
        if lock["manifest_hash"] != fingerprint:
            raise ValueError("Dataset differs from policy lock")
        output = report(*load_split("holdout"), lock)
        path = OUT / "holdout-v1.json"
    rendered = json.dumps(output, indent=2, sort_keys=True) + "\n"
    if path.exists() and path.read_text() != rendered:
        raise ValueError("Existing experiment differs. Create a new version.")
    path.write_text(rendered)
    print(rendered)
