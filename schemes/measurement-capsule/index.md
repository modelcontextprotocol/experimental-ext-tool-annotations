---
title: SCITT measurement capsule (data-labelling scheme)
---

> ⚠️ **Experimental scheme skeleton.** An optional example scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension. Clients and
> servers do not need to support it. Not an MCP extension.

# SCITT / RFC 8785 Measurement Capsule Data-Label Scheme (`measurement-capsule.v1`)

- **Identifier:** `measurement-capsule.v1`
- **Extension:** [`io.modelcontextprotocol/data-labels`](../../specification/draft/data-labels.mdx) (responses and content blocks)
- **Status:** Draft example
- **References:** [`draft-templeman-scitt-measurement-capsule-01`](https://datatracker.ietf.org/doc/draft-templeman-scitt-measurement-capsule/), RFC 8785 (JSON Canonicalization Scheme)

## Purpose

Across multi-server MCP tool pipelines, downstream callers and regulated deployers (for example under EU AI Act Arts. 10, 12, 19, and 26(6) event-logging duties) need tamper-evident provenance references on tool responses without conflating **runtime observations** with **statutory or policy conformity decisions**, and without silently treating missing labels as verified.

`measurement-capsule.v1` binds a compact, content-addressed `sha256:<hex>` observation or policy-evaluation reference to an MCP tool result while enforcing **three-state client verification** (`verified`, `unverified`, `contradicted`).

## Fields

| Field | Type | Required | Meaning |
| :--- | :--- | :---: | :--- |
| `scheme` | `"measurement-capsule.v1"` | Yes | Fixed scheme identifier. |
| `capsuleId` | `string` (`^sha256:[0-9a-f]{64}$`) | Yes | SHA-256 over the RFC 8785 JCS canonicalized envelope body (excluding `id`). |
| `plane` | `"observation" \| "decision"` | Yes | Distinguishes raw runtime observation (`observation`) from downstream policy judgment (`decision`). |
| `subjectRef` | `string` | Yes | Tool, resource, or artifact identifier covered by the capsule. |
| `proposition` | `string` | Yes | Scoped proposition evaluated or recorded by the capsule. |
| `verificationState` | `"verified" \| "unverified" \| "contradicted"` | Yes | Cryptographic and root-pin verification state at the emitting or verifying hop. |
| `epistemicOutcome` | `"satisfied" \| "contradicted" \| "inconclusive" \| "tie_measured" \| "untested_held"` | Yes | Epistemic result within `proposition`; keeps inconclusive/untested distinct from satisfied. |
| `citedObservationIds` | `string[]` | Conditional | Required (`minItems: 1`) when `plane` is `"decision"`. |
| `ceremonyPin` | `string \| null` | No | Optional 64-hex threshold ceremony or root key digest pin. |

## Combination and Multi-Hop Client Rules

1. **Absence is `unverified`, never `verified`:** When an intermediate MCP server omits or strips `measurement-capsule.v1`, a client MUST treat the response provenance as `unverified` (not `verified` and not `contradicted`). High-risk sinks MAY block `unverified` inputs by policy.
2. **Observation-to-decision separation:** A `decision` label MUST cite at least one `observation` (`citedObservationIds`). Metadata alone establishes technical provenance of the recorded check; it does not establish statutory certification.
3. **Most conservative merge across derived blocks:** Combining a `verified` block with an `unverified` block yields `unverified`; combining any block with `contradicted` yields `contradicted`.
