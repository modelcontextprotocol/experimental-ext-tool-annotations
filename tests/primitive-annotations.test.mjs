import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

import { Ajv2020 } from "ajv/dist/2020.js";

import {
  declaredSchemes,
  EXTENSION_ID,
  readAnnotations,
  schemesToEmit,
} from "../examples/primitive-annotations/read-annotations.mjs";

const load = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

const schema = await load("../schema/primitive-annotations.schema.json");
const ajv = new Ajv2020({ strict: true });
ajv.addSchema(schema);
const validator = (def) => ajv.getSchema(`${schema.$id}#/$defs/${def}`);

const ex = (name) => load(`../examples/primitive-annotations/${name}`);
const server = (await ex("server-capabilities.json")).capabilities;
const clientOne = (await ex("client-capabilities-one.json")).capabilities;
const clientNone = (await ex("client-capabilities-none.json")).capabilities;
const tool = await ex("tool-definition.json");

test("every example conforms to the envelope schema", async () => {
  const files = await readdir(
    new URL("../examples/primitive-annotations/", import.meta.url),
  );
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    const def = file.includes("capabilities") ? "Capabilities" : "Definition";
    const validate = validator(def);
    const value = await ex(file);
    assert.equal(
      validate(value.capabilities ?? value),
      true,
      `${file}: ${ajv.errorsText(validate.errors)}`,
    );
  }
  assert.equal(validator("Capabilities")({}), true);
});

test("malformed capabilities and definition envelopes are rejected", () => {
  const cap = validator("Capabilities");
  assert.equal(
    cap({ extensions: { [EXTENSION_ID]: { schemes: ["a.v1", "a.v1"] } } }),
    false,
  );

  const definition = validator("Definition");
  for (const envelope of [{}, { schemes: [] }, { schemes: { "bad id": {} } }]) {
    assert.equal(definition({ _meta: { [EXTENSION_ID]: envelope } }), false);
  }
});

test("scheme values are opaque to the envelope", () => {
  const annotations = validator("Annotations");
  for (const value of [
    true,
    3,
    "group",
    null,
    [1, 2],
    { any: { nested: 1 } },
  ]) {
    assert.equal(annotations({ schemes: { "com.example.v1": value } }), true);
  }
});

test("negotiation selects shared schemes and supports no schemes", () => {
  assert.deepEqual(schemesToEmit(server, clientOne), ["action.v1"]);
  assert.deepEqual(schemesToEmit(server, clientNone), []);
  assert.deepEqual(schemesToEmit(server, {}), []);
});

test("clients ignore unknown schemes without changing the definition", () => {
  const before = structuredClone(tool);
  assert.deepEqual(readAnnotations(tool, declaredSchemes(server)), {
    ...tool._meta[EXTENSION_ID].schemes,
  });
  assert.deepEqual(readAnnotations(tool, declaredSchemes(clientOne)), {
    "action.v1": tool._meta[EXTENSION_ID].schemes["action.v1"],
  });
  assert.deepEqual(readAnnotations(tool, declaredSchemes(clientNone)), {});
  assert.deepEqual(readAnnotations({ name: "unannotated" }, ["action.v1"]), {});
  assert.deepEqual(tool, before);
});

test("the envelope is not tool-specific", async () => {
  const prompt = await ex("prompt-definition.json");
  assert.deepEqual(readAnnotations(prompt, declaredSchemes(server)), {
    "com.example.display-group.v1": "Travel",
  });
});

test("webmcp.tool-annotations.v1 accepts only the enum shape", async () => {
  const webmcp = ajv.compile(
    await load("../schemes/webmcp-tool-annotations/schema.json"),
  );
  const value = tool._meta[EXTENSION_ID].schemes["webmcp.tool-annotations.v1"];
  assert.equal(webmcp(value), true, ajv.errorsText(webmcp.errors));
  assert.equal(webmcp({}), true);
  for (const bad of [
    { effectHint: "destructive" },
    { outputTrustHint: false },
    { audienceHint: "unknown" },
    { readOnlyHint: true },
  ]) {
    assert.equal(webmcp(bad), false, JSON.stringify(bad));
  }
});

const schemeValidator = async (name) =>
  ajv.compile(await load(`../schemes/${name}/schema.json`));
const toolScheme = (id) => tool._meta[EXTENSION_ID].schemes[id];

test("action and data-flow live in _meta, not in core annotations", () => {
  assert.deepEqual(Object.keys(tool.annotations).sort(), [
    "destructiveHint",
    "readOnlyHint",
  ]);
});

test("action.v1 validates the example and rejects invalid values", async () => {
  const action = await schemeValidator("action");
  assert.equal(action(toolScheme("action.v1")), true);
  assert.equal(action({}), true);
  for (const bad of [
    { outcome: "risky" },
    { requiresReview: "yes" },
    { outcome: "irreversible", undo: { tool: "restore" } },
    { cost: { typical: 1 } },
    { undo: { argumentsFrom: { id: "bookingId" } } },
    { resultSize: { typicalChars: 100 } },
  ]) {
    assert.equal(action(bad), false, JSON.stringify(bad));
  }
});

test("data-flow.v1 validates the example and rejects invalid values", async () => {
  const dataFlow = await schemeValidator("data-flow");
  assert.equal(dataFlow(toolScheme("data-flow.v1")), true);
  for (const bad of [
    { inputMetadata: { destination: "" } },
    { returnMetadata: { destination: "external" } },
    { outcome: "benign" },
  ]) {
    assert.equal(dataFlow(bad), false, JSON.stringify(bad));
  }
});
