import unittest

from data_class import EXTENSION_ID, DataClass, Session, attach, escalate, read

ALL = {"extensions": {EXTENSION_ID: {"schemes": ["data-class.v1", "basic.v1"]}}}
ONLY_DC = {"extensions": {EXTENSION_ID: {"schemes": ["data-class.v1"]}}}
NONE = {"roots": {}}


class DataClassTest(unittest.TestCase):
    def test_categories_map_to_scheme_vocabulary(self):
        self.assertEqual(DataClass.from_category("none").to_wire(), {"class": "public"})
        self.assertEqual(
            DataClass.from_category("credentials").to_wire(),
            {"class": "restricted", "labels": ["io.modelcontextprotocol.sep1913.credentials"]},
        )

    def test_regulated_needs_scope(self):
        with self.assertRaises(ValueError):
            DataClass.regulated()
        self.assertEqual(
            DataClass.regulated("HIPAA").to_wire(), {"class": "confidential", "regulatory": ["hipaa"]}
        )

    def test_escalation_takes_stricter_class_and_unions_scopes(self):
        a = DataClass.regulated("hipaa")
        b = DataClass("restricted", regulatory=frozenset({"gdpr"}))
        self.assertEqual(
            escalate(a, b).to_wire(), {"class": "restricted", "regulatory": ["gdpr", "hipaa"]}
        )
        self.assertEqual(escalate(DataClass(), DataClass()), DataClass())

    def test_attach_emits_only_schemes_the_client_reads(self):
        label = DataClass.regulated("hipaa")
        meta = attach({"com.example/request-id": "r1"}, label, ALL)
        self.assertEqual(set(meta[EXTENSION_ID]["schemes"]), {"data-class.v1", "basic.v1"})
        self.assertEqual(meta[EXTENSION_ID]["schemes"]["basic.v1"], {"sensitive": True})
        self.assertEqual(meta["com.example/request-id"], "r1")

        self.assertEqual(set(attach({}, label, ONLY_DC)[EXTENSION_ID]["schemes"]), {"data-class.v1"})
        self.assertEqual(attach({"k": 1}, label, NONE), {"k": 1})

    def test_attach_keeps_other_schemes(self):
        meta = {EXTENSION_ID: {"schemes": {"ifc.fides.v1": {"integrity": "trusted"}}}}
        out = attach(meta, DataClass("internal"))
        self.assertIn("ifc.fides.v1", out[EXTENSION_ID]["schemes"])
        self.assertNotIn("data-class.v1", meta[EXTENSION_ID]["schemes"])

    def test_read_ignores_missing_or_unreadable_values(self):
        self.assertIsNone(read(None))
        self.assertIsNone(read({EXTENSION_ID: {"schemes": {"data-class.v1": {"class": "secret"}}}}))
        self.assertEqual(read(attach({}, DataClass("internal"))), DataClass("internal"))

    def test_session_escalates_across_result_and_block_labels(self):
        s = Session()
        s.observe({"content": [], "_meta": attach({}, DataClass.regulated("hipaa"))})
        s.observe({"content": [{"type": "text", "text": "x", "_meta": attach({}, DataClass("restricted"))}]})
        meta = attach({}, DataClass.regulated("gdpr"))
        s.observe({"contents": [{"uri": "file:///report.txt", "text": "x", "_meta": meta}]})
        s.observe({"content": [{"type": "text", "text": "unlabelled"}]})
        self.assertEqual(s.current.to_wire(), {"class": "restricted", "regulatory": ["gdpr", "hipaa"]})
        self.assertEqual(s.unlabelled, 1)


if __name__ == "__main__":
    unittest.main()
