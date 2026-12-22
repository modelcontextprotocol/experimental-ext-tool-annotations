"""Minimal reference helpers for the data-class.v1 data-labels scheme.

Ported from the SEP-1913 Python SDK by @kapil8811 (PR #1): the data-class
categories, regulatory scopes and sensitivity escalation are kept, and now
read and write ``_meta["io.modelcontextprotocol/data-labels"]``.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any
from unittest import result

EXTENSION_ID = "io.modelcontextprotocol/data-labels"
SCHEME_ID = "data-class.v1"
BASIC_ID = "basic.v1"

CLASS_ORDER = ("public", "internal", "confidential", "restricted")

# SEP-1913 SimpleDataClass categories -> (data-class.v1 class, label).
CATEGORY_CLASS = {
    "none": ("public", None),
    "user": ("internal", "io.modelcontextprotocol.sep1913.user"),
    "pii": ("confidential", "io.modelcontextprotocol.sep1913.pii"),
    "financial": ("confidential", "io.modelcontextprotocol.sep1913.financial"),
    "credentials": ("restricted", "io.modelcontextprotocol.sep1913.credentials"),
}


@dataclass(frozen=True)
class DataClass:
    """A data-class.v1 label: a class plus optional regulatory scopes and labels."""

    cls: str = "public"
    regulatory: frozenset[str] = field(default_factory=frozenset)
    labels: frozenset[str] = field(default_factory=frozenset)

    def __post_init__(self) -> None:
        if self.cls not in CLASS_ORDER:
            raise ValueError(f"unknown class {self.cls!r}")

    @classmethod
    def from_category(cls, category: str) -> DataClass:
        """Map a SEP-1913 category (none/user/pii/financial/credentials)."""
        klass, label = CATEGORY_CLASS[category]
        return cls(klass, labels=frozenset({label} if label else ()))

    @classmethod
    def regulated(cls, *scopes: str, base: str = "confidential") -> DataClass:
        """Regulated data, e.g. DataClass.regulated("hipaa")."""
        if not scopes:
            raise ValueError("regulated data needs at least one scope")
        return cls(base, regulatory=frozenset(s.lower() for s in scopes))

    @property
    def sensitive(self) -> bool:
        return self.cls != "public" or bool(self.regulatory)

    def to_wire(self) -> dict[str, Any]:
        out: dict[str, Any] = {"class": self.cls}
        if self.regulatory:
            out["regulatory"] = sorted(self.regulatory)
        if self.labels:
            out["labels"] = sorted(self.labels)
        return out

    @classmethod
    def from_wire(cls, value: Any) -> DataClass | None:
        """Parse a scheme value. Returns None for values this helper can't read."""
        if not isinstance(value, dict) or value.get("class") not in CLASS_ORDER:
            return None
        return cls(
            value["class"],
            frozenset(str(s) for s in value.get("regulatory", ())),
            frozenset(str(s) for s in value.get("labels", ())),
        )


def escalate(a: DataClass, b: DataClass) -> DataClass:
    """Combine two labels: the stricter class, and the union of scopes and labels."""
    cls = max(a.cls, b.cls, key=CLASS_ORDER.index)
    return DataClass(cls, a.regulatory | b.regulatory, a.labels | b.labels)


def client_reads(capabilities: dict[str, Any] | None, scheme: str = SCHEME_ID) -> bool:
    ext = ((capabilities or {}).get("extensions") or {}).get(EXTENSION_ID) or {}
    return scheme in ext.get("schemes", [])


def attach(
    meta: dict[str, Any] | None,
    label: DataClass,
    client_capabilities: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Return a copy of ``meta`` with data-class.v1 (and basic.v1) attached.

    With ``client_capabilities`` given, only schemes the client reads are added.
    """
    meta = dict(meta or {})
    wanted = {
        SCHEME_ID: label.to_wire(),
        BASIC_ID: {"sensitive": label.sensitive},
    }
    if client_capabilities is not None:
        wanted = {k: v for k, v in wanted.items() if client_reads(client_capabilities, k)}
    if not wanted:
        return meta
    labels = dict(meta.get(EXTENSION_ID) or {})
    schemes = dict(labels.get("schemes") or {})
    schemes.update(wanted)
    meta[EXTENSION_ID] = {**labels, "schemes": schemes}
    return meta


def read(meta: dict[str, Any] | None) -> DataClass | None:
    """Read data-class.v1 from a ``_meta`` object. None means no claim, not public."""
    schemes = ((meta or {}).get(EXTENSION_ID) or {}).get("schemes") or {}
    return DataClass.from_wire(schemes.get(SCHEME_ID))


@dataclass
class Session:
    """Tracks the strictest data class seen in a session (sensitivity escalation)."""

    current: DataClass = field(default_factory=DataClass)
    unlabelled: int = 0

    def observe(self, result: dict[str, Any]) -> None:
        found = [read(result.get("_meta"))]
        items = result.get("content", result.get("contents", []))
        found += [read(item.get("_meta")) for item in items]
        labels = [f for f in found if f is not None]
        if not labels:
            self.unlabelled += 1
        for label in labels:
            self.current = escalate(self.current, label)
