---
title: Microsoft Purview sensitivity labels (data-labelling scheme)
---

> **Experimental draft.** Optional scheme for the
> [`data-labels`](../../specification/draft/data-labels.mdx) extension, not a
> separate extension. See [issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16).

**Scheme identifier:** `label.purview.v1`

This draft follows the [authority-issued labels pattern](../authority-labels/index.md).
It lets an MCP server identify the Purview sensitivity label on a SharePoint
or OneDrive source so a receiving host can apply its own handling policy.

## Identity and payload

The candidate inline value under `schemes["label.purview.v1"]` is an object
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
| `tenantId` | GUID string, required | For a label, its one issuing tenant, which may differ from the file's hosting tenant or the caller's tenant. When `labelId` is `null`, the tenant whose source was checked for a label; there is no issuing tenant in that case. |
| `displayName` | string, optional | Display hint only, when available and permitted to be shared. Not part of identity, policy, or authorization. |
| `parentLabelId` | GUID string, optional | Display hierarchy hint for an assigned label, only when supplied by the issuing tenant's catalog and permitted to be shared. Not part of identity or authorization. |
| `contentWithheld` | string, optional | Candidate reason why the server withheld source content for this request. Illustrative reasons are `no-extract-right`, `double-key-encryption`, and `no-usage-rights`. |

Use the `sensitivityLabelId` and `tenantId` from [Microsoft Graph v1.0 `driveItem: extractSensitivityLabels`](https://learn.microsoft.com/en-us/graph/api/driveitem-extractsensitivitylabels?view=graph-rest-1.0),
or the label GUID and `SiteId` in [Microsoft Information Protection metadata](https://learn.microsoft.com/en-us/information-protection/develop/concept-mip-metadata).
Do not substitute a name, parent label, or label group for the pair.
Do not include `displayName` or `parentLabelId` when `labelId` is `null`.
Purview is replacing parent labels with [label groups](https://learn.microsoft.com/en-us/purview/sensitivity-labels);
neither is an authorization signal.

## Resolution and authorization

A host resolves the pair through a trusted tenant catalog or configured
policy mapping. A customer can change a label's meaning at its source, so the
host should use the current definition at decision time rather than treat
an earlier definition as a standing decision. It should also consider whether
it trusts the producer's assignment. A missing, foreign, unresolved,
or untrusted label is not public; apply local restrictive policy when the
label cannot be used. The label is a source claim, not an access grant or a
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
by itself authorize extraction. If extraction is disallowed or the server
cannot establish rights or decrypt the content (including
[Double Key Encryption](https://learn.microsoft.com/en-us/purview/double-key-encryption)),
withhold the text; do not pass through encrypted file bytes. A withholding
reason is a server decision for the request, not a rights list or a grant.
Its absence does not prove that extraction was authorized.

## Label discovery and withholding

- **Known label, content withheld:** If policy permits disclosing the label
  and reason, emit the pair with `contentWithheld`, without source content.
  A result or block can carry a withholding notice instead of the source.
- **Confirmed unlabeled:** Emit `labelId: null` with the known source
  tenant ID when reporting a confirmed absence. Do not infer this state from
  an access denial, failed call, missing metadata, or an omitted scheme entry.
  An explicit `null` is a claim of no assigned label, not a public label or
  permission to release content.
- **Failed or unsupported discovery:** Do not invent a pair or report the
  source as unlabeled. Surface the failure or unsupported outcome separately
  through the tool's result or error contract. For example, Graph documents a
  `fileDoubleKeyEncrypted` error; emit a label for such a file only if an
  identity is independently available and may be disclosed. Do not infer the
  extraction outcome from an omitted scheme entry.

Consumers should reject a malformed scheme value (including a missing
`labelId` or `tenantId`) as invalid rather than treat it as confirmed unlabeled.
A deployment that requires valid, assigned labels on all outgoing content
can fail the entire request instead of returning unlabeled content, as
[described for Fabric IQ MCP in issue #16](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/issues/16#issuecomment-7848635869).
A client that knows this requirement from local configuration can also reject
content when the expected label is missing, invalid, or explicitly null.
The `data-labels` capability advertises support, not a promise that every
response will carry an assigned label.

## Attachment and multiple labels

Use result metadata only for a label that applies to the whole result. Use
content-block metadata for excerpts from differently labelled sources. Where
both result and block labels apply, evaluate both; the block does not override
the result label. Do not choose a highest priority across tenant catalogs or
pretend that an excerpt from several sources has one source label.

Graph can return multiple labels, including labels from different tenants.
This candidate object cannot represent multiple labels on the same item. Use
separate blocks for separate sources; if multiple labels still apply to one
item, do not silently select one. Omit the ambiguous entry and apply
restrictive local policy. An encoding that preserves all identities is open.

## Fallback through generic schemes

Where the source policy maps faithfully to a generic scheme, producers SHOULD
emit that scheme alongside the Purview label, subject to capability
negotiation. For example, [`ifc.fides.v1`](../ifc-fides/index.md) can express
confidentiality or [`basic.v1`](../basic/index.md) can carry a coarse
`sensitive` flag. These signals can help hosts that cannot resolve Purview
labels, but cannot replace current tenant policy or establish that a missing
or unresolved Purview label is safe. Neither generic scheme is required as
part of the Purview payload.

## Open questions

- Test a Graph-backed emitter against encrypted, DKE, and foreign-tenant
  documents. Beyond documented Graph errors, the conditions under which
  label discovery succeeds independently of content extraction are untested.
- Should one item carry a list of labels, and how should a mixed or derived
  result preserve the scopes of those labels?
- Which withholding reasons can be shared safely, and how should tools report
  failed or unsupported discovery in a machine-readable way when no label
  identity can be established?

See the [worked per-block example](../../examples/data-labels/result-purview-labels.json).
