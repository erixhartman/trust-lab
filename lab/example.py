"""Hand-check fixture only. Run with python3 -m lab.example."""
from .policy import Event, evaluate

EVENTS = tuple(Event(key, amount, score) for key, amount, score in
               [('a', 5000, 90), ('b', 3000, 80), ('c', 2000, 60), ('d', 1000, 20)])
LABELS = {'a': True, 'b': False, 'c': True, 'd': False}

if __name__ == '__main__':
    import json
    for name, cutoff in [('broad', 60), ('balanced', 80), ('narrow', 90)]:
        print(name, json.dumps(evaluate(EVENTS, LABELS, cutoff, 500, 30), indent=2))
