---
title: Action (primitive annotation scheme)
---

> ⚠️ **Experimental scheme. Liable to change.** Optional. Clients and servers do
> not need to support it to use
> [`primitive-annotations`](../../specification/draft/primitive-annotations.mdx).

**Scheme identifier:** `action.v1`
**Extension:** [`primitive-annotations`](../../specification/draft/primitive-annotations.mdx)
**Applies to:** tool definitions

This scheme describes what **calling a tool does**: the class of real-world
effect, whether the author asks for human review, and, optionally, how the
effect can be undone and what one call costs. It replaces the `outcome` and
`requiresReview` fields of the superseded
[Action Metadata](../../specification/draft/action-metadata.mdx) draft and
carries the `undo` and `cost` fields proposed in
[PR #11](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11).
Where a tool's data goes is a separate scheme,
[`data-flow.v1`](../data-flow/index.md).

## Placement

The value goes in the tool definition's
`_meta["io.modelcontextprotocol/primitive-annotations"].schemes["action.v1"]`,
not in the tool's `annotations` field. The core MCP specification owns
`ToolAnnotations`, so an experiment that adds keys there competes with core
fields and has no negotiation. The `_meta` envelope is negotiated and leaves
`annotations` to the core spec.

## Payload

```json
{
  "outcome": "consequential",
  "requiresReview": false,
  "undo": {
    "tool": "cancel_booking",
    "windowSec": 86400,
    "argumentsFrom": { "booking_id": "/bookingId" }
  },
  "cost": { "currency": "USD", "typical": 38.5, "max": 40 }
}
```

| Field | Meaning |
| :--- | :--- |
| `outcome` | Real-world effect class: `benign`, `consequential` or `irreversible`. |
| `requiresReview` | The tool author asks the host to get explicit human confirmation before each call. |
| `undo.tool` | A tool on the same server whose successful call reverses this tool's effect. Optional: absent means the effect can be reversed, but not through this server (for example, a refund through support). |
| `undo.windowSec` | Seconds after a successful call during which the undo is expected to succeed. Absent means no stated limit. |
| `undo.argumentsFrom` | Map from each argument of `undo.tool` to an [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901) JSON Pointer into this call's `structuredContent`. |
| `cost.currency` | ISO 4217 currency code of the amounts. |
| `cost.typical` | Typical amount one call charges to the user or their account. Informational. |
| `cost.max` | Upper bound on what one call charges. Omitted when the server cannot bound the cost. |

Every field is optional. The [JSON Schema](./schema.json) for the value is
checked by `npm run check`.

## Semantics

**`requiresReview`** is a workflow and consent signal, not a data
classification. It is a request to the host: hosts SHOULD seek confirmation
but MAY ignore it under local policy. It grants and denies nothing.

**`undo`** (from PR #11):

1. `undo` is only meaningful with `outcome: "consequential"`. A tool with
   `outcome: "irreversible"` MUST NOT declare `undo`, and hosts MUST ignore it
   if present.
2. `undo.tool` MUST name a tool in the same server's `tools/list`. Without
   `undo.tool`, `undo` is informational: hosts MAY show it at approval time but
   MUST NOT use it to relax confirmation.
3. If an `argumentsFrom` pointer does not resolve for a result, hosts MUST
   treat that call as not undoable. Hosts MUST validate built arguments against
   `undo.tool`'s `inputSchema`.
4. Hosts MAY use an `undo` that names `undo.tool` to relax confirmation, for
   example running and then notifying the user. A host that does so SHOULD
   offer the prefilled undo call until `windowSec` expires.
5. If an undo call fails, hosts SHOULD stop relying on that tool's `undo`
   claim.

**`cost`** (from PR #11):

1. `cost` covers money the call's effect charges to the user or their account.
   It does not cover the host's own model usage.
2. `max` is a bound, not an estimate. Hosts that enforce spending limits MUST
   treat a `cost` without `max` as unbounded.
3. `cost` is a claim. Hosts SHOULD prefer amounts actually charged when
   reported and SHOULD stop trusting `max` for a tool that exceeds it.

## Absence

A missing `outcome` means no claim was made, not `benign`. A missing `undo`
does not mean the effect is irreversible, and a missing `cost` does not mean
the call is free.

## Relationship to core hints

`outcome: "irreversible"` overlaps `destructiveHint: true` but describes the
real-world effect rather than server-side state. `undo` refines
`destructiveHint`: a destructive but recoverable effect is something no
combination of core hints expresses. This scheme does not change the core
hints.

## Producer and consumer

- **Producer:** any server with consequential tools, for example the
  `read_drafts` / `list_inbox` / `send_email` example from
  [SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061).
- **Consumer:** [autonomy-gateway](https://github.com/probita-ai/autonomy-gateway)
  reads `outcome`, `undo`, `requiresReview` and `cost` to decide per call
  whether to run, notify or ask (as described in PR #11).

## Open questions

- Should `requiresReview` carry a machine-readable reason for better host UX?
- Should `undo` be able to name a tool on another server, which needs
  cross-server identity?
- Does `windowSec` suffice, or do some undos need conditions ("before
  departure")?
- Should `cost` allow non-currency units? [@arjhun-alt](https://github.com/arjhun-alt)
  [suggested](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11#issuecomment-7882729014)
  keeping `cost` for money and adding a separate `resultSize`
  (`typicalChars`, `maxChars`), and optionally `energyWh`, so hosts can budget
  result size separately.
- Should declaring `cost.max` oblige the server to refuse calls that would
  exceed it?

## Credit

- `outcome` and `requiresReview`:
  [@rreichel3](https://github.com/rreichel3), from
  [SEP-2061 (Action Security Metadata)](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061),
  via the Action Metadata draft.
- `undo` and `cost`: [@murthy-g](https://github.com/murthy-g)
  ([PR #11](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11)),
  with review input from [@samirski](https://github.com/samirski) drawing on
  [ANIP](https://github.com/anip-protocol/anip)'s cost certainty and rollback
  window.
