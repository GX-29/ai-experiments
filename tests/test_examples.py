"""Offline checks for the calculations and the synthetic ledger example."""

import copy
import json
import unittest

from tools.report import DATA, OUTPUT, change, ratio, render
from tools.reservation_demo import Reservation, capture, example


class Metrics(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(DATA.read_text(encoding="utf-8"))

    def test_saved_report(self):
        self.assertEqual(render(self.data), OUTPUT.read_text(encoding="utf-8"))

    def test_retrieval_savings(self):
        self.assertEqual(change(130487, 51068), "-60.9%")

    def test_generation_direction_reverses(self):
        builds = self.data["builds"]["tokens_per_second"]
        self.assertGreater(builds["13.5"]["TG128"], builds["13.0"]["TG128"])
        self.assertLess(builds["13.5"]["TG512"], builds["13.0"]["TG512"])

    def test_counts(self):
        self.assertEqual(ratio(23, 25), "92.0%")
        self.assertEqual(ratio(6, 25), "24.0%")
        for pair in [(26, 25), (1, 0), (-1, 5)]:
            with self.assertRaises(ValueError):
                ratio(*pair)

    def test_invalid_denominator(self):
        with self.assertRaises(ValueError):
            change(0, 1)

    def test_incomplete_timing_data(self):
        self.data["summary"]["facts_retained"].pop()
        with self.assertRaises(ValueError):
            render(self.data)

    def test_summary_uses_median(self):
        sample = copy.deepcopy(self.data)
        sample["summary"]["wall_seconds_sorted"][-1] = 999
        self.assertIn("3.44 s", render(sample))


class Ledger(unittest.TestCase):
    def test_return_value_alone_misses_the_defect(self):
        self.assertEqual(example(True)[:2], (True, False))
        self.assertEqual(example(False)[:2], (True, False))

    def test_other_reservation(self):
        self.assertEqual(example(True)[2:], ("paid", "held"))
        self.assertEqual(example(False)[2:], ("paid", "expired"))

    def test_expiry_boundary(self):
        ledger = {"B": Reservation("held", 5)}
        self.assertFalse(capture(ledger, "B", 5, early_return=False))
        self.assertEqual(ledger["B"].state, "expired")
