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
  hints, not identifiers or authorization signals.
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
- **Separate label discovery from release.** Distinguish an authoritative
  unlabeled result, a known label on withheld content, and extraction that
  failed or was unsupported. Absence of a scheme entry cannot make those
  distinctions by itself.
- **Carry decisions, not static rights.** Usage rights depend on the requester
  and request. The server applies the applicable policy before disclosing
  content. If it reports a decision, the decision is for that request, not
  an entitlement a consumer can replay or apply to other content.
- **Keep scope and combination explicit.** Put labels on content items when
  sources differ, and at result level only when the label applies to the whole
  result. Do not rank or collapse labels from different authorities unless
  trusted policy explicitly defines how.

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
2. How is the identity resolved, and what happens for missing, foreign,
   unresolved, or untrusted assignments? Which properties map to generic
   schemes as a fallback?
3. How does the producer distinguish unlabeled content, withheld content, and
   failed or unsupported extraction?
4. Who checks usage rights for the current requester, and what decision, if
   any, may be disclosed without releasing protected content? What separate
   authorization limits which agents or harnesses may receive it?
5. Where does a label attach, and how are multiple labels, mixed sources, and
   result-level and item-level labels handled?
