"""Runnable example: a server labels results; a client tracks session sensitivity."""

import json

from data_class import DataClass, Session, attach

server_caps = {"extensions": {"io.modelcontextprotocol/data-labels": {"schemes": ["data-class.v1", "basic.v1"]}}}
client_caps = {"extensions": {"io.modelcontextprotocol/data-labels": {"schemes": ["data-class.v1"]}}}


def tool_result(text: str, label: DataClass) -> dict:
    return {"content": [{"type": "text", "text": text}], "_meta": attach({}, label, client_caps)}


results = [
    tool_result("Clinic opening hours: 9-5.", DataClass.from_category("none")),
    tool_result("Patient 4411: follow-up on 2026-12-20.", DataClass.regulated("hipaa")),
    tool_result("Card ending 4242 charged.", DataClass.regulated("pci-dss")),
]

session = Session()
for result in results:
    print(json.dumps(result["_meta"]))
    session.observe(result)

print("session:", json.dumps(session.current.to_wire()))
