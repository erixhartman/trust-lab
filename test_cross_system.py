import hashlib
import json
import unittest
from cross_system.evaluate import ROOT, export, read, score

class InvestigationTests(unittest.TestCase):
    def test_frozen_casebook(self):
        for p,expected in read(ROOT/'manifest.json').items():
            self.assertEqual(hashlib.sha256((ROOT/p).read_bytes()).hexdigest(),expected)
        seen=set()
        for split,n in [('dev',6),('diagnostic',15),('final',15)]:
            inputs=read(ROOT/'inputs'/(split+'.json'))
            keys=read(ROOT/'keys'/(split+'.json'))
            self.assertEqual(len(inputs),n)
            self.assertEqual([r['id'] for r in inputs],[r['id'] for r in keys])
            for c in inputs:
                self.assertNotIn(c['id'],seen)
                seen.add(c['id'])
                self.assertEqual(set(c),{'id','question','evidence'})
                self.assertEqual({e['source'] for e in c['evidence']},
                    {'registry','history','identity','support','payment','policy'})
    def test_display_reproduces_recorded_results(self):
        self.assertEqual(export(),read(ROOT.parent/'web/experiment.json'))
    def test_incomplete_run_rejected(self):
        with self.assertRaises(ValueError):
            score({'records':[]},[{'id':'F-test'}])
