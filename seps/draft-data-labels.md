# SEP-TBD: Data Labels

- **Status**: Draft
- **Type**: Extensions Track
- **Created**: 2026-12-21
- **Author(s)**: Sam Morrow (@SamMorrowDrums)
- **Sponsor**: None
- **PR**: TBD (not yet filed upstream)

## Abstract

This SEP proposes `io.modelcontextprotocol/data-labels` as an official,
optional MCP extension. It provides a shared envelope for independent
labelling schemes on response results and their content items, without
prescribing the meaning of any label.

## Motivation

MCP has no endorsed place to experiment with data labelling schemes. Industries
that need to express classification, provenance, or other domain-specific
claims have no common wire format to converge on outside the core
specification. An optional envelope lets implementers test and compare
schemes without first agreeing on one taxonomy.

## Specification

The [Data Labels extension specification](../specification/draft/data-labels.mdx)
is the normative wire specification for this proposal. It defines scheme
advertisement through extension capabilities and a namespaced `_meta`
envelope on results and individual content items. This extension labels what a
request returned, not the definitions of tools or other primitives.

The [Tool Annotations Interest Group](https://modelcontextprotocol.io/community/tool-annotations/charter)
is the proposed responsible group, with its current facilitators Sam Morrow
and Robert Reichel proposed as extension maintainers, subject to appointment
under [SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#creation).

## Rationale

The [incubation repository](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations)
carries forward the response-labelling work from [SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913),
which is now closed and
[points to this repository](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913#issuecomment-7915991285).
Putting a fixed taxonomy in core would make experiments in one domain depend
on changes to the protocol for everyone. The [scheme catalog](../schemes/index.md#data-label-schemes-responses)
lists experimental examples for coordination, not endorsement. MCP mandates
none of them. A scheme can be proposed separately for standardization if
interoperability experience justifies it.

## Backward Compatibility

The extension adds optional metadata without changing core response content
or schema validation. Clients that do not implement it can ignore the
envelope; clients that implement it ignore unknown schemes.

## Security Implications

Labels are producer claims, not evidence of trust, authorization, safety, or
compliance. Missing and unknown labels must not be interpreted as assurances.
Clients should validate recognized scheme values before use and make policy
decisions independently. Labels and evidence references can themselves expose
sensitive information.

## Reference Implementation

The [envelope reader and wire fixtures](../examples/data-labels/),
[JSON Schema](../schema/data-labels.schema.json), and [tests](../tests/data-labels.test.mjs)
are the working incubation prototype in this repository. An implementation
in an official MCP SDK is still required before Extensions Track review.

## Acknowledgments

Robert Reichel co-authored SEP-1913. Thanks to [@localden](https://github.com/localden)
for the narrowing guidance, [@Rul1an](https://github.com/Rul1an) for
canonicalization review, and [@kapil8811](https://github.com/kapil8811) for
the earlier Trust Annotations reference SDK. The
[scheme catalog](../schemes/index.md#data-label-schemes-responses) credits
individual scheme contributors.
