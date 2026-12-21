export const EXTENSION_ID = "io.modelcontextprotocol/primitive-annotations";

export function declaredSchemes(capabilities) {
  return capabilities?.extensions?.[EXTENSION_ID]?.schemes ?? [];
}

export function schemesToEmit(serverCapabilities, clientCapabilities) {
  const wanted = new Set(declaredSchemes(clientCapabilities));
  return declaredSchemes(serverCapabilities).filter((id) => wanted.has(id));
}

export function readAnnotations(definition, supportedSchemes) {
  const supported = new Set(supportedSchemes);
  const schemes = definition._meta?.[EXTENSION_ID]?.schemes ?? {};
  return Object.fromEntries(
    Object.entries(schemes).filter(([id]) => supported.has(id)),
  );
}
