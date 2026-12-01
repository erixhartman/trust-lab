"""Regenerate the frozen fictional benchmark from its seed."""
import hashlib
import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
SEED = 20261201
SPLITS = ("development", "holdout")


def encoded(value):
    return (json.dumps(value, sort_keys=True, separators=(",", ":")) + "\n").encode()


def digest(value):
    return hashlib.sha256(encoded(value)).hexdigest()


def generate():
    rng = random.Random(SEED)
    ids = list(range(10000))
    rng.shuffle(ids)
    records = {}
    for index, split in enumerate(SPLITS):
        members = ids[index * 5000:(index + 1) * 5000]
        positives = set(rng.sample(members, 50))
        events, labels = [], {}
        for number in sorted(members):
            key = f"event-{number:05d}"
            positive = number in positives
            # Overlap is intentional. Parameters have no operational meaning.
            score = round(100 * rng.betavariate(*( (4, 2) if positive else (2, 5) )))
            stamp = datetime(2025, 1, 1, tzinfo=timezone.utc) + timedelta(minutes=number)
            events.append(dict(event_id=key, timestamp=stamp.isoformat(),
                               score=score, amount_cents=rng.randint(100, 100000),
                               evidence_ids=[f"obs-{number:05d}"]))
            labels[key] = positive
        records[f"{split}/events.json"] = events
        records[f"{split}/labels.json"] = labels
    return records


def manifest(records):
    return dict(version="synthetic-v1", seed=SEED,
                sha256={path: digest(value) for path, value in records.items()})


def verify(records, frozen):
    if manifest(records) != frozen:
        raise ValueError("Regenerated data differs from frozen manifest")


if __name__ == "__main__":
    records = generate()
    frozen_path = DATA / "manifest.json"
    if frozen_path.exists():
        verify(records, json.loads(frozen_path.read_bytes()))
    for name, value in records.items():
        path = DATA / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(encoded(value))
    frozen_path.write_bytes(encoded(manifest(records)))
