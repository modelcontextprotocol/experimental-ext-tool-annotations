import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "..", "schema", "measurement-capsule.schema.json"),
    "utf8",
  ),
);

function validateLabel(label) {
  const req = schema.required;
  for (const k of req) {
    if (!(k in label)) return { ok: false, reason: `missing_${k}` };
  }
  if (label.scheme !== "measurement-capsule.v1")
    return { ok: false, reason: "bad_scheme" };
  if (!/^sha256:[0-9a-f]{64}$/.test(label.capsuleId))
    return { ok: false, reason: "bad_capsuleId" };
  if (!["observation", "decision"].includes(label.plane))
    return { ok: false, reason: "bad_plane" };
  if (
    !["verified", "unverified", "contradicted"].includes(
      label.verificationState,
    )
  ) {
    return { ok: false, reason: "bad_verificationState" };
  }
  if (label.plane === "decision") {
    if (
      !Array.isArray(label.citedObservationIds) ||
      label.citedObservationIds.length < 1
    ) {
      return { ok: false, reason: "decision_requires_citedObservationIds" };
    }
  }
  return { ok: true };
}

function mergeVerificationStates(states) {
  if (states.length === 0) return "unverified";
  if (states.includes("contradicted")) return "contradicted";
  if (states.includes("unverified")) return "unverified";
  return "verified";
}

test("valid observation and decision labels pass schema invariants", () => {
  const obsId = "sha256:" + "a".repeat(64);
  const decId = "sha256:" + "b".repeat(64);
  assert.equal(
    validateLabel({
      scheme: "measurement-capsule.v1",
      capsuleId: obsId,
      plane: "observation",
      subjectRef: "mcp://catalog/dataset-v2",
      proposition: "urn:aibom:result:lineage-run:1",
      verificationState: "verified",
      epistemicOutcome: "satisfied",
    }).ok,
    true,
  );
  assert.equal(
    validateLabel({
      scheme: "measurement-capsule.v1",
      capsuleId: decId,
      plane: "decision",
      subjectRef: "mcp://catalog/dataset-v2",
      proposition: "urn:aibom:result:lineage-decision:1",
      verificationState: "verified",
      epistemicOutcome: "satisfied",
      citedObservationIds: [obsId],
    }).ok,
    true,
  );
});

test("decision without citedObservationIds is rejected and stripped labels merge to unverified", () => {
  const badDec = validateLabel({
    scheme: "measurement-capsule.v1",
    capsuleId: "sha256:" + "c".repeat(64),
    plane: "decision",
    subjectRef: "mcp://tool/x",
    proposition: "policy.check",
    verificationState: "verified",
    epistemicOutcome: "satisfied",
  });
  assert.equal(badDec.ok, false);
  assert.equal(badDec.reason, "decision_requires_citedObservationIds");

  assert.equal(mergeVerificationStates([]), "unverified");
  assert.equal(
    mergeVerificationStates(["verified", "unverified"]),
    "unverified",
  );
  assert.equal(
    mergeVerificationStates(["verified", "unverified", "contradicted"]),
    "contradicted",
  );
});
