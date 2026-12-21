---
title: Data flow (primitive annotation scheme)
---

> ⚠️ **Experimental scheme. Liable to change.** Optional. Clients and servers do
> not need to support it to use
> [`primitive-annotations`](../../specification/draft/primitive-annotations.mdx).

**Scheme identifier:** `data-flow.v1`
**Extension:** [`primitive-annotations`](../../specification/draft/primitive-annotations.mdx)
**Applies to:** tool definitions

This scheme declares what a tool is **designed** to do with data: where its
inputs may go and where its outputs come from. It replaces the
`inputMetadata` and `returnMetadata` fields of the superseded
[Action Metadata](../../specification/draft/action-metadata.mdx) draft. What a
call does in the world (`outcome`, `requiresReview`, `undo`, `cost`) is the
separate [`action.v1`](../action/index.md) scheme.

## Placement

The value goes in the tool definition's
`_meta["io.modelcontextprotocol/primitive-annotations"].schemes["data-flow.v1"]`,
not in the tool's `annotations` field, because the core MCP specification owns
`ToolAnnotations`.

## Payload

```json
{
  "inputMetadata": { "destination": "external", "sensitivity": "personal" },
  "returnMetadata": { "source": "first-party", "sensitivity": "personal" }
}
```

| Field | Meaning |
| :--- | :--- |
| `inputMetadata.destination` | Where data passed to the tool may end up, for example `local`, `internal` or `external`. |
| `inputMetadata.sensitivity` | The kind of data the tool is designed to accept, for example `public` or `personal`. |
| `returnMetadata.source` | Where returned data originates, for example `first-party` or `open-world`. |
| `returnMetadata.sensitivity` | The kind of data the tool is designed to return. |

Every field is optional. Values are open strings for now; the example values
come from [SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061).
The [JSON Schema](./schema.json) for the value is checked by `npm run check`.

## Semantics

The canonical example from SEP-2061 is `read_drafts`, `list_inbox` and
`send_email`. All three can share one input schema, but only `send_email` sends
input to an `external` destination, and only `list_inbox` returns data from an
`open-world` source. A host can use this to ask before personal data leaves for
an external destination.

These are server claims about the tool's design. They do not grant or deny
anything, and a host applies its own policy.

## Absence

A missing field means no claim was made. It does not mean `local`,
`first-party` or `public`.

## Overlap with data labels

This scheme overlaps the response labels [`basic.v1`](../basic/index.md)
(`sensitive`, `untrusted`) and [`data-class.v1`](../data-class/index.md),
which are carried by [`data-labels`](../../specification/draft/data-labels.mdx).
The difference is when the claim applies:

- `data-flow.v1` on a **definition** declares what the tool *may* do with data
  on any call. A host can read it before calling the tool.
- Data labels on a **response** describe the data that one call *actually*
  returned.

A host can use both: the definition to decide whether to call, and the label to
decide what to do with the result. How to weigh them when they disagree is left
to local policy.

## Producer and consumer

- **Producer:** a server whose tools move user data across a boundary, such as
  email or messaging tools. [`github-mcp-server`](https://github.com/github/github-mcp-server)
  was named as a candidate in the Action Metadata draft.
- **Consumer:** a host that asks before private data goes to an external
  destination.

## Open questions

- Should `destination`, `source` and `sensitivity` become closed enums?
- Should `sensitivity` reuse the `data-class.v1` vocabulary?

## Credit

From [SEP-2061 (Action Security Metadata)](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061)
by [@rreichel3](https://github.com/rreichel3), via the Action Metadata draft.
