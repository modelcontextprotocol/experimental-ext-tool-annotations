---
title: WebMCP tool annotations (experimental mirror)
---

> ⚠️ **Experimental mirror for alignment.** This scheme copies a shape proposed
> for WebMCP so MCP servers and clients can try it. It is not an adopted MCP
> design, and listing it here is not an endorsement of the WebMCP proposal.
> If the WebMCP proposal changes, this scheme can change or be withdrawn.

**Scheme identifier:** `webmcp.tool-annotations.v1`
**Extension:** [`primitive-annotations`](../../specification/draft/primitive-annotations.mdx)
**Applies to:** tool definitions only

## Source

- [Dom Farolino](https://github.com/domfarolino) (WebMCP, Chrome) shared
  WebMCP's tool annotations in the
  [Tool Annotations IG Discord on 10 December 2026](https://discord.com/channels/1358869848138059966/1482836798517543073/1580633220813291592)
  and asked for MCP feedback.
- The current WebMCP
  [`ToolAnnotations`](https://webmachinelearning.github.io/webmcp/#dictdef-toolannotations)
  has four booleans (`readOnlyHint`, `untrustedContentHint`,
  `consequentialHint`, `debugging`), all defaulting to `false`. A reader cannot
  tell a missing value from an explicit `false`, and some combinations make no
  sense.
- [Jake Archibald](https://github.com/jakearchibald) (Mozilla) proposed enums
  instead in
  [webmachinelearning/webmcp#407](https://github.com/webmachinelearning/webmcp/pull/407#issuecomment-7520487436).
  This scheme uses that enum shape.

## Payload

```json
{
  "effectHint": "consequential",
  "outputTrustHint": "trusted",
  "audienceHint": "user"
}
```

| Field | Values | Default | Meaning |
| :--- | :--- | :--- | :--- |
| `effectHint` | `unknown`, `none`, `modifies`, `consequential` | `unknown` | `none` only reads data. `modifies` changes state, but nothing significant. `consequential` has significant, real-world or non-reversible effects. |
| `outputTrustHint` | `unknown`, `trusted`, `untrusted` | `unknown` | Whether the tool author vouches for the output. |
| `audienceHint` | `user`, `developer` | `user` | `developer` marks a debugging tool, not an ordinary end-user tool. |

Every field is optional, and a missing field takes its default. The value MUST
NOT contain other members, so a new member needs a new scheme version. The
[JSON Schema](./schema.json) for the value is checked by `npm run check`.

## Absence

A missing scheme or a missing `effectHint` or `outputTrustHint` means
`unknown`, not `none` or `trusted`. Unknown is not safe. `audienceHint`
defaults to `user`, as in the proposal.

## Mapping to MCP tool hints

MCP's core `ToolAnnotations` booleans default to the cautious value
(`readOnlyHint: false`, `destructiveHint: true`, `openWorldHint: true`). This
scheme defaults to `unknown` instead. The mapping is approximate:

| This scheme | Nearest MCP metadata | Difference |
| :--- | :--- | :--- |
| `effectHint: "none"` | `readOnlyHint: true` | Same intent. |
| `effectHint: "modifies"` | `readOnlyHint: false`, `destructiveHint: false` | MCP's "destructive" is narrower than "significant". |
| `effectHint: "consequential"` | `readOnlyHint: false`; [Action Metadata](../../specification/draft/action-metadata.mdx) `outcome: "consequential"` or `"irreversible"` | MCP's `destructiveHint` covers only destructive updates, not every real-world effect. |
| `effectHint: "unknown"` | Core hints omitted | MCP readers apply the cautious defaults. |
| `outputTrustHint: "untrusted"` | No core equivalent | `openWorldHint` describes reach, not output trust. Per-result trust belongs in [`data-labels`](../../specification/draft/data-labels.mdx), for example [`basic.v1`](../basic/index.md) `untrusted`. |
| `audienceHint: "developer"` | No core equivalent | Not the same as content `annotations.audience` (`user` / `assistant`). |

A server MAY send this scheme alongside core hints. This scheme does not change
the meaning of the core hints. If they disagree, the client applies local
policy.

## Producer and consumer

- **Producer:** an MCP server that also exposes tools through WebMCP, or that
  wants one set of hints for both.
- **Consumer:** a host that wants to compare the enum shape with MCP's booleans.
