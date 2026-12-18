# Data-labelling schemes

A **scheme** defines one kind of data label carried by the
[`data-labels`](../specification/draft/data-labels.mdx) extension. The extension
only says where labels go and how support is advertised. Each scheme owns its
identifier, fields, meaning, combination rules and any suggested client
behaviour.

Schemes here are **examples and candidates**. None is required, listing is not
endorsement, and a client can support any subset, including none. Several
schemes can appear on the same response.

## Drafted examples

| Scheme | Identifier | Status | Source |
| :--- | :--- | :--- | :--- |
| [Basic flags](./basic/index.md) | `basic.v1` | Example | Earlier `trust-annotations` floor (SEP-1913) |
| [FIDES information-flow control](./ifc-fides/index.md) | `ifc.fides.v1` | Draft skeleton | [arXiv:2505.23643](https://arxiv.org/abs/2505.23643) |
| [Data classification](./data-class/index.md) | `data-class.v1` | Draft skeleton | SEP-1913 taxonomy (`class` + regulatory scope) |
| [Microsoft Purview sensitivity labels](./purview/index.md) | `label.purview.v1` | Draft skeleton | [Issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16) |

## Design patterns

[Authority-issued labels](./authority-labels/index.md) is a non-wire pattern
for schemes backed by an external labelling authority. It has no scheme
identifier and is not advertised or sent on the wire.

## Proposed elsewhere (not in this repository yet)

| Scheme | Identifier | Where | Author |
| :--- | :--- | :--- | :--- |
| Derivation lineage | `lineage.derivation.v1` | [PR #12](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/12) | [@sangaraju1988](https://github.com/sangaraju1988) |
| Data lifecycle / erasability | — | [Issue #6](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/6) | [@cayerbe](https://github.com/cayerbe) |

## Candidate ideas (no draft)

| Approach | Source |
| :--- | :--- |
| Permissive information-flow labels | [arXiv:2410.03055](https://arxiv.org/abs/2410.03055) |
| Contextual-integrity classification (AirGapAgent) | [arXiv:2405.05175](https://arxiv.org/abs/2405.05175) |
| ShardGuard | cited in SEP-1913 |
| Capability-token constraints (SINT) | SEP-1913 review thread |
| Caller/tool cosigning | SEP-1913 review thread |
| Sequence-shape audit records | SEP-1913 review thread |
| Tool-call attestation (in-toto / OVERT envelopes) | [SEP-2787](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2787) |

Host architectures such as CaMeL and the "Design Patterns for Securing LLM
Agents" controls decide what to *do* with data rather than labelling it, so they
are prior art in [`related-work.md`](../docs/related-work.md), not schemes.

## Writing a scheme

A scheme document should state:

1. **Identifier** — the key used under `schemes` (see the identifier rules in
   the extension). Include a version.
2. **Payload** — the shape of the value, inline and/or as a reference to
   out-of-band evidence (for example a `{type, digest, canonicalization, ref}`
   pointer, if the scheme wants one).
3. **Semantics** — what the label claims, how result-level and block-level
   labels combine, and how labels combine across results.
4. **Absence** — what a reader of this scheme should assume when the label is
   missing. It must not be read as "safe".
5. **Producer and consumer** — at least a candidate of each.
6. **Optional client integration** — any client extension or interceptor the
   author provides to apply local policy. This is optional and outside the base
   extension.

Put each scheme in its own folder, `schemes/<name>/index.md`, with any schema
or examples beside it. Pick a distinct identifier and add a row above so
identifiers do not collide.
