import unittest
from lab.example import EVENTS, LABELS
from lab.policy import Event, evaluate, reviewed_ids


class PolicyTests(unittest.TestCase):
    def test_hand_calculated(self):
        self.assertEqual(evaluate(EVENTS, LABELS, 80, 500, 30), dict(
            tp=1, fp=1, fn=1, tn=1, precision=.5, recall=.5, fpr=.5,
            reviews=2, review_rate=.5, review_cost_cents=1000,
            legitimate_delay_minutes=30, flagged_cents=8000, flagged_positive_cents=5000))

    def test_boundary_and_policy_input(self):
        self.assertEqual(reviewed_ids(EVENTS, 80), {'a', 'b'})
        inverted = {k: not v for k, v in LABELS.items()}
        self.assertEqual(evaluate(EVENTS, inverted, 80, 500, 30)['flagged_cents'], 8000)

    def test_undefined_rates(self):
        result = evaluate(EVENTS, dict.fromkeys(LABELS, False), 100, 0, 0)
        self.assertIsNone(result['precision'])
        self.assertIsNone(result['recall'])
        self.assertEqual(result['fpr'], 0)

    def test_invalid_join(self):
        for events, labels in [(EVENTS, {}), (EVENTS + EVENTS, LABELS),
                               (EVENTS, dict(LABELS, a=1))]:
            with self.subTest(labels=labels), self.assertRaises(ValueError):
                evaluate(events, labels, 80, 0, 0)

    def test_invalid_input(self):
        for operation in [lambda: Event('a', -1, 1), lambda: reviewed_ids(EVENTS, 101),
                          lambda: evaluate(EVENTS, LABELS, 80, -1, 0)]:
            with self.assertRaises(ValueError):
                operation()
