import hashlib
import json
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).parent / "investigation"


class CasebookTests(unittest.TestCase):
    def test_frozen_inputs_keys_and_rubric(self):
        manifest = json.loads((ROOT / "manifest.json").read_text())
        paths = {str(p.relative_to(ROOT)) for folder in ("cases", "keys") for p in (ROOT / folder).glob("*.json")}
        self.assertEqual(set(manifest), paths | {"RUBRIC.md"})
        for path, digest in manifest.items():
            self.assertEqual(hashlib.sha256((ROOT / path).read_bytes()).hexdigest(), digest)

    def test_split_integrity(self):
        seen_ids = set()
        seen_questions = set()
        for split, count in [('development', 6), ('diagnostic', 15), ('final', 15)]:
            cases, keys = [json.loads((ROOT / folder / f"{split}.json").read_text())
                           for folder in ('cases', 'keys')]
            self.assertEqual(len(cases), count)
            self.assertEqual(len(keys), count)
            for case, key in zip(cases, keys):
                self.assertEqual(set(case), {'id', 'question', 'evidence'})
                self.assertEqual(case['id'], key['id'])
                self.assertNotIn(case['id'], seen_ids)
                self.assertNotIn(case['question'], seen_questions)
                seen_ids.add(case['id'])
                seen_questions.add(case['question'])
                for record in case['evidence']:
                    self.assertEqual(set(record), {'id','text'})
                    self.assertNotIn(record['id'], seen_ids)
                    seen_ids.add(record['id'])
                refs = {r['id'] for r in case['evidence']}
                self.assertTrue(key['required_evidence'])
                self.assertTrue(refs.issuperset(key['required_evidence']))
            if split != 'development':
                self.assertEqual(sorted(Counter(k['category'] for k in keys).values()), [3]*5)
