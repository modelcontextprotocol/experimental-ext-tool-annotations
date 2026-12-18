---
title: Citations (data-labelling scheme)
---

> **Experimental scheme.** An optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension. Clients
> and servers do not need to support it. Not an MCP extension.

**Scheme identifier:** `citation.v1`

## Abstract

`citation.v1` carries citations in the format proposed by
[SEP-3094](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3094)
and explored by the [citation audit demo](https://github.com/olaservo/citation-audit-demo).
Credit for the format goes to Karthik Palaniappan ([@karth295](https://github.com/karth295)),
author of SEP-3094; Ola Hungerford ([@olaservo](https://github.com/olaservo)),
author of the citation audit demo; and Kyle Rubenok
([@krubenok](https://github.com/krubenok)) and Patricio Del Boca
([@pdelboca](https://github.com/pdelboca)), contributors to the citations
[problem statement](https://github.com/modelcontextprotocol/core-primitives-wg/pull/6).
The format is owned and incubated by the
[Core Primitives Working Group](https://github.com/modelcontextprotocol/core-primitives-wg).
This scheme does not define a competing citation design: it gives that format a
`data-labels` key so it can appear next to handling labels. Changes to the
format belong with the Core Primitives WG.

Citations describe where data came from. Handling labels such as
[`data-class.v1`](../data-class/index.md) describe how to handle it. They can
appear on the same block without either overriding the other.

## Specification

The value of `schemes["citation.v1"]` is the SEP-3094 `citations` array: an
array of citation objects. It can be placed on a result's `_meta`, on a content
block's `_meta`, or both.

Each citation is a SEP-3094 JSON-LD citation object, a schema.org
[`CreativeWork`](https://schema.org/CreativeWork) with MCP's `id`, `display`,
and `mcp:annotations` extensions. If `@context` is absent, read the citation
with the default `https://modelcontextprotocol.io/ns/citations.jsonld` context.
Each citation needs at least one of `id`, `name`, or `url`.

| Need | Fields |
| :--- | :--- |
| Binding to Markdown | `id` for a reference-style link label such as `[c1]`; `name` for inline link text |
| Source and display | `url`, `name`, `description`, `thumbnailUrl`, `display`, `mcp:annotations` |
| Breadth of metadata | `author`, `publisher`, `datePublished`, `dateCreated`, `dateModified`, `license`, `version`, `identifier` |
| Cited content | `text` for a quoted snippet or value |
| Granular targets | Text fragments, PDF fragments, media fragments, document bookmarks, or spreadsheet ranges in `url`; `pointer` for a structured-content value |

The SEP-3094 subset defines the first two rows, `author`, `publisher`,
`datePublished`, and `text`. The other metadata fields are standard schema.org
`CreativeWork` properties, which SEP-3094 allows. `license` follows the citation
audit demo. A DOI can be carried as an `identifier`, for example
`https://doi.org/10.5555/example`.

`pointer` follows the citation audit demo: an [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901)
JSON Pointer from the root of the result to the value the citation supports,
for example `/structuredContent/forecast/revenue`. It is not part of SEP-3094.

### Binding citations to content

Markers keep SEP-3094's model. A Markdown reference-style link label such as
`[c1]` binds to the citation whose `id` is `c1`. An inline link binds to the
citation whose `name` matches the link text. If the link and citation disagree,
the client prefers the citation.

For a citation on a content block, Markdown markers in that block bind to that
block's `citation.v1` array. A block citation without a marker applies to the
block as a whole. A result-level citation follows SEP-3094's result-level
meaning; when it has a `pointer`, it applies to the value the pointer names.
An absent citation means no citation claim was made, not that the data has no
source.

## Worked example

The [server capabilities](../../examples/data-labels/server-capabilities.json)
and [client capabilities](../../examples/data-labels/client-capabilities-citation.json)
both advertise `citation.v1` and `data-class.v1` in their `schemes` lists.
In the [tool result](../../examples/data-labels/result-citations.json), each
text block has `[c1]` markers bound to its own `citation.v1` array and a
`data-class.v1` label on the same block. The first block cites a spreadsheet
cell. The second cites a PDF page with a quote, a DOI, and license metadata. A
result-level citation uses `pointer` to cite a value in `structuredContent`.

## How a client consumes it

A client can render source links next to the matching markers or quoted text.
The model can keep markers such as `[c1]` in its answer so the client can map
them back to their citation objects. Before quoting or forwarding a block, the
host checks that block's handling labels and applies local policy to both the
block and its citation metadata: a URL, title, snippet, or thumbnail can reveal
private information. A citation is a producer claim, not proof that the source
supports the text, permission to disclose it, or a request to fetch its URL.

## Open questions and the envelope

Some open questions owned by the Core Primitives WG map to existing envelope
mechanisms:

- **Negotiation and client support.** Listing `citation.v1` in the capability
  `schemes` lists says that a side can produce or understand this scheme. It
  does not say whether the client will show citations to the user.
- **Placement.** Citations can sit with the content block they describe, using
  the extension's per-block `_meta` placement, or with the result.

This scheme does not answer whether the model should see citation metadata,
how markers should be renumbered when results are combined, or what a server
should do for a client that will not show credit required by a license.

## Related work

- [SEP-3094](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3094)
  defines the citation object, Markdown binding, granular URL examples, and the
  default JSON-LD context.
- The [citation audit demo](https://github.com/olaservo/citation-audit-demo)
  carries SEP-3094 citations in `_meta`, adds `pointer` and `license`, and audits
  citations with interceptors.
- MCP [resource links](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#resource-links)
  and [annotations](https://modelcontextprotocol.io/specification/2025-11-25/server/resources#annotations)
  describe linked resources and intended use; SEP-3094 reuses
  `mcp:annotations`.
- [W3C PROV](https://www.w3.org/TR/prov-dm/) models provenance more generally.
  This scheme carries citations, not a provenance graph.
- [CSL-JSON](https://github.com/citation-style-language/schema/blob/master/schemas/input/csl-data.json)
  is another bibliographic metadata format. This scheme uses SEP-3094's
  schema.org-based fields instead.
- [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986#section-3.5) defines URI
  fragments, whose interpretation depends on the cited media type.
