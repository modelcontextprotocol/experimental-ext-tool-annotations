---
title: Authority-issued labels (design pattern)
---

This is a non-wire design pattern for authors of
[`data-labels`](../../specification/draft/data-labels.mdx) schemes. It has no
identifier, payload, or capability to negotiate. A concrete scheme such as
[`label.purview.v1`](../purview/index.md) follows the pattern without inheriting
any wire fields.

An organization may already have a labelling system of record. Carry a stable
identity for its label without making its taxonomy part of MCP or copying
mutable policy onto the wire.

- **Identify the authority and label together.** Include any organization or
  tenant scope needed to make the identity unambiguous. Names are display
  hints, not identifiers or authorization signals. If consumers are expected
  to always resolve the label, carry only the identity needed to resolve it;
  other properties come from the authority. A scheme whose consumers may act
  without resolving can carry more.
- **Resolve locally against trusted policy.** Bind identities to a trusted
  catalog or policy mapping configured by the host, not a URL chosen by the
  producer. A label assignment is a source claim, not an access grant. A
  resolved definition tells the host what the label means, not whether it was
  correctly assigned. A missing, foreign, or unresolved label is never
  evidence that content is public. Each authority scheme defines how its
  consumers resolve labels into handling decisions. Where customers can
  change a label's meaning, resolve against the current source of truth
  rather than treating an earlier definition as a standing decision.
- **Reuse generic schemes where the meaning maps.** Producers SHOULD express
  properties they can translate faithfully in generic schemes such as
  [`basic.v1`](../basic/index.md) or [`ifc.fides.v1`](../ifc-fides/index.md),
  subject to capability negotiation, rather than duplicate those fields in
  the authority scheme. These labels give hosts that cannot resolve the
  authority a fallback. They are not a substitute for the authority's current
  policy, and a fallback does not make an unresolved label public.
- **Make "unlabeled" an explicit, valid value.** A consumer may need to know
  whether content has a label and, if so, which one. Schemes SHOULD let the
  producer state that the authority reports no label (for example a `null`
  label identifier inside an otherwise valid value), so that a valid scheme
  value always means the producer checked with the authority. A missing or
  malformed value then means the producer failed to attach a label, not that
  the content is unlabeled. A consumer that needs this knowledge can reject
  content whose scheme value is missing or invalid. A producer that cannot
  determine the label can instead fail the request rather than return the
  content.
- **Enforce usage rights, and report failures as tool errors.** Usage rights
  depend on the requester and request, so the server enforces them before
  returning content; labels never carry rights. If content cannot be returned
  (for example, the requester lacks rights to it), return an MCP tool error
  rather than a label without content. A label describes content that is
  returned.
- **Keep scope and combination explicit.** Put labels on content blocks when
  the content in a result is labelled differently, and at result level only
  when the label applies to the whole result. Each scheme defines how its
  labels combine (for example, by authority-defined priority). Do not rank or
  collapse labels from different authorities unless trusted policy explicitly
  defines how.
- **Expect several customers.** One result or conversation can contain
  content labelled by different customers of the same authority (for example,
  different organizations or tenants). Each label is scoped to its customer,
  and its meaning and ranking come from that customer's policy. A host may be
  unable to resolve another customer's (foreign) label; treat it as
  unresolved. Do not rank labels from different customers against each other
  unless the authority defines how.

Neither the extension nor this pattern provides encryption or decryption,
establishes that a receiving agent can be trusted to handle a label, or on its
own guarantees that sensitive content is handled correctly. Emitters that need
assurance about downstream handling SHOULD use a separate authorization
scheme that releases sensitive content only to specifically trusted agents or
harnesses. Advertising support for a label scheme is not authorization.

This pattern draws on Matt Leonard's original authority-label proposal
([PR #18](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/18)).

## Checklist for concrete schemes

1. What identifies the label and its issuing authority? Which fields are
   display-only?
2. How is the identity resolved, and what happens for missing, unresolved,
   or untrusted assignments? Which properties map to generic schemes as a
   fallback?
3. What valid value means the authority reports no label, so that a missing
   or malformed value signals a failure to label?
4. Who checks usage rights for the current requester before content is
   returned? What separate authorization limits which agents or harnesses
   may receive it?
5. Where does a label attach (result or content block), and how do labels
   combine when content is combined, including content labelled by
   different customers?
