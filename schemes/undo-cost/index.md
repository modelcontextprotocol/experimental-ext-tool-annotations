---
title: Undo and cost (illustrative scheme)
---

`undo-cost.v1` is an experimental example for
[Primitive Annotations](../../specification/draft/primitive-annotations.mdx),
not an adopted scheme. It illustrates the wire placement of
[@murthy-g](https://github.com/murthy-g)'s
[undo and cost proposal (PR #11)](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/11).
That proposal remains the source for field semantics and host behavior.

The value is an object on a tool definition. Optional `undo` describes how a
consequential call can be reversed, for example by naming a tool, a time window
in seconds, and JSON Pointers into the original call's `structuredContent` for
the reversal arguments. Optional `cost` describes the currency and typical
charge per call, with `max` only when there is a known upper bound.
