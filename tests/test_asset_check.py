"""Offline checks for the synthetic media inventory example."""

from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from tools.asset_check import compare, load, main, save, scan


class AssetCheck(unittest.TestCase):
    def setUp(self):
        work = TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name) / "assets"
        self.manifest = Path(work.name) / "baseline.json"
        self.root.mkdir()

    def test_demo(self):
        with redirect_stdout(StringIO()) as log:
            self.assertEqual(main(["demo"]), 0)
        self.assertIn("57/57 matched  |  0 missing  |  0 changed  |  0 extra", log.getvalue())
        self.assertIn("55/57 matched  |  1 missing  |  1 changed  |  1 extra", log.getvalue())

    def test_same_name_in_different_scenes(self):
        for name in ("one", "two"):
            (self.root / name).mkdir()
            (self.root / name / "clip").write_bytes(b"same")
        save(self.root, self.manifest)
        (self.root / "two/clip").write_bytes(b"edit")
        (self.root / "one/clip").rename(self.root / "one/take")
        self.assertEqual(compare(load(self.manifest), scan(self.root)), {
            "missing": ["one/clip"], "changed": ["two/clip"], "extra": ["one/take"],
        })

    def test_extra_file_alone_fails_check(self):
        args = [str(self.root), str(self.manifest)]
        (self.root / "a").touch()
        with redirect_stdout(StringIO()):
            self.assertEqual(main(["save", *args]), 0)
            self.assertEqual(main(["check", *args]), 0)
            (self.root / "b").touch()
            self.assertEqual(main(["check", *args]), 1)

    def test_missing_all_files_after_save(self):
        (self.root / "clip").touch()
        save(self.root, self.manifest)
        (self.root / "clip").unlink()
        self.assertEqual(compare(load(self.manifest), scan(self.root))["missing"], ["clip"])

    def test_baseline_protection(self):
        with self.assertRaises(ValueError):
            save(self.root, self.manifest)
        (self.root / "track").touch()
        with self.assertRaises(ValueError):
            save(self.root, self.root / "inventory.json")
        save(self.root, self.manifest)
        with self.assertRaises(FileExistsError):
            save(self.root, self.manifest)

    def test_invalid_inventory(self):
        self.manifest.write_text('{"sha256": {"clip": null}}', encoding="utf-8")
        with redirect_stderr(StringIO()):
            self.assertEqual(main(["check", str(self.root), str(self.manifest)]), 2)
