# SEP-TBD: Runtime Annotations

- **Status**: Draft
- **Type**: Extensions Track
- **Created**: 2026-12-21
- **Author(s)**: Sam Morrow (@SamMorrowDrums)
- **Sponsor**: None
- **PR**: TBD (not yet filed upstream)

## Abstract

This SEP proposes `io.modelcontextprotocol/runtime-annotations` as an
official, optional MCP extension for resolving annotations before a tool
call. A client submits the intended arguments through `tools/resolve` and
receives call-specific core `ToolAnnotations`, plus resolved Primitive
Annotations values for negotiated schemes where available.

## Motivation

Static hints cannot distinguish a read from a write when the same tool can
do either depending on its arguments. A single conservative hint can cause
unnecessary confirmations, while splitting every action into its own tool
inflates discovery. MCP also lacks an endorsed place to experiment with
call-specific annotations and industry-specific schemes outside the core
specification, making it hard for implementers to converge.

## Specification

The [extension specification under review in PR #9](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/blob/sammorrowdrums-tool-resolution-extension/specification/draft/tool-resolution.mdx)
is the intended normative wire specification, subject to the revisions in
[PR #9](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/9).
The extension identifier is `io.modelcontextprotocol/runtime-annotations`;
PR #9 still uses the earlier Tool Resolution name and file path until it is
renamed.

In the proposed shape, `tools/resolve` is a negotiated, non-executing
operation. It takes the selected tool and intended arguments and returns a
metadata-only result. The result carries classic `ToolAnnotations` resolved
for those arguments and may carry resolved Primitive Annotations values only
for schemes negotiated by the client and server. It cannot change the
selected tool's identity or schemas. Primitive Annotations is optional for
resolving classic hints.

The [Tool Annotations Interest Group](https://modelcontextprotocol.io/community/tool-annotations/charter)
is the proposed responsible group, with its current facilitators Sam Morrow
and Robert Reichel proposed as extension maintainers, subject to appointment
under [SEP-2133](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2133-extensions.md#creation).

## Rationale

The [incubation repository](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations)
adapts the pre-flight approach from [SEP-1862](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1862).
[SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913),
now closed and
[pointing to this repository](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913#issuecomment-7915991285),
proposed using tool resolution for pre-execution annotation refinement.
An extension can test it without adding a method to core. Returning metadata
instead of a replacement tool keeps discovery authoritative for the
definition. The [scheme catalog](../schemes/index.md#primitive-annotation-schemes-definitions)
lists experimental schemes; MCP mandates none, and any can be proposed
separately for standardization.

## Backward Compatibility

Clients that do not negotiate or use resolution can still use `tools/list`
and `tools/call` with the static annotations. If resolution is unavailable,
the client can use the conservative static hints. Invalid arguments are not
a fallback case: a client must not proceed with those arguments unchanged.

## Security Implications

Resolution discloses the proposed arguments to the server even if the user
subsequently declines the call. It must not execute the tool or trigger its
side effects. The response is a server claim for the submitted arguments, not
an authorization or a guarantee about later execution. Clients should apply
local policy and not reuse hints for changed arguments; server state can
also change between resolution and execution.

## Reference Implementation

[PR #9](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/9)
contains the in-progress TypeScript reference implementation, fixtures,
schema, and tests. The prototype is being updated to match the proposed
scheme behavior. An implementation in an official MCP SDK is still required
before Extensions Track review.

## Acknowledgments

This draft builds on SEP-1862 and the Tool Annotations Interest Group's
review of pre-flight checks and the boundary between static and resolved hints.
