---
title: Undo and cost (experimental annotation proposal)
---

> ⚠️ **Experimental proposal. Liable to change.** This proposes two optional
> tool annotations, `undo` and `cost`. It is not part of the
> [`action-metadata`](../../../specification/draft/action-metadata.mdx) draft or
> any other extension. Field names, rules and placement may change or be dropped
> after review and implementation experience.

**Proposed by:** [@murthy-g](https://github.com/murthy-g)
([PR #11](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11)),
with review input from @samirski drawing on [ANIP](https://github.com/anip-protocol/anip)'s
cost certainty and rollback window.

## Summary

`outcome: consequential` in `action-metadata` tells a host that a call has a
real effect, not whether that effect can be reversed or what it costs. This
proposal adds:

- **`undo`**: how a consequential call can be reversed, ideally by a named tool
  on the same server with arguments built from the call's result.
- **`cost`**: what one call charges to the user or their account.

Both describe the *act* of calling a tool, so the proposed home is alongside
`outcome` and `requiresReview` in `action-metadata`, if the IG adopts them.

## Proposed shape

```jsonc
{
  "undo": {                       // optional; only with outcome: consequential
    "tool": "cancel_booking",
    "windowSec": 86400,
    "argumentsFrom": { "booking_id": "/bookingId" }
  },
  "cost": { "currency": "USD", "typical": 38.5, "max": 40 }  // optional, per call
}
```

| Field | Meaning |
| :--- | :--- |
| `undo.tool` | Name of a tool on the same server whose successful call reverses this tool's effect. Optional: absent means the effect can be reversed, but not through this server (for example, a refund through support). |
| `undo.windowSec` | Seconds after a successful call during which the undo is expected to succeed. Absent means no stated limit. |
| `undo.argumentsFrom` | Map from each argument of `undo.tool` to an [RFC 6901](https://www.rfc-editor.org/rfc/rfc6901) JSON Pointer into this call's `structuredContent`. |
| `cost.currency` | ISO 4217 currency code of the amounts below. |
| `cost.typical` | Typical amount one call charges to the user or their account. Informational. |
| `cost.max` | An upper bound on what one call charges. Servers MUST omit it when they cannot bound the cost. Hosts SHOULD use this for pre-call checks. |

### `undo`: making `consequential` actionable

`outcome: consequential` tells a host that a call has a real effect, not whether
that effect can be taken back. `undo` closes that gap with something a host can
execute rather than a description it has to interpret.

1. `undo` is only meaningful with `outcome: consequential`. A tool with
   `outcome: irreversible` MUST NOT declare `undo`, and hosts MUST ignore it if
   present.
2. When present, `undo.tool` MUST name a tool in the same server's
   `tools/list`. Hosts SHOULD ignore `undo` otherwise. Without `undo.tool`, the
   declaration says the effect is reversible (within `windowSec`, if given) by
   some means outside this server. Hosts MAY show this at approval time
   ("reversible for 24 hours, through support") but MUST NOT use it to relax
   confirmation, because they cannot perform the reversal.
3. When `argumentsFrom` is present the server SHOULD declare an `outputSchema`.
   If any pointer does not resolve for a given result, hosts MUST treat that call
   as not undoable. Hosts MUST validate the built arguments against
   `undo.tool`'s `inputSchema` before calling it.
4. Hosts MAY use an `undo` that names `undo.tool` to relax confirmation for
   consequential calls, for example running without a prompt but telling the
   user afterwards. A host
   that does so SHOULD offer the undo call, prefilled from `argumentsFrom`, until
   `windowSec` expires.
5. If a call to `undo.tool` fails, hosts SHOULD stop relying on the original
   tool's `undo` claim, for example by asking before each call again. A failed
   undo is direct evidence the declaration was wrong, and the main check against
   an `undo` declared only to avoid prompts.

### `cost`

1. `cost` covers money the call's effect charges to the user or their account
   (a purchase, a paid API). It does not cover the host's own model usage.
2. Where cost depends on arguments, servers SHOULD supply the argument-specific
   value through Tool Resolution when it is negotiated. The static value is then
   a conservative fallback.
3. `max` is a bound, not an estimate. A server whose charge cannot be bounded
   in advance omits `max` and MAY give `typical`. Hosts that enforce spending
   limits MUST treat a `cost` without `max` as unbounded, for example by asking
   before the call. When the price depends on a separate pricing step, the
   bound comes from Tool Resolution (rule 2), not from the static value.
4. Like every field here, `cost` is a server claim (see
   [trust model](../../../docs/trust-model.md)). Hosts that enforce spending limits
   SHOULD prefer amounts actually charged when reported, and SHOULD stop
   trusting `max` for a tool that exceeds it.

### Relationship to legacy hints

`undo` refines `destructiveHint`: `destructiveHint: true` with a declared `undo` describes an effect that is destructive but recoverable, which no combination of the legacy hints can express.

## Reference implementation

[autonomy-gateway](https://github.com/probita-ai/autonomy-gateway),
a dependency-free MCP gateway that reads all `action-metadata` fields and this proposal, uses
`outcome`, `undo` and `requiresReview` to decide per call whether to run, notify
or ask, builds the undo call from `argumentsFrom`, raises a tool's risk after a
failed undo, and pauses calls whose `cost.max` would exceed a user's budget.
Tests cover each rule above.

## Open questions

- Should these graduate into `action-metadata`, or live as a separate
  extension?
- Whether `undo` should name a tool on another server (e.g. a payments server
  refunding a purchase), which needs cross-server identity. Until then, such
  reversals are declared without `undo.tool` and are informational only.
- Whether `windowSec` suffices, or some undos need conditions ("before
  departure").
- Whether `cost` should allow non-currency units (API credits, downstream
  tokens), and whether declaring `cost.max` should oblige the server to refuse
  calls that would exceed it, making the bound enforceable rather than claimed.

## Changelog

| Date       | Change |
| ---------- | ------ |
| 2026-11-21 | Added optional `undo` (`tool`, `windowSec`, `argumentsFrom`) and `cost` (`currency`, `typical`, `max`), with host rules and open questions. |
| 2026-11-29 | `cost.max` is a bound and is omitted when the server cannot give one; hosts enforcing budgets treat a missing `max` as unbounded. `undo.tool` is optional; without it, `undo` is informational and never relaxes confirmation. |
| 2026-12-18 | Recast as an experimental annotation proposal under `proposals/annotations/undo-cost/`, separate from the `action-metadata` draft. |
