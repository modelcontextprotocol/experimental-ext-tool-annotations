import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

import { Ajv2020 } from "ajv/dist/2020.js";

import {
  declaredSchemes,
  readLabels,
  schemesToEmit,
  withLabels,
} from "../examples/data-labels/read-labels.mjs";

const load = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

const schema = await load("../schema/data-labels.schema.json");
const ajv = new Ajv2020({ strict: true });
ajv.addSchema(schema);
const validator = (def) => ajv.getSchema(`${schema.$id}#/$defs/${def}`);

const ex = (name) => load(`../examples/data-labels/${name}`);
const server = (await ex("server-capabilities.json")).capabilities;
const clientMulti = (await ex("client-capabilities-multi.json")).capabilities;
const clientNone = (await ex("client-capabilities-none.json")).capabilities;
const multi = await ex("result-multi-scheme.json");
const block = await ex("result-block-level.json");

test("every example conforms to the schema", async () => {
  const files = await readdir(
    new URL("../examples/data-labels/", import.meta.url),
  );
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    const def = file.includes("capabilities") ? "Capabilities" : "Result";
    const validate = validator(def);
    const value = await ex(file);
    assert.equal(
      validate(value.capabilities ?? value),
      true,
      `${file}: ${ajv.errorsText(validate.errors)}`,
    );
  }
});

test("schema rejects malformed envelopes", () => {
  const labels = validator("Labels");
  assert.equal(labels({}), false, "missing schemes");
  assert.equal(labels({ schemes: { "bad id": {} } }), false, "bad scheme id");
  const cap = validator("Capability");
  assert.equal(cap({ schemes: ["a.v1", "a.v1"] }), false, "duplicate scheme");
});

test("scheme values are opaque to the envelope", () => {
  const labels = validator("Labels");
  for (const value of [true, 3, "x", null, [1, 2], { any: { nested: 1 } }]) {
    assert.equal(labels({ schemes: { "com.example.v1": value } }), true);
  }
});

test("server emits only the schemes the client reads", () => {
  const offered = declaredSchemes(server);
  assert.deepEqual(schemesToEmit(offered, clientMulti), [
    "basic.v1",
    "ifc.fides.v1",
  ]);
  assert.deepEqual(schemesToEmit(offered, clientNone), []);

  const all = multi._meta["io.modelcontextprotocol/data-labels"].schemes;
  const meta = withLabels(
    { "com.example/request-id": "r-123" },
    all,
    schemesToEmit(offered, clientMulti),
  );
  assert.deepEqual(
    Object.keys(meta["io.modelcontextprotocol/data-labels"].schemes),
    ["basic.v1", "ifc.fides.v1"],
  );
  assert.equal(meta["com.example/request-id"], "r-123");

  const none = withLabels(
    { "com.example/request-id": "r-123" },
    all,
    schemesToEmit(offered, clientNone),
  );
  assert.deepEqual(none, { "com.example/request-id": "r-123" });
});

test("multi-scheme result: each client sees exactly the schemes it reads", () => {
  const before = structuredClone(multi);
  const all = multi._meta["io.modelcontextprotocol/data-labels"].schemes;

  assert.deepEqual(
    readLabels(multi, ["basic.v1", "ifc.fides.v1", "data-class.v1"]).result,
    all,
  );
  assert.deepEqual(readLabels(multi, declaredSchemes(clientMulti)).result, {
    "basic.v1": all["basic.v1"],
    "ifc.fides.v1": all["ifc.fides.v1"],
  });
  assert.deepEqual(readLabels(multi, ["data-class.v1"]).result, {
    "data-class.v1": all["data-class.v1"],
  });
  assert.deepEqual(readLabels(multi, ["com.example.unknown.v1"]).result, {});

  assert.deepEqual(multi, before, "reading never mutates the result");
  assert.equal(multi._meta["com.example/request-id"], "r-123");
});

test("client with no label support ignores labels and keeps content", () => {
  const before = structuredClone(multi);
  const seen = readLabels(multi, declaredSchemes(clientNone));
  assert.deepEqual(seen, { result: {}, items: [{}] });
  assert.deepEqual(multi, before);
});

test("block-level labels are read per item, independently of result level", () => {
  assert.deepEqual(readLabels(block, ["basic.v1", "ifc.fides.v1"]), {
    result: { "basic.v1": { sensitive: true, untrusted: true } },
    items: [
      {},
      {
        "ifc.fides.v1": { integrity: "untrusted", confidentiality: "public" },
      },
    ],
  });
  assert.deepEqual(readLabels(block, ["ifc.fides.v1"]).result, {});
});

test("per-block Purview and FIDES labels remain independent", async () => {
  const result = await ex("result-purview-labels.json");
  const seen = readLabels(result, ["label.purview.v1"]);
  assert.deepEqual(seen.result, {});
  assert.deepEqual(
    seen.items.map((i) => i["label.purview.v1"]),
    [
      {
        labelId: "11111111-1111-4111-8111-111111111111",
        tenantId: "22222222-2222-4222-8222-222222222222",
      },
      {
        labelId: "33333333-3333-4333-8333-333333333333",
        tenantId: "22222222-2222-4222-8222-222222222222",
      },
      {
        labelId: null,
        tenantId: "22222222-2222-4222-8222-222222222222",
      },
    ],
  );
  const fides = readLabels(result, ["ifc.fides.v1"]);
  assert.deepEqual(
    fides.items.map((i) => i["ifc.fides.v1"]?.confidentiality),
    ["private", "public", undefined],
  );
  assert.deepEqual(readLabels(result, ["basic.v1"]).items, [{}, {}, {}]);
  assert.deepEqual(readLabels(result, []).items, [{}, {}, {}]);
});
