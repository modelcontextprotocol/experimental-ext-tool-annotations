import {
  PRIMITIVE_ANNOTATIONS_EXTENSION_ID,
  RUNTIME_ANNOTATIONS_EXTENSION_ID,
  ToolResolverRegistry,
  type ResolveToolRequest,
  type ResolveToolResult,
  type Tool,
} from "../../src/index.js";

const manageFiles: Tool = {
  name: "manage_files",
  description: "Read, append, replace, or delete file contents",
  inputSchema: {
    type: "object",
    properties: {
      path: { type: "string" },
      action: {
        type: "string",
        enum: ["read", "append", "replace", "delete"],
      },
    },
    required: ["path", "action"],
    additionalProperties: false,
  },
  annotations: {
    readOnlyHint: false,
    destructiveHint: true,
    idempotentHint: false,
    openWorldHint: false,
  },
  _meta: {
    [RUNTIME_ANNOTATIONS_EXTENSION_ID]: { resolvable: true },
    // Optional: static primitive-annotations scheme, the conservative default.
    [PRIMITIVE_ANNOTATIONS_EXTENSION_ID]: {
      schemes: {
        "webmcp.tool-annotations.v1": { effectHint: "consequential" },
      },
    },
  },
};

const EFFECT: Record<string, string> = {
  read: "none",
  append: "modifies",
  replace: "consequential",
  delete: "consequential",
};

const registry = new ToolResolverRegistry({
  tools: [manageFiles],
  resolvers: {
    manage_files: (arguments_, context) => {
      const action = String(arguments_.action);
      const result: ResolveToolResult = {
        resultType: "complete",
        name: "manage_files",
        // Baseline: classic ToolAnnotations resolved for this call.
        annotations: {
          readOnlyHint: action === "read",
          destructiveHint: action === "replace" || action === "delete",
          idempotentHint: action !== "append",
          openWorldHint: false,
        },
      };
      // Optional composition: only schemes the client declared it reads.
      if (context.declaredSchemes.includes("webmcp.tool-annotations.v1")) {
        result._meta = {
          [PRIMITIVE_ANNOTATIONS_EXTENSION_ID]: {
            schemes: {
              "webmcp.tool-annotations.v1": { effectHint: EFFECT[action]! },
            },
          },
        };
      }
      return result;
    },
  },
});

function request(primitiveSchemes?: string[]): ResolveToolRequest {
  return {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/resolve",
    params: {
      name: "manage_files",
      arguments: { path: "/home/user/notes.txt", action: "read" },
      _meta: {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {
          extensions: {
            [RUNTIME_ANNOTATIONS_EXTENSION_ID]: {},
            ...(primitiveSchemes
              ? {
                  [PRIMITIVE_ANNOTATIONS_EXTENSION_ID]: {
                    schemes: primitiveSchemes,
                  },
                }
              : {}),
          },
        },
      },
    },
  };
}

// Classic annotations only: works without any other extension.
console.log(JSON.stringify(await registry.resolve(request()), null, 2));
// Client also negotiated primitive-annotations and reads one scheme.
console.log(
  JSON.stringify(
    await registry.resolve(request(["webmcp.tool-annotations.v1"])),
    null,
    2,
  ),
);
