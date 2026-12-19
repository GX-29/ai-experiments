import unittest

from attendance import evaluate


class AttendanceTests(unittest.TestCase):
    def test_equal_rates_different_status(self):
        split = evaluate({"A": "PPPPA", "B": "PPPPA"})
        same = evaluate({"A": "PPPAA", "B": "PPPPP"})
        self.assertEqual((split.attendance, same.attendance), (0.8, 0.8))
        self.assertEqual((split.status, same.status), ("Stable", "Caution"))
        self.assertEqual(same.reasons, ("Course attendance: A (2 missed)",))

    def test_threshold_moves_with_limit(self):
        self.assertEqual(evaluate({"A": "AA"}, absence_limit=4).status, "Stable")
        self.assertEqual(evaluate({"A": "AAA"}, absence_limit=4).status, "Caution")

    def test_many_courses_one_reason(self):
        result = evaluate({"A": "AA", "B": "AAA"})
        self.assertEqual(result.status, "Caution")
        self.assertEqual(len(result.reasons), 1)

    def test_second_rule_changes_classification(self):
        review = evaluate({"A": "AA"}, advisor_note=True)
        self.assertEqual(review.status, "Needs Support")
        self.assertEqual(len(review.reasons), 2)

    def test_no_sessions(self):
        self.assertIsNone(evaluate({"A": ""}).attendance)
        self.assertEqual(evaluate({}).status, "No records")

    def test_overall_percentage_weights_sessions_equally(self):
        self.assertEqual(evaluate({"A": "PPP", "B": "A"}).attendance, 0.75)

    def test_unknown_data_cannot_silently_change_percentage(self):
        with self.assertRaises(ValueError):
            evaluate({"A": "P?A"})
        with self.assertRaises(ValueError):
            evaluate({"A": "PA"}, absence_limit=1)
