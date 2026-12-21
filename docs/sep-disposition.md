# SEP disposition: what happens to the existing proposals

This document explains how the existing trust/privacy/annotation SEPs map onto
the experimental extensions incubated in this repository, and what is proposed
to happen to each SEP. It exists so that anyone arriving from one of those PRs
can understand the plan without reading the whole thread.

> **Status:** proposal / options. Nothing here is decided until reflected in the
> relevant SEP PRs. The migration follows the precedent set by
> [SEP-2127 → Extensions Track (#2893)](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2893).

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

We apply the same playbook below.

## Per-SEP disposition

### SEP-1913 — Trust and Sensitivity Annotations

**Proposed:** becomes the **umbrella / problem-framing** thread. The schema-
bearing content moves into the extensions below. Options, in order of
preference:

- **(A, preferred)** Keep the PR open as the framing umbrella; add an intent
  comment (see [below](#intent-comment)); later, either refactor it to an
  Extensions Track *charter* that points here (SEP-2127 shape) **or** close it
  in favor of per-extension Extensions Track SEPs once those are ready.
- **(B)** Refactor 1913 itself into the `trust-annotations` Extensions Track
  SEP and spin the others off as siblings.
- **(C)** Close 1913 outright and open three fresh Extensions Track SEPs. Loses
  the discussion history's continuity; not preferred.

**Moved into extensions:** `data-labels` (which superseded `trust-annotations`
on 2026-12-18), `action-metadata`.
**Moved into `schemes/`:** the IFC/FIDES work (`ifc.fides.v1`), the data
classification taxonomy (`data-class.v1`) and the `sensitive`/`untrusted` flags
(`basic.v1`), as optional data-labelling **schemes** carried by `data-labels` —
not extensions.
**Parked on the umbrella:** `maliciousActivityHint`,
session-level propagation rules. See [open-questions.md](./open-questions.md).

### SEP-2061 — Action Security Metadata

**Disposition:** **closed 2026-06-13** in favour of the
[`action-metadata`](../specification/draft/action-metadata.mdx) extension.
SEP-2061 is by [@rreichel3](https://github.com/rreichel3), who is also an IG
co-facilitator and SEP-1913 co-author, so this was a fold-in, not a collision.
[@localden](https://github.com/localden) closed the PR (no active sponsor) after
agreeing the extension is the right home; the extension now carries the field
semantics forward, with SEP-2061 preserved as the origin and credit.

### SEP-1862 — Tool Resolution (pre-flight checks)

**Current (2026-12-21):** **incubated as an experimental extension.** Pre-flight
is adapted into
[`io.modelcontextprotocol/runtime-annotations`](../specification/draft/runtime-annotations.mdx),
a runtime-annotations extension that adds the `tools/resolve` method. It
returns core `ToolAnnotations` resolved for one call and, only when the client
has also negotiated `primitive-annotations`, MAY return resolved schemes the
client reads. It does not depend on `primitive-annotations`. Static annotations
remain the conservative fallback. See the 2026-12-21 entry in
[decisions.md](./decisions.md).

**Previously (2026-06-10, superseded):** stays Standards Track / core. The
2026-05-28 IG meeting concluded pre-flight checks were inherently a
protocol-level change, not an extension, and the other extensions here were
kept response-level with no dependency on 1862. SEP-2133 now lets extensions
define methods, so pre-flight can be tested as an extension first.

### Other related SEPs (not owned here)

- **SEP-1984 (Comprehensive Tool Annotations)**, **SEP-2417 (Model Preferences
  for Tools)** — tracked by the IG as discussion items; not part of these
  extensions. Cross-link only.
- **SEP-2787 (Tool Call Attestation)** and the various attestation/evidence
  threads — these are natural `evidenceRef` **scheme** candidates rather than
  competitors. Coordinate so the `evidenceRef.type` registry can list them.

## Mapping table

| SEP | Title | Proposed disposition | Extension home |
| :-- | :-- | :-- | :-- |
| 1913 | Trust & Sensitivity Annotations | Umbrella thread; schema moves to extensions | `data-labels` (+ `schemes/`) |
| 2061 | Action Security Metadata | **Closed 2026-06-13**; lives as extension | `action-metadata` |
| 1862 | Tool Resolution (pre-flight) | Incubated as an extension (2026-12-21; previously "stays core") | `runtime-annotations` |
| 1984 | Comprehensive Tool Annotations | IG discussion item | — |
| 2417 | Model Preferences for Tools | IG discussion item | — |
| 2787 | Tool Call Attestation | Candidate `evidenceRef` scheme | (future) |

## Intent comment

The text we plan to post on SEP-1913 (and, abbreviated, on SEP-2061) lives in
[intent-comment.md](./intent-comment.md) so it can be reviewed before posting
and kept in sync with this document.
