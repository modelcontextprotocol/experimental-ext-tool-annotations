# data-class.v1 Python example

A small, dependency-free reference for the [`data-class.v1`](../../index.md)
scheme. It is an example, not an SDK.

- `data_class.py`: the `DataClass` label (class, regulatory scopes, labels),
  sensitivity escalation, and helpers that attach and read
  `_meta["io.modelcontextprotocol/data-labels"].schemes["data-class.v1"]`
  (plus `basic.v1`), emitting only the schemes a client declared it reads.
- `example.py`: a server labels three results and a client tracks the session's
  strictest class.
- `test_data_class.py`: focused tests.

```sh
cd schemes/data-class/examples/python
python3 example.py
python3 -m unittest
```

Ported from the SEP-1913 Python reference SDK by
[@kapil8811](https://github.com/kapil8811)
([PR #1](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations/pull/1),
[`kapil8811/mcp-trust-annotations`](https://github.com/kapil8811/mcp-trust-annotations)).
SEP-1913's `none / user / pii / financial / credentials` categories map to
`public / internal / confidential / confidential / restricted`, with the
original category kept as a label. Tool-action metadata (destination, source,
outcomes) from the SDK is out of scope for a data label and was not ported.
