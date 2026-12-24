# SEP-TBD: Primitive Annotations

- **Status**: Draft
- **Type**: Extensions Track
- **Created**: 2026-12-21
- **Author(s)**: Sam Morrow (@SamMorrowDrums)
- **Sponsor**: None
- **PR**: TBD (not yet filed upstream)

## Abstract

This SEP proposes `io.modelcontextprotocol/primitive-annotations` as an
official, optional MCP extension. It gives independent annotation schemes a
shared envelope on tool, resource, resource template, and prompt definitions.

## Motivation

MCP has no endorsed place to experiment with annotations on definitions.
Implementers who need to describe domain-specific behavior, presentation, or
real-world effects must invent private conventions or propose new core
fields. That makes it hard for industries to converge on useful schemes
outside the core specification.

## Specification

The [Primitive Annotations extension specification](../specification/draft/primitive-annotations.mdx)
is the normative wire specification for this proposal. It defines scheme
advertisement through extension capabilities and a namespaced `_meta`
envelope on individual definitions. It does not annotate execution results
or require Data Labels. Definition changes follow the existing list-change rules.

[PR #21](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/21)
is a pending proposal to fold the Action Metadata work into two experimental
schemes, `action.v1` and `data-flow.v1`. Neither is needed to implement the
envelope.

The [Tool Annotations Interest Group](https://modelcontextprotocol.io/community/tool-annotations/charter)
is the proposed responsible group, with its current facilitators Sam Morrow
and Robert Reichel proposed as extension maintainers, subject to appointment
under [SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#creation).

## Rationale

The [incubation repository](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations)
introduced the envelope in [PR #20](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/20).
Earlier history includes
[SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913),
which proposed trust and sensitivity annotations on requests and responses
and is now closed and
[points to this repository](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913#issuecomment-7915991285).
Using an envelope instead of adding fields to core `ToolAnnotations` lets
different schemes coexist and apply to primitives other than tools. The
[scheme catalog](../schemes/index.md#primitive-annotation-schemes-definitions)
lists experimental examples without endorsing them. MCP mandates no scheme;
schemes that demonstrate value can be proposed for standardization separately.

## Backward Compatibility

Core `ToolAnnotations` remain unchanged. Clients that do not support the
extension can ignore the envelope. Supporting clients ignore unknown
schemes without failing the request.

## Security Implications

Annotations are server claims, not verified descriptions, permissions, or
enforcement decisions. Clients should validate recognized scheme values and
apply local policy. Missing, unknown, or conflicting hints must not be
treated as proof that an operation is safe.

## Reference Implementation

The [envelope reader and wire fixtures](../examples/primitive-annotations/),
[JSON Schema](../schema/primitive-annotations.schema.json), and
[tests](../tests/primitive-annotations.test.mjs) are the working incubation
prototype in this repository. An implementation in an official MCP SDK is
still required before Extensions Track review.

## Acknowledgments

Robert Reichel authored [SEP-2061](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2061),
the origin of the Action Metadata work. Thanks to Dom Farolino and Jake
Archibald for the WebMCP annotations example and to
[@murthy-g](https://github.com/murthy-g) for the undo and cost proposal.
