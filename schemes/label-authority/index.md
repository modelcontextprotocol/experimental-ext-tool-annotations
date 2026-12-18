---
title: Authority-resolved labels (data-labelling scheme)
---

> **Experimental scheme skeleton.** An optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension. It is
> not a separate MCP extension.

**Scheme identifier:** `label.authority.v1`

## Abstract

This scheme carries the identity of a label issued by an external labelling
authority, such as an organization's data-classification system. It
standardizes how to name the authority and label, not what the label means.
Sensitivity, ordering, access policy, and inheritance for derived content
are defined by the authority and resolved by the host at decision time.

## Motivation

Organizations already use systems such as Google Workspace Drive labels,
Atlassian data classification, and Microsoft Purview sensitivity labels.
Today, producers expose those labels in product-specific fields that clients
need per-server integrations to find. A common metadata location and identity
format lets the labels travel with the data without making any vendor or
organization's taxonomy part of MCP. It also lets a label's meaning change
without making the identity carried on the wire stale.

This is a candidate answer to the label namespace question in
[SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913)
and the request in [MCP issue #711](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/711)
for a consistent way to exchange organization-defined vocabularies. Unlike
[`data-class.v1`](../data-class/index.md), which suggests a shared classification
level and optional tags, this scheme carries one authority-scoped identity.
The host interprets it through a configured resolver, not a policy URL sent
by the producer. This makes the scheme particularly useful within an
organization while keeping cross-organization flows conservative (see the
[trust model](../../docs/trust-model.md)).

## Specification

### Payload

The value under `schemes["label.authority.v1"]` is an inline JSON object with
two required string fields:

```json
{
  "authority": "com.example.labels",
  "label": "org-42:confidential"
}
```

| Field | Meaning |
| :--- | :--- |
| `authority` | Open identifier for the labelling system, not an enum. It MUST be a valid [RFC 3986 URI scheme name](https://www.rfc-editor.org/rfc/rfc3986#section-3.1) in reverse-DNS form and SHOULD be under a domain controlled by the authority's operator, following the [RFC 7595 convention for private URI schemes](https://www.rfc-editor.org/rfc/rfc7595#section-3.8). It is an identifier, not a URL to fetch. |
| `label` | Opaque, non-empty identifier for one label. It MUST identify the label unambiguously within the authority, including any organization or tenant scope the authority needs. Consumers MUST NOT infer meaning from its form. |

The payload carries no display name, sensitivity rank, colour, access rights,
or key material. Resolution determines the authority's current definition.
Protection such as encryption is independent of this scheme.

### Attachment and combination

Each result or content item can carry at most one `label.authority.v1` entry.
Use a result-level entry for a label that applies to the whole result and
item-level entries for differently labelled content. When both apply to an
item, consider both; an item-level label does not override the result-level
label.

The same combination rule applies at either level and across results, including
when deriving a new result: combine labels only if their authority defines a
combination for those labels in that scope. There is no protocol-defined numeric
ordering. When no combination is defined or can be determined, keep the labels
separate where possible, for example on distinct content blocks, and treat
the combined context as sensitive. If a producer cannot split the content or
determine a combined label, it omits the authority label for that aggregate
instead of choosing an arbitrary one.

### Resolution and fallback

1. The host identifies the resolver it has configured for `authority`.
2. Using its own credentials, the host resolves `label` against the current
   policy only if it is permitted to resolve that label in the identified
   scope. It MUST NOT dereference either field as a producer-selected URL or
   use another authority's resolver.
3. The host applies local handling policy using the resolved definition and
   the trust it places in the label's assignment. Resolution explains what
   the label means; it does not prove that the label belongs on the content.

A host MAY cache a definition for a bounded time. It SHOULD NOT treat a cached
definition as a standing grant and MUST NOT write resolved properties back
into the scheme payload.

If resolution is unavailable (for example no resolver, no permission, or an
unreachable authority), a consumer of this scheme MUST treat the labelled
content as sensitive and apply its configured restrictive or fail-closed
policy. A missing label means **no claim**, not public, unclassified, or
permitted. A client that does not understand the scheme ignores it as required
by `data-labels`.

To give clients that only understand [`basic.v1`](../basic/index.md) a
conservative signal, producers SHOULD emit `basic.v1` with `sensitive: true`
alongside an authority label, subject to the extension's capability
negotiation rules. This also applies to an aggregate whose authority label
had to be omitted because its labels could not be combined. Even a label
named "Public" is not a public claim this scheme makes on the wire.
`basic.v1` remains independent; a resolved authority label does not cancel
its flag or any other scheme's signal.

### Example

A search tool returns two items from the same organization:

```json
{
  "content": [
    {
      "type": "text",
      "text": "Q3 roadmap",
      "_meta": {
        "io.modelcontextprotocol/data-labels": {
          "schemes": {
            "label.authority.v1": {
              "authority": "com.example.labels",
              "label": "org-42:confidential"
            },
            "basic.v1": { "sensitive": true }
          }
        }
      }
    },
    {
      "type": "text",
      "text": "Office opening hours",
      "_meta": {
        "io.modelcontextprotocol/data-labels": {
          "schemes": {
            "label.authority.v1": {
              "authority": "com.example.labels",
              "label": "org-42:public"
            },
            "basic.v1": { "sensitive": true }
          }
        }
      }
    }
  ]
}
```

Without a resolver, a host that understands the authority scheme treats both
items as sensitive. A host that understands only `basic.v1` still sees both
coarse flags. A host with an authorized resolver can distinguish the labels
when applying local policy, provided it trusts their assignment. See also
the [worked multi-scheme example](../../examples/data-labels/result-authority-labels.json).

## Security considerations

- **Assignment is a producer claim.** A producer can attach a label that
  understates sensitivity. A host SHOULD only use a resolved label to permit
  less restrictive handling when it trusts the producer to attach labels for
  that authority or can independently confirm the source item's label. Even
  then, the label is not an access grant. A separate signed attestation could
  provide assignment evidence (see [SEP-2787](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2787)).
- **Resolution uses host credentials.** The host MUST bind an authority name
  to a resolver through local configuration and MUST NOT disclose resolved
  properties or resolver outcomes to the producer as part of this scheme.
  The host MAY limit resolution attempts per result and treat the rest as
  unresolved rather than retrying indefinitely.
- **Identifiers are visible.** A label identifier may disclose an organization
  or let observers correlate items. A producer MUST NOT emit a confidential
  identifier. The scheme does not protect the content or its metadata.

## Example authorities (non-normative)

| Labelling system | `authority` | Illustrative `label` |
| :--- | :--- | :--- |
| Google Workspace Drive labels | `com.google.drive.labels` | `<customerId>:<labelId>:<fieldId>:<choiceId>` |
| Atlassian data classification | `com.atlassian.classification` | `<orgId>:<levelUuid>` |
| Microsoft Purview sensitivity labels | `com.microsoft.purview` | `<tenantId>:<labelGuid>` |

- **Google Workspace Drive:** The [Drive Labels API](https://developers.google.com/workspace/drive/labels/reference/rest/v2/labels)
  defines labels per Workspace customer. A sensitivity level can be a choice
  on a selection field, so the example includes the customer, label, field,
  and choice. An authorized resolver can look up the label in the Drive API.
  Drive does not define a universal sensitivity order or combination for
  choices; use the organization's policy.
- **Atlassian:** [Classification levels](https://developer.atlassian.com/cloud/admin/cookbook-classifications/)
  are defined per organization and shared across Jira and Confluence.
  The producer pairs the level UUID with the organization ID. The
  [Atlassian sensitivity scale](https://developer.atlassian.com/cloud/admin/dlp/rest/intro/)
  ranks 1 as most sensitive, unlike Purview's higher-is-more-sensitive
  priority. Clients must not infer rank from the wire value.
- **Microsoft Purview:** The issuing Microsoft Entra tenant ID scopes
  the sensitivity label GUID, as in [MIP metadata](https://learn.microsoft.com/en-us/information-protection/develop/concept-mip-metadata).
  An authorized resolver can use a configured tenant label catalog. Purview
  can also apply encryption that travels with the content independently.
  [Issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16)
  discusses what a dedicated Purview profile would need; the example here
  does not specify that profile.

## Producer and consumer

- **Candidate producer:** An MCP server fronting Google Drive, Jira, or
  Confluence that can obtain an item's scoped label from the source API.
- **Candidate consumer:** A host policy engine or optional client interceptor
  that reads `label.authority.v1` and dispatches to configured resolvers.
  The [earlier trust-annotations reference implementation](https://github.com/kapil8811/mcp-trust-annotations)
  would need to adopt the `data-labels` envelope and this scheme to consume it.
- **Shipping near-matches:** [Fabric IQ MCP](https://learn.microsoft.com/en-us/fabric/iq/connectors/fabric-iq-mcp)
  exposes Purview label GUIDs in content-block metadata located through per-tool
  response semantics. The [Foundry IQ knowledge-base endpoint](https://learn.microsoft.com/en-us/azure/search/agentic-retrieval-how-to-retrieve#inspect-sensitivity-label-metadata-in-the-response-preview)
  returns per-reference and response-level sensitivity fields in the result body.
  Neither convention uses this scheme's generic authority and tenant-scoped
  label pair. [Microsoft 365 Copilot](https://learn.microsoft.com/en-us/copilot/plan/architecture-data-protection-auditing)
  and [Copilot Cowork](https://learn.microsoft.com/en-us/purview/ai-copilot-cowork)
  illustrate display and inheritance of Purview labels, not implementation of
  this scheme.

## Relationship to other schemes

Other schemes can coexist under `schemes`. A resolved authority label may
describe a reader set analogous to [`ifc.fides.v1`](../ifc-fides/index.md),
but implies no integrity claim. `data-class.v1` can independently describe
regulatory scope. A [lineage scheme](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/12)
could reference an ancestor's authority-label identity without embedding its
resolved policy. [Retention and erasure](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/6)
are out of scope.

## Open questions

- If an item has multiple labels that cannot be split or combined, is omitting
  the authority label and emitting the coarse flag sufficient, or is a
  distinct scheme for a list needed?
- What should a producer report if it cannot extract a source label, beyond
  omitting the scheme entry and making no claim?

## Changelog

- **2026-12-09** — Initial draft skeleton.
- **2026-12-18** — Adapted the proposal to the inline `data-labels` scheme
  format, replacing the earlier `trust-annotations` evidence reference.
