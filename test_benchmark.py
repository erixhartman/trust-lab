import json
import unittest

from lab.benchmark import LOCK, OUT, load_split, report, select
from lab.generate import DATA, generate, verify


class BenchmarkTests(unittest.TestCase):
    def test_reproduction_and_isolation(self):
        records = generate()
        verify(records, json.loads((DATA / "manifest.json").read_bytes()))
        seen = set()
        for split in ["development", "holdout"]:
            events, labels = load_split(split)
            ids = {event.event_id for event in events}
            self.assertEqual((len(events), len(ids), sum(labels.values())), (5000, 5000, 50))
            self.assertEqual(ids, labels.keys())
            self.assertTrue(ids.isdisjoint(seen))
            seen.update(ids)
            for row in records[f"{split}/events.json"]:
                self.assertEqual(set(row), {"event_id", "score", "timestamp",
                                            "amount_cents", "evidence_ids"})

    def test_locked_selection_and_report(self):
        lock = json.loads(LOCK.read_bytes())
        self.assertEqual(select(*load_split("development")), lock["cutoffs"])
        actual = report(*load_split("holdout"), lock)
        self.assertEqual(json.loads(json.dumps(actual)),
                         json.loads((OUT / "holdout-v1.json").read_bytes()))
        for row in actual["results"].values():
            self.assertEqual(sum(row[k] for k in ("tp", "tn", "fp", "fn")), 5000)
