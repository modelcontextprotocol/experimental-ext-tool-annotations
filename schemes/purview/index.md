---
title: Microsoft Purview sensitivity labels (data-labelling scheme)
---

> **Experimental draft.** Optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension, not a
> separate extension. See [issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16).

**Scheme identifier:** `label.purview.v1`

This draft follows the [authority-issued labels pattern](../authority-labels/index.md).
It lets an MCP server identify the Purview sensitivity label on the content it
returns, from any Purview-labelled source (for example SharePoint, OneDrive,
or Fabric), so a receiving host can apply its own handling policy.

## Identity and payload

The value under `schemes["label.purview.v1"]` is an object
describing one label or explicitly reporting that no label is assigned:

```json
{
  "labelId": "11111111-1111-4111-8111-111111111111",
  "tenantId": "22222222-2222-4222-8222-222222222222"
}
```

| Field | Type | Meaning |
| :--- | :--- | :--- |
| `labelId` | GUID string or JSON `null`, required | The sensitivity label identifier, or `null` when the producer has confirmed that the source has no Purview label. The string `"null"` is not valid. |
| `tenantId` | GUID string, required | The tenant whose label applies: the tenant of the identity through which the service accessed the content. Labels issued by other tenants are foreign to that service and are not reported. |

The value carries only what is needed to resolve the label with Purview, and
consumers always resolve it. Display names, parent labels, priority, and
other properties come from the tenant's label catalog at resolution time,
not from the wire. (Other authority schemes may choose to carry more; see the
[authority-issued labels pattern](../authority-labels/index.md).)

Use the native tenant's `sensitivityLabelId` and `tenantId` from [Microsoft Graph v1.0 `driveItem: extractSensitivityLabels`](https://learn.microsoft.com/en-us/graph/api/driveitem-extractsensitivitylabels?view=graph-rest-1.0),
or the label GUID and `SiteId` in [Microsoft Information Protection metadata](https://learn.microsoft.com/en-us/information-protection/develop/concept-mip-metadata).
Do not substitute a name, parent label, or label group for the pair.

## Resolution and authorization

A host resolves the pair against the label catalog of `tenantId`, using its
own credentials in that tenant or a policy mapping configured by that
tenant's administrators. A customer can change a label's meaning at its
source, so the host should use the current definition at decision time
rather than treat an earlier definition as a standing decision. A host that
cannot resolve the label (for example, it has no access to that tenant's
catalog) MUST NOT treat the content as public; it rejects the content or
applies restrictive local policy. Hosts should rely on labels only from
servers they have configured as trusted for that tenant. The label is a
source claim, not an access grant or a
replacement for Purview encryption, usage rights, or policy enforcement.
For example, the host can block, redact, or route an excerpt under local
policy before sending it to a model or another tool, or storing it in a log.

This scheme does not encrypt or decrypt data, establish that a receiving agent
can handle a label correctly, or by itself guarantee proper handling of
sensitive content. Emitters that need that assurance SHOULD use separate
authorization that releases sensitive content only to specifically trusted
agents or harnesses, even if other clients advertise `label.purview.v1`.

Before returning text from protected content, the emitter must enforce the
applicable policy and check the current requester's
[`EXTRACT` usage right](https://learn.microsoft.com/en-us/purview/rights-management-usage-rights)
when the protection requires it. Being able to open or view a file does not
by itself authorize extraction. Never pass through encrypted file bytes.

## Label discovery and tool errors

- **Unlabeled:** Emit `labelId: null` with the source tenant ID only when
  Purview reports that the source has no label. `null` is not a public label
  or permission to release content.
- **Content cannot be returned:** When extraction is disallowed or the server
  cannot establish rights or decrypt the content (for example, the requester
  lacks the `EXTRACT` right or other usage rights, or the file uses
  [Double Key Encryption](https://learn.microsoft.com/en-us/purview/double-key-encryption)),
  return an MCP tool error (`isError: true`). The scheme has no field for
  withholding reasons.
- **Label discovery fails or is unsupported:** Return an MCP tool error.

As the [authority-issued labels pattern](../authority-labels/index.md)
recommends, a valid value (a GUID or `null`, with a tenant ID) means the
producer checked for a label. A consumer that needs to know whether content
has a label, and which one, can treat a missing or malformed value as a
failure to label and reject the content. Producers should fail the request
rather than return content they could not label, as
[Fabric IQ MCP does](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16#issuecomment-7848635869).

## Attachment

Use result metadata only for a label that applies to the whole result. Use
content-block metadata for excerpts from differently labelled sources. Where
both result and block labels apply, evaluate both; the block does not override
the result label.

Each item has one label, or none. A user accesses content through an identity
in one tenant, and the service applies that tenant's (native) label and
ignores labels from other tenants. A file may still carry labels from
other tenants, and Graph can return them, but the producer reports only the
native one. If the native tenant has no label on the item, emit `labelId: null`.

## Fallback through generic schemes

Where the source policy maps faithfully to a generic scheme, producers SHOULD
emit that scheme alongside the Purview label, subject to capability
negotiation. For example, [`ifc.fides.v1`](../ifc-fides/index.md) can express
confidentiality or [`basic.v1`](../basic/index.md) can carry a coarse
`sensitive` flag. These signals can help hosts that cannot resolve Purview
labels, but cannot replace current tenant policy or establish that a missing
or unresolved Purview label is safe. Neither generic scheme is required as
part of the Purview payload.

See the [worked per-block example](../../examples/data-labels/result-purview-labels.json).
