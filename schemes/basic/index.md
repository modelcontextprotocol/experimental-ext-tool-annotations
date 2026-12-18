---
title: Basic sensitivity and source flags (data-labelling scheme)
---

> ⚠️ **Experimental example scheme.** Optional. Clients and servers do not need
> to support it to use [`data-labels`](../../specification/draft/data-labels.mdx).

**Scheme identifier:** `basic.v1`

## Payload

```json
{ "sensitive": true, "untrusted": true }
```

| Field | Type | Meaning |
| :--- | :--- | :--- |
| `sensitive` | boolean, optional | The producer considers the content confidential (for example personal data, credentials, proprietary data). |
| `untrusted` | boolean, optional | The producer says the content came from a source anyone could influence (for example a web page, third-party email, user-generated content). |

An absent field means "no claim made", not `false`.

## Semantics

- On a content item, a `true` value applies to that item. A block-level value
  MUST NOT turn a result-level `true` into `false`.
- `untrusted` describes one result. It is not the same as a tool's
  `openWorldHint`, which describes the tool definition
  ([issue #711](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/711)).
- The flags are the producer's claim. They do not require any client action.

## Why it exists

It is the smallest useful label and is cheap to emit alongside richer schemes,
so a client that reads only `basic.v1` still gets a coarse signal. It is not
required, and other schemes do not depend on it.

## Credit and history

These two flags were the wire vocabulary of the earlier
[`trust-annotations`](../../specification/draft/trust-annotations.mdx) draft,
narrowed from [SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913)
after review by [@localden](https://github.com/localden). Reference
implementation: [`kapil8811/mcp-trust-annotations`](https://github.com/kapil8811/mcp-trust-annotations)
by [@kapil8811](https://github.com/kapil8811) (written against the earlier shape).
