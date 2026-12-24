---
title: Microsoft Purview sensitivity labels (data-labelling scheme)
---

> Optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension, not a
> separate extension. It is a community proposal, not a Microsoft
> specification or commitment, and is not endorsed by the Microsoft Purview or
> Microsoft 365 Copilot teams. See [issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16).

**Scheme identifier:** `label.purview.v1`

This scheme follows the [authority-issued labels pattern](../authority-labels/index.md).
It lets an MCP server identify the Purview sensitivity label on the customer
content it returns, so a receiving host can apply its own handling policy.

**Customer content** is any content a server returns that Purview can label:
for example data from a Fabric artifact, an Office document, or a OneDrive or
SharePoint file. One result may contain customer content from several
sources, in one or more content blocks.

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
| `labelId` | GUID string or JSON `null`, required | The sensitivity label identifier, or `null` when Purview reports that the customer content has no label. The string `"null"` is not valid. |
| `tenantId` | GUID string, required | The tenant whose label applies: the tenant of the identity through which the service accessed the customer content. Labels issued by other tenants are foreign to that service and are not reported. |

The value carries only what is needed to resolve the label with Purview, and
consumers always resolve it. Display names, parent labels, priority, and
other properties come from the tenant's label catalog at resolution time,
not from the wire. (Other authority schemes may choose to carry more; see the
[authority-issued labels pattern](../authority-labels/index.md).)

Take the native tenant's label from the source system, for example the
`sensitivityLabelId` and `tenantId` from [Microsoft Graph v1.0 `driveItem: extractSensitivityLabels`](https://learn.microsoft.com/en-us/graph/api/driveitem-extractsensitivitylabels?view=graph-rest-1.0)
for files, or the label GUID and `SiteId` in [Microsoft Information Protection metadata](https://learn.microsoft.com/en-us/information-protection/develop/concept-mip-metadata).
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
For example, the host can block, redact, or route customer content under local
policy before sending it to a model or another tool, or storing it in a log.

This scheme does not encrypt or decrypt data, establish that a receiving agent
can handle a label correctly, or by itself guarantee proper handling of
sensitive content. Emitters that need that assurance SHOULD use separate
authorization that releases sensitive content only to specifically trusted
agents or harnesses, even if other clients advertise `label.purview.v1`.

Before returning protected customer content, the emitter must enforce the
applicable policy and check the current requester's
[`EXTRACT` usage right](https://learn.microsoft.com/en-us/purview/rights-management-usage-rights)
when the protection requires it. Being able to open or view the content does
not by itself authorize extraction. Never pass through encrypted bytes.

## Label discovery and tool errors

- **Unlabeled:** Emit `labelId: null` with the tenant ID only when Purview
  reports that the customer content has no label. `null` is not a public
  label or permission to release content.
- **Content cannot be returned:** When extraction is disallowed or the server
  cannot establish rights or decrypt the content (for example, the requester
  lacks the `EXTRACT` right or other usage rights, or the content uses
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

## Attachment and the most sensitive label

Attach a label to the content block holding that customer content, or to the
result when all of the result's customer content has the same label. A user
accesses customer content through an identity in one tenant, and the service
applies that tenant's (native) label and ignores labels from other tenants.
Customer content may still carry labels from other tenants (Graph can return
them for a file), but the producer reports only the native one. If the native
tenant has no label on the customer content, emit `labelId: null`.

Purview orders a tenant's labels by
[priority](https://learn.microsoft.com/en-us/purview/sensitivity-labels#label-priority-order-matters),
where a higher priority is more sensitive. When customer content with
different labels is combined (for example result-level and block-level
labels, several blocks in one result, or several results in one
conversation), the host resolves each label's priority from the tenant's
catalog and applies the **most sensitive** label to the combined content and
the conversation. Content generated from it inherits that label, as
[Microsoft 365 Copilot does](https://learn.microsoft.com/en-us/copilot/microsoft-365/microsoft-365-copilot-architecture-data-protection-auditing).
A label always outranks `null`. A label the host cannot resolve cannot be
ranked; the host rejects the content or applies restrictive local policy, as
above.

## Relationship to generic schemes

Purview labels do not map faithfully to generic schemes such as
[`ifc.fides.v1`](../ifc-fides/index.md) or [`basic.v1`](../basic/index.md):
a label's meaning is tenant-defined and can change. Producers MUST NOT derive
generic labels from a Purview label, and hosts MUST NOT treat a generic label
as a substitute for resolving the Purview label. A producer MAY still emit
generic schemes from its own independent knowledge of the content; those are
separate claims.

See the [worked per-block example](../../examples/data-labels/result-purview-labels.json).
