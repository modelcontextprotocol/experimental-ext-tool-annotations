# Tool Annotations Interest Group — Experimental Extensions

> ⚠️ **Experimental** — This repository is an incubation space for the
> [Tool Annotations Interest Group](https://modelcontextprotocol.io/community/tool-annotations/charter).
> Contents are exploratory drafts intended to feed future Extensions Track SEPs
> ([SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2133)).
> They do not represent official MCP specifications or recommendations.

**Charter:** [modelcontextprotocol.io/community/tool-annotations/charter](https://modelcontextprotocol.io/community/tool-annotations/charter)
**Discord:** [#tool-annotations-ig](https://discord.com/channels/1358869848138059966/1482836798517543073)
**Open work:** [Pull requests](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pulls)

## Why this repository exists

MCP has no shared place to experiment with metadata on its primitives: labels on the data a tool returns, annotations on tools, resources and prompts, and annotations resolved for a specific call. Without one, each client, server and industry invents its own, and nothing converges.

This repository is that place. It hosts three experimental extensions:

- **[Data Labels](specification/draft/data-labels.mdx)**: labels on responses, such as sensitivity, provenance or citations.
- **[Primitive Annotations](specification/draft/primitive-annotations.mdx)**: annotations on tool, resource, resource-template and prompt definitions.
- **[Runtime Annotations](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/9)** (proposed): annotations resolved for a specific call before it runs.

Each extension is a thin envelope. The meaning lives in **[schemes](schemes/index.md)**, which anyone can publish here for others to implement. A server can emit several schemes, and a client reads only the ones it understands.

**Who it's for:** teams in regulated industries, enterprises rolling out agents, MCP client and server builders, and researchers working on agent security and privacy.

MCP doesn't mandate any scheme. Schemes that gain real adoption, or that a regulator requires, may be put forward for the core spec through new Extensions Track SEPs.

See the [problem statement](docs/problem-statement.md) for what these extensions aim to enable.

## Why split the work?

[SEP-1913 (Trust and Sensitivity Annotations)](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913)
bundles four concerns that have proven hard to evaluate as a single unit: a
client-facing trust taxonomy, action-security metadata for tool I/O, a
malicious-activity signal, and propagation rules across session boundaries.

The sponsor, [@localden](https://github.com/localden), asked the central
question directly in review: the SEP "adds a few schema modifications and a
thorny array-or-scalar polymorphism on enum fields. If the taxonomy turns out
to be wrong, I worry that we can't remove it or easily modify it. Can we do a
potential narrower first cut?" The subsequent design discussion converged on a
layered answer: a small, stable annotation surface on the wire, with richer
evidence kept out-of-band and referenced by a bounded pointer.

This repo follows that steer. The schema-bearing concerns become **separate
experimental extensions**, each with its own [reverse-DNS identifier](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#definition),
reference implementation, and path to a future Extensions Track SEP, so drafts
can graduate independently. The concrete data-labelling models that fill an
extension's evidence slot are kept separate again — as interchangeable **schemes**
rather than extensions — so no single academic model is baked into the wire. This
directly addresses the "narrower first cut" ask without throwing away the
combinatoric value of the full set.

See [docs/decisions.md](docs/decisions.md) for the decision record and
[docs/trust-model.md](docs/trust-model.md) for the shared enforcement model.

## Extensions

| Identifier | Annotates | Status | What it specifies | Reference implementation(s) |
| :--- | :--- | :--- | :--- | :--- |
| [`io.modelcontextprotocol/data-labels`](specification/draft/data-labels.mdx) | Responses (results, content blocks) | Draft | A standard place for data labels from independent **schemes**: servers advertise the schemes they emit, clients advertise the schemes they read (zero or more), and labels are carried in `_meta` keyed by scheme. Supersedes [`trust-annotations`](specification/draft/trust-annotations.mdx). | Schema, examples and tests in this repo (`npm run check`). |
| [`io.modelcontextprotocol/primitive-annotations`](specification/draft/primitive-annotations.mdx) | Definitions (tools, resources, resource templates, prompts) | Proposal | A negotiated `_meta` envelope for independent annotation schemes on tool, resource, resource template and prompt definitions. | Schema, examples and tests in this repo (`npm run check`). |
| [`io.modelcontextprotocol/action-metadata`](specification/draft/action-metadata.mdx) | Tool definitions (`ToolAnnotations`) | Draft skeleton | `inputMetadata` / `returnMetadata` / outcome classifiers (incl. `requires_review`) on `ToolAnnotations`, describing where inputs go, where outputs originate, and what real-world effects a tool can cause. | Originally [SEP-2061 (Action Security Metadata)](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061) by [@rreichel3](https://github.com/rreichel3) — closed 2026-06-13 in favour of this extension; worked example `read_drafts` / `list_inbox` / `send_email`. |
| [`io.modelcontextprotocol/runtime-annotations`](specification/draft/runtime-annotations.mdx) | Tool calls (`tools/resolve` results, per call) | Experimental draft | Runtime annotations for one specific call. A client sends the intended tool name and arguments to the extension-defined `tools/resolve` method; the server returns core `ToolAnnotations` resolved for that call without running the tool. If the client also negotiated primitive-annotations, the result MAY carry resolved schemes from those the client reads. Static definition annotations remain the conservative fallback. | TypeScript types, generated schema and docs, reference helpers, examples and tests in this repo (`npm run check`). Adapted from [SEP-1862](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1862). |

Each extension is proposed in its own pull request so it can be reviewed and
graduate on its own clock.

Extensions can add methods (verbs) as well as `_meta` fields. `runtime-annotations`
adds `tools/resolve`, which returns **runtime annotations** for one specific
call: classic `ToolAnnotations` as the baseline, plus resolved values for the
schemes the client reads, but only if the client also negotiated
`primitive-annotations`. It does not depend on `primitive-annotations`.

## Two kinds of annotation

Annotations are split by **what they describe**. Each kind has its own
extension and its own schemes. A scheme plugs into one extension, not both.

**Which one do I use?** If the annotation describes a primitive as listed
(what a tool *is* or *does*, whatever it is called with), use
`primitive-annotations`. If it describes what one call *returned*, use
`data-labels`. For example, "this tool books travel and costs money" is a
definition annotation; "this result contains personal data" is a response
label.

Both use the same pattern: servers and clients advertise `schemes` lists, and
values sit in `_meta[<extension-id>].schemes[<scheme-id>]`. Each scheme defines
its own fields and meaning. None is required, and several can appear on the same
object. Annotations are claims: they do not imply trust, access, enforcement,
compliance or endorsement, and a missing annotation is not a safety assertion.

### Response annotations: `data-labels`

Labels on results and content blocks. See the
[spec](specification/draft/data-labels.mdx).

| Scheme | Identifier |
| :--- | :--- |
| [Basic flags](schemes/basic/index.md) | `basic.v1` |
| [FIDES information-flow control](schemes/ifc-fides/index.md) | `ifc.fides.v1` |
| [Data classification](schemes/data-class/index.md) | `data-class.v1` |

### Definition annotations: `primitive-annotations`

Annotations on tool, resource, resource template and prompt definitions. This
is the place to experiment with a new definition-level annotation: publish it
as a scheme rather than changing the spec. See the
[spec](specification/draft/primitive-annotations.mdx).

| Scheme | Identifier |
| :--- | :--- |
| [WebMCP tool annotations](schemes/webmcp-tool-annotations/index.md) (experimental mirror) | `webmcp.tool-annotations.v1` |
| [Undo and cost](schemes/undo-cost/index.md) (illustrative, from [PR #11](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11)) | `undo-cost.v1` |
| [Display group](schemes/display-group/index.md) (illustrative) | `com.example.display-group.v1` |

Proposed and candidate schemes for both extensions are listed in
[`schemes/index.md`](schemes/index.md).

## From experiments to official extensions

This repository is where the [problem framing](docs/problem-statement.md) and
the experimental extensions are developed. When an extension is ready to
graduate, a new Extensions Track SEP will propose it as an official extension
and cite this repository as prior art and as the working implementation
[required by SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#creation).

Earlier SEPs are [credited as historical context](docs/sep-disposition.md).
Graduation does not depend on reviving them.

**Out of scope for these extensions** (see [docs/open-questions.md](docs/open-questions.md)):

- **`maliciousActivityHint`** — reviewer concerns are structural (it fires at
  `tools/resolve` before execution can produce evidence; a boolean is the wrong
  granularity for client UX; clients won't trust server self-attestation). If it
  returns, it would be per-`ContentBlock` with spans.
- **Propagation rules** — sensitivity escalation across session boundaries, and
  the sequence-shape gap (an annotation surface for "this was call N in a
  flagged sequence") remain open. Likely a future extension once the taxonomy
  and the `data-labels` envelope are stable.

## Repository layout

This repo mirrors the structure of official extension repositories such as
[`ext-auth`](https://github.com/modelcontextprotocol/ext-auth):

```
specification/draft/<extension-name>.mdx   # one spec per extension
schema/, examples/, tests/                  # JSON Schema, wire examples and tests (npm run check)
src/, scripts/                              # TypeScript wire types, reference helpers and generators
docs/generated/                             # generated type docs (npm run generate)
schemes/                                    # schemes, grouped by the extension they plug into
docs/                                       # decision log, open questions, related work
MAINTAINERS.md                              # IG facilitators
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Discuss extension designs on PRs
against the relevant `specification/draft/*.mdx` file, and cross-extension
concerns in this repository or the IG Discord.
