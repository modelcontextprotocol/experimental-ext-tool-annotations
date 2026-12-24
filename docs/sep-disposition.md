# Earlier SEPs and the path to official extensions

This repository is where the [problem framing](./problem-statement.md) and the
experimental extensions are developed. The earlier trust, privacy and
annotation SEPs are linked here to credit the proposals and discussions that
informed the work.

When an extension is ready to graduate, a new Extensions Track SEP will
propose it as an official extension, citing this repository as prior art and
as the working implementation
[required by SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#creation).
This path does not depend on reviving or repurposing any earlier SEP.

## Why anything changes

When [SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913)
was first framed, the **Extensions Track** ([SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md))
and the `experimental-ext-*` incubation process did not exist in their current
form. Two inputs since then point at a different shape:

1. **Sponsor steer.** [@localden](https://github.com/localden) asked for a
   *narrower first cut* — a single broad taxonomy with array-or-scalar enum
   polymorphism is hard to remove or change once shipped.
2. **IG decision.** The Tool Annotations IG
   [aligned on 2026-05-28](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/2820)
   to pursue this work as an **experimental extension first**, build an
   adoption/evidence base, and only then ask core maintainers to absorb
   anything into the protocol.

The result: split the schema-bearing parts into small, independent extensions,
each able to graduate on its own clock.

## The precedent: SEP-2127 (Server Cards)

[#2893](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2893)
refactored SEP-2127 from **Standards Track** to **Extensions Track**:

- Frontmatter `Type: Standards Track` → `Type: Extensions Track`, plus an
  `Extension Identifier` and "on behalf of the WG" attribution.
- A top-of-file `<Note>` pointing at the experimental repo as the spec home.
- The SEP body **slimmed to a charter** — Abstract, Motivation, Rationale, a
  high-level Specification *pointer*, security posture *summary* — with the
  detailed normative wire format delegated to the extension repo.
- The SEP body kept **non-temporal**: a published SEP is frozen, so in-flight
  "open items" live in the PR description and extension-repo issues, not in the
  SEP text.

That precedent shows how the SEP can point to an extension repository for the
specification. Here, official extensions will be proposed through new SEPs.

## Earlier proposals

### SEP-1913 — Trust and Sensitivity Annotations

[SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913)
is the original umbrella proposal and remains a record of the early design
discussion.

**Moved into extensions:** `data-labels` (which superseded `trust-annotations`
on 2026-12-18), `action-metadata`.
**Moved into `schemes/`:** the IFC/FIDES work (`ifc.fides.v1`), the data
classification taxonomy (`data-class.v1`) and the `sensitive`/`untrusted` flags
(`basic.v1`), as optional data-labelling **schemes** carried by `data-labels` —
not extensions.
**Parked during the original discussion:** `maliciousActivityHint`,
session-level propagation rules. See [open-questions.md](./open-questions.md).

### SEP-2061 — Action Security Metadata

[SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061)
was **closed 2026-06-13** in favour of the
[`action-metadata`](../specification/draft/action-metadata.mdx) extension.
SEP-2061 is by [@rreichel3](https://github.com/rreichel3), who is also an IG
co-facilitator and SEP-1913 co-author, so this was a fold-in, not a collision.
[@localden](https://github.com/localden) closed the PR (no active sponsor) after
agreeing the extension is the right home; the extension now carries the field
semantics forward, with SEP-2061 preserved as the origin and credit.

### SEP-1862 — Tool Resolution (pre-flight checks)

[SEP-1862](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1862)
explored pre-flight checks as a protocol-level change. The 2026-05-28 IG
meeting treated that as separate from the annotation work, and the
`data-labels` and `primitive-annotations` extensions do not depend on it.

The proposed
[`io.modelcontextprotocol/runtime-annotations`](../specification/draft/runtime-annotations.mdx)
extension adapts the pre-flight idea as a negotiated extension method,
`tools/resolve`, with SEP-1862 as its origin. It returns core `ToolAnnotations`
resolved for one call and, only when the client has also negotiated
`primitive-annotations`, MAY return resolved schemes the client reads. It does
not depend on `primitive-annotations`. Static annotations remain the
conservative fallback. See the 2026-12-21 entry in
[decisions.md](./decisions.md).

### Other related SEPs (not owned here)

- **SEP-1984 (Comprehensive Tool Annotations)**, **SEP-2417 (Model Preferences
  for Tools)** — tracked by the IG as discussion items; not part of these
  extensions. Cross-link only.
- **SEP-2787 (Tool Call Attestation)** and the various attestation/evidence
  threads — these are natural `evidenceRef` **scheme** candidates rather than
  competitors. Coordinate so the `evidenceRef.type` registry can list them.

## Mapping table

| SEP | Title | Relationship to this work | Extension home |
| :-- | :-- | :-- | :-- |
| 1913 | Trust & Sensitivity Annotations | Historical umbrella proposal | `data-labels` (+ `schemes/`) |
| 2061 | Action Security Metadata | **Closed 2026-06-13**; lives as extension | `action-metadata` |
| 1862 | Tool Resolution (pre-flight) | Origin of the proposed `runtime-annotations` extension | `runtime-annotations` (proposed) |
| 1984 | Comprehensive Tool Annotations | IG discussion item | — |
| 2417 | Model Preferences for Tools | IG discussion item | — |
| 2787 | Tool Call Attestation | Candidate `evidenceRef` scheme | (future) |

## Historical intent comments

See [intent-comment.md](./intent-comment.md) for the recorded comments on
SEP-1913 and SEP-2061.
