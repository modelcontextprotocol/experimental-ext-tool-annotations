---
title: Citations (data-labelling scheme)
---

> **Experimental scheme.** An optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension. Clients
> and servers do not need to support it. Not an MCP extension.

**Scheme identifier:** `citation.v1`

## Abstract

`citation.v1` identifies the sources a content block draws from. Citations
describe where the data came from; handling labels such as
[`data-class.v1`](../data-class/index.md) describe how to handle it. They can
appear together on the same block without either overriding the other.

## Specification

Place the scheme on an individual content block under
`_meta["io.modelcontextprotocol/data-labels"].schemes["citation.v1"]`. Its value
is a JSON object with a `sources` array containing one or more source objects:

| Field | Type | Meaning |
| :--- | :--- | :--- |
| `uri` | Required string | Absolute [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986) URI identifying the source. It may be an MCP resource URI and may include a fragment. |
| `title` | Optional string | Human-readable source title. |
| `locator` | Optional string | Human-readable location within the source, for example `p. 7`, `Section 2`, `lines 12–18`, `characters 24–51`, or `00:01:23`. It is not a range within the output block and is not appended to the URI. |
| `retrievedAt` | Optional string | When the producer retrieved the source, as an [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339) date-time. |

Each entry claims that the block draws from that source. This does not claim
that every statement in the block is supported by every listed source or that
the list is exhaustive. There is no result-level fallback or cross-result
inheritance: a client ignores `citation.v1` at result level and reads each
block's citations independently. An absent label means no citation claim was
made, not that the block has no sources.

## Worked example

The [server capabilities](../../examples/data-labels/server-capabilities.json)
and [client capabilities](../../examples/data-labels/client-capabilities-citation.json)
both advertise `citation.v1` and `data-class.v1` in their `schemes` lists.
In the [tool result](../../examples/data-labels/result-citations.json),
a forecast excerpt cites an internal MCP resource and a release excerpt cites
a public web page. Each block carries its own classification next to its
citation. The release excerpt shows the minimal source object: only `uri`
is needed.

## How a client consumes it

A retrieval tool can attach citations from the source records it used to build
each block. A client can render source links next to quoted text and give the
model block-scoped source references so it can cite the right source. Before
quoting or forwarding, the host checks the co-located handling labels and
applies local policy to both the block and its citation metadata: even a URI or
title can reveal private information. A citation is a producer claim, not
proof that a source supports the text, permission to disclose it, or a request
to fetch the URI.

## Related work

- MCP [resource links](https://modelcontextprotocol.io/specification/2025-11-25/server/tools#resource-links)
  let tools return resources as content; MCP
  [annotations](https://modelcontextprotocol.io/specification/2025-11-25/server/resources#annotations)
  describe intended use. This scheme instead associates source references with
  the block that draws from them.
- [W3C PROV](https://www.w3.org/TR/prov-dm/) models derivation and provenance.
  This scheme does not encode a provenance graph.
- [CSL-JSON](https://github.com/citation-style-language/schema/blob/master/schemas/input/csl-data.json)
  describes bibliographic records for formatted citations. This scheme
  identifies sources without requiring a bibliography or a citation style.
- [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986#section-3.5) defines URI
  fragments, whose interpretation depends on the source's media type. Use a
  fragment when the source format defines one and `locator` for a readable
  location that need not be machine-resolvable.
