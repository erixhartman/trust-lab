"""Offline review simulation. Amounts use integer Canadian cents."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Event:
    event_id: str
    amount_cents: int
    score: int

    def __post_init__(self):
        if not isinstance(self.event_id, str) or not self.event_id.strip():
            raise ValueError("Expected a non-empty event ID")
        if type(self.amount_cents) is not int or self.amount_cents < 0:
            raise ValueError("Expected non-negative integer cents")
        validate_score(self.score)


def validate_score(value):
    if type(value) is not int or not 0 <= value <= 100:
        raise ValueError("Expected integer score from 0 to 100")


def reviewed_ids(events, threshold):
    validate_score(threshold)
    return {event.event_id for event in events if event.score >= threshold}


def ratio(numerator, denominator):
    return numerator / denominator if denominator else None


def evaluate(events, labels, threshold, review_cents, delay_minutes):
    """Join evaluator-only labels after policy decisions have been made."""
    events = tuple(events)
    reviewed = reviewed_ids(events, threshold)
    ids = {event.event_id for event in events}
    if len(ids) != len(events) or ids != labels.keys():
        raise ValueError("Expected one unique event per label and matching IDs")
    if any(type(label) is not bool for label in labels.values()):
        raise ValueError("Expected boolean synthetic labels")
    if any(type(x) is not int or x < 0 for x in (review_cents, delay_minutes)):
        raise ValueError("Expected non-negative integer cost and delay")
    positives = {key for key, value in labels.items() if value}
    tp = len(reviewed & positives)
    fp = len(reviewed - positives)
    fn = len(positives - reviewed)
    tn = len(ids - reviewed - positives)
    return dict(tp=tp, fp=fp, fn=fn, tn=tn, precision=ratio(tp, tp+fp),
                recall=ratio(tp, tp+fn), fpr=ratio(fp, fp+tn),
                reviews=len(reviewed), review_rate=ratio(len(reviewed), len(ids)),
                review_cost_cents=len(reviewed)*review_cents,
                legitimate_delay_minutes=fp*delay_minutes,
                flagged_cents=sum(e.amount_cents for e in events if e.event_id in reviewed),
                flagged_positive_cents=sum(e.amount_cents for e in events
                                          if e.event_id in reviewed and e.event_id in positives))
