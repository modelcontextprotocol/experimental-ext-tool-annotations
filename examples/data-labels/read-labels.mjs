// Minimal, non-normative helpers for io.modelcontextprotocol/data-labels.
// They only handle the envelope; scheme values are passed through untouched.

export const EXTENSION_ID = "io.modelcontextprotocol/data-labels";

/** Schemes the peer declared, or [] if it did not declare the extension. */
export function declaredSchemes(capabilities) {
  return capabilities?.extensions?.[EXTENSION_ID]?.schemes ?? [];
}

/** Server side: the schemes worth emitting to this client. */
export function schemesToEmit(serverSchemes, clientCapabilities) {
  const wanted = new Set(declaredSchemes(clientCapabilities));
  return serverSchemes.filter((id) => wanted.has(id));
}

/** Server side: attach only the selected schemes to a _meta object. */
export function withLabels(meta, labelsByScheme, schemeIds) {
  const schemes = Object.fromEntries(
    Object.entries(labelsByScheme).filter(([id]) => schemeIds.includes(id)),
  );
  if (Object.keys(schemes).length === 0) return meta;
  return { ...meta, [EXTENSION_ID]: { schemes } };
}

function pick(meta, supported) {
  const schemes = meta?.[EXTENSION_ID]?.schemes ?? {};
  return Object.fromEntries(
    Object.entries(schemes).filter(([id]) => supported.has(id)),
  );
}

/**
 * Client side: return the labels this client understands, at result level and
 * per content item. Unknown schemes are ignored. The result is not modified.
 */
export function readLabels(result, supportedSchemes) {
  const supported = new Set(supportedSchemes);
  const items = result.content ?? result.contents ?? [];
  return {
    result: pick(result._meta, supported),
    items: items.map((item) => pick(item._meta, supported)),
  };
}
