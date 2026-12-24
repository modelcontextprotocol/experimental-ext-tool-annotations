import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { Ajv2020 } from "ajv/dist/2020.js";

const schemaUrl = new URL(
  "../schema/runtime-annotations.schema.json",
  import.meta.url,
);
const examples = [
  ["ResolveToolRequest", "resolve-request.json"],
  ["ResolveToolResultResponse", "resolve-response.json"],
  ["ResolvableTool", "resolvable-tool.json"],
  ["ResolveToolRequest", "resolve-request-with-schemes.json"],
  ["ResolveToolResultResponse", "resolve-response-with-schemes.json"],
] as const;

test("wire examples conform to the generated schema", async () => {
  const schema = JSON.parse(await readFile(schemaUrl, "utf8")) as {
    $id: string;
  };
  const ajv = new Ajv2020({ strict: false });
  ajv.addSchema(schema);

  for (const [definition, file] of examples) {
    const validate = ajv.getSchema(`${schema.$id}#/$defs/${definition}`);
    assert.ok(validate, `missing schema definition ${definition}`);
    const value = JSON.parse(
      await readFile(
        new URL(`../examples/runtime-annotations/${file}`, import.meta.url),
        "utf8",
      ),
    );
    assert.equal(
      validate(value),
      true,
      `${file}: ${ajv.errorsText(validate.errors)}`,
    );
  }
});

test("scheme values use the primitive-annotations envelope", async () => {
  const load = async (path: string) =>
    JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
  const envelope = await load("../schema/primitive-annotations.schema.json");
  const webmcp = await load("../schemes/webmcp-tool-annotations/schema.json");
  const ajv = new Ajv2020({ strict: false });
  ajv.addSchema(envelope);
  const validateEnvelope = ajv.getSchema(`${envelope.$id}#/$defs/Annotations`);
  const validateScheme = ajv.compile(webmcp);
  assert.ok(validateEnvelope);

  const response = await load(
    "../examples/runtime-annotations/resolve-response-with-schemes.json",
  );
  const tool = await load(
    "../examples/runtime-annotations/resolvable-tool.json",
  );
  for (const envelopeValue of [
    response.result._meta["io.modelcontextprotocol/primitive-annotations"],
    tool._meta["io.modelcontextprotocol/primitive-annotations"],
  ]) {
    assert.equal(
      validateEnvelope(envelopeValue),
      true,
      ajv.errorsText(validateEnvelope.errors),
    );
    for (const value of Object.values(envelopeValue.schemes)) {
      assert.equal(validateScheme(value), true);
    }
  }
});
