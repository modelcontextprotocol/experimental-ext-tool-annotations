# Annotation schemes

A **scheme** defines one kind of annotation: its identifier, fields, meaning,
combination rules and any suggested client behaviour. The extensions only say
where annotations go and how support is advertised.

Each scheme plugs into **one** of two extensions:

- [Data-label schemes](#data-label-schemes-responses) are carried by
  [`data-labels`](../specification/draft/data-labels.mdx) on **responses**:
  results and content blocks.
- [Primitive annotation schemes](#primitive-annotation-schemes-definitions) are
  carried by [`primitive-annotations`](../specification/draft/primitive-annotations.mdx)
  on **definitions**: tools, resources, resource templates and prompts.

Schemes here are **examples and candidates**. None is required, listing is not
endorsement, and a client can support any subset, including none. Several
schemes can appear on the same object.

## Data-label schemes (responses)

### Drafted examples

| Scheme | Identifier | Status | Source |
| :--- | :--- | :--- | :--- |
| [Basic flags](./basic/index.md) | `basic.v1` | Example | Earlier `trust-annotations` floor (SEP-1913) |
| [FIDES information-flow control](./ifc-fides/index.md) | `ifc.fides.v1` | Draft skeleton | [arXiv:2505.23643](https://arxiv.org/abs/2505.23643) |
| [Data classification](./data-class/index.md) | `data-class.v1` | Draft skeleton | SEP-1913 taxonomy (`class` + regulatory scope) |

### Proposed elsewhere (not in this repository yet)

| Scheme | Identifier | Where | Author |
| :--- | :--- | :--- | :--- |
| Derivation lineage | `lineage.derivation.v1` | [PR #12](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/12) | [@sangaraju1988](https://github.com/sangaraju1988) |
| Labels issued by an external labelling system of record | `label.authority.v1` | Drafted outside this repository; scheme PR welcome | Matt Leonard |
| Data lifecycle / erasability | — | [Issue #6](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/6) | [@cayerbe](https://github.com/cayerbe) |

### Candidate ideas (no draft)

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

## Primitive annotation schemes (definitions)

These go on definitions through the proposed
[`primitive-annotations`](../specification/draft/primitive-annotations.mdx)
extension. This is the place to try a new definition-level annotation: write it
as a scheme here instead of changing the spec.

| Scheme | Identifier | Applies to | Status | Source |
| :--- | :--- | :--- | :--- | :--- |
| [WebMCP tool annotations](./webmcp-tool-annotations/index.md) | `webmcp.tool-annotations.v1` | Tools | Experimental mirror | Shared by [Dom Farolino](https://github.com/domfarolino); enum shape by [Jake Archibald](https://github.com/jakearchibald) in [webmachinelearning/webmcp#407](https://github.com/webmachinelearning/webmcp/pull/407#issuecomment-7520487436) |
| [Action](./action/index.md) | `action.v1` | Tools | Experimental | `outcome`, `requiresReview` from [SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061) by [@rreichel3](https://github.com/rreichel3); `undo`, `cost` from [PR #11](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11) by [@murthy-g](https://github.com/murthy-g) |
| [Data flow](./data-flow/index.md) | `data-flow.v1` | Tools | Experimental | `inputMetadata`, `returnMetadata` from [SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061) by [@rreichel3](https://github.com/rreichel3) |
| [Display group](./display-group/index.md) | `com.example.display-group.v1` | All four | Illustrative | Example only |

The former illustrative `undo-cost.v1` scheme [moved](./undo-cost/index.md)
into `action.v1`.

## Writing a scheme

A scheme document should state:

1. **Extension** — `data-labels` (responses) or `primitive-annotations`
   (definitions). For `primitive-annotations`, also say which primitive types
   the scheme applies to.
2. **Identifier** — the key used under `schemes` (see the identifier rules in
   the extension). Include a version.
3. **Payload** — the shape of the value, inline and/or as a reference to
   out-of-band evidence (for example a `{type, digest, canonicalization, ref}`
   pointer, if the scheme wants one).
4. **Semantics** — what the value claims, and how values combine. For data
   labels, include how result-level and block-level labels combine and how
   labels combine across results.
5. **Absence** — what a reader of this scheme should assume when the value is
   missing. It must not be read as "safe".
6. **Producer and consumer** — at least a candidate of each.
7. **Optional client integration** — any client extension or interceptor the
   author provides to apply local policy. This is optional and outside the base
   extension.

Put each scheme in its own folder, `schemes/<name>/index.md`, with any schema
or examples beside it. Pick a distinct identifier and add a row above so
identifiers do not collide.
