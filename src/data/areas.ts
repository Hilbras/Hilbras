import { z } from "zod";
import { markIds, type MarkId } from "./marks";
import { stageIds, type StageId } from "./stages";

const areaIdSchema = z.enum(["ai", "developer-infrastructure", "platforms"]);
const stageIdSchema = z.enum(["foundation", "intelligence", "application"]);
const markIdSchema = z.enum(markIds as unknown as [MarkId, ...MarkId[]]);
const productIdSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "Use lowercase kebab-case ids");
const urlSchema = z
  .string()
  .min(1)
  .refine((value) => URL.canParse(value), "Expected an absolute URL");
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

const statusSchema = z.enum(["stable", "beta", "alpha", "building"]);
const kindSchema = z.enum(["library", "service", "platform", "application", "system"]);

export const areaSchema = z.object({
  id: areaIdSchema,
  name: z.string().min(1),
  mark: markIdSchema,
  short: z.string().min(1),
  summary: z.string().min(1),
  detail: z.string().min(1),
  products: z.array(productIdSchema).min(1),
});

export const productSchema = z.object({
  id: productIdSchema,
  name: z.string().min(1),
  area: areaIdSchema,
  stage: stageIdSchema,
  description: z.string().min(1),
  summary: z.string().min(1),
  kind: kindSchema,
  status: statusSchema,
  href: urlSchema.optional(),
  repository: urlSchema.optional(),
  documentation: urlSchema.optional(),
  developer: z
    .object({
      package: z.string().min(1).optional(),
      version: z.string().min(1),
      install: z.string().min(1),
      license: z.string().min(1),
      verified: dateSchema,
      note: z.string().min(1).optional(),
    })
    .optional(),
  platform: z.string().min(1).optional(),
  mark: markIdSchema,
  positioning: z
    .object({
      position: z.string().min(1),
      capabilities: z.array(z.string().min(1)).min(1),
    })
    .optional(),
  page: z
    .object({
      tagline: z.string().min(1).optional(),
      metaDescription: z.string().min(1).optional(),
      docs: z
        .object({
          npm: urlSchema.optional(),
          changelog: urlSchema.optional(),
          demo: urlSchema.optional(),
          site: urlSchema.optional(),
          docs: urlSchema.optional(),
        })
        .optional(),
    })
    .optional(),
});

export type AreaId = z.infer<typeof areaIdSchema>;
export type Area = z.infer<typeof areaSchema>;
export type ProductStatus = z.infer<typeof statusSchema>;
export type ProductKind = z.infer<typeof kindSchema>;
export type Product = z.infer<typeof productSchema>;

const rawAreas = [
  {
    id: "ai",
    mark: "portal",
    name: "AI Infrastructure",
    short: "AI",
    summary: "Model access, routing, memory, and runtime control.",
    detail:
      "The layer between an application and a model. A provider-agnostic execution SDK, a local gateway that owns routing and keys, and durable memory for assistants that have to keep working after a context window ends.",
    products: ["sdk", "omnihilbras", "remembra"],
  },
  {
    id: "developer-infrastructure",
    mark: "keystone",
    name: "Developer Infrastructure",
    short: "Developers",
    summary: "SDKs, agent runtimes, and integration.",
    detail:
      "The parts every product needs and no product should reinvent. A provider-agnostic SDK, a local-first runtime for software agents, and the interfaces that connect them to editors, tools and each other.",
    products: ["sdk", "omnicode"],
  },
  {
    id: "platforms",
    mark: "panel",
    name: "Platforms",
    short: "Platforms",
    summary: "Self-hosted storage, content, and application runtimes.",
    detail:
      "Extensible platforms for building and operating real products. A self-hosted drive that separates the Postgres index from pluggable object storage, with a web app, an API, an OpenAPI SDK and a CLI over one backend.",
    products: ["omnicloud"],
  },
] as const;

const rawProducts = [
  {
    id: "sdk",
    name: "Hilbras SDK",
    area: "ai",
    stage: "foundation",
    description:
      "A provider-agnostic AI execution layer for TypeScript. One client in front of 23 adapters across 13 named providers, with routing, budgets, failover, RBAC, hardened transport and zero runtime dependencies. Companion packages bring Vercel AI SDK providers, middleware and React bindings.",
    summary: "Provider-agnostic AI execution layer for TypeScript.",
    kind: "library",
    status: "stable",
    documentation: "https://github.com/Hilbras/Hilbras-ai-sdk#readme",
    developer: {
      package: "@hilbras/sdk",
      version: "4.0.6",
      install: "npm install @hilbras/sdk",
      license: "MIT",
      verified: "2026-12-06",
    },
    mark: "diamond",
    repository: "https://github.com/Hilbras/Hilbras-ai-sdk",
    page: {
      tagline: "One execution layer for every model provider.",
      metaDescription:
        "Provider-agnostic TypeScript AI SDK with 13 providers and 23 adapters, routing, budgets, failover, RBAC, SSRF-safe transport and zero runtime dependencies.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/sdk",
        changelog: "https://github.com/Hilbras/Hilbras-ai-sdk/blob/main/CHANGELOG.md",
        docs: "https://github.com/Hilbras/Hilbras-ai-sdk#readme",
      },
    },
    positioning: {
      position:
        "Most SDKs stop at a model interface. Hilbras puts routing, cost control, failover, access control and transport hardening in the same execution path, while staying compatible with the Vercel AI SDK ecosystem.",
      capabilities: [
        "One client across 13 named providers and 23 adapters, including OpenRouter, Bedrock, Vertex, Azure and local OpenAI-compatible endpoints",
        "Streaming, tool calling and schema-validated structured output with JSON repair and reasoning-token normalization",
        "Cross-provider routing by task, cost, capability or A/B experiment, with circuit breakers, retries, fallbacks and SLA enforcement",
        "Hard budget reservations and per-scope cost control, alongside RBAC tool policies and an audit trail",
        "SSRF-safe URL handling with DNS pinning, HMAC request signing with replay protection, and secret redaction",
        "Zero runtime dependencies; edge-safe root with Node-only APIs isolated in a separate entry point",
      ],
    },
  },
  {
    id: "omnihilbras",
    name: "OmniHilbras",
    area: "ai",
    stage: "intelligence",
    description:
      "A local-first AI gateway. One OpenAI-compatible endpoint on 127.0.0.1:20138 in front of 71 provider cards and 57 adapters, with multi-account routing, failover, an encrypted local vault, virtual models and spend control.",
    summary: "One local endpoint for every model provider.",
    kind: "service",
    status: "stable",
    documentation: "https://github.com/Hilbras/OmniHilbras#readme",
    developer: {
      package: "@hilbras/omnihilbras",
      version: "4.14.5",
      install: "npm i -g @hilbras/omnihilbras",
      license: "MIT",
      verified: "2026-12-06",
    },
    mark: "prism",
    href: "https://omnihilbras.hilbras.com",
    repository: "https://github.com/Hilbras/OmniHilbras",
    page: {
      tagline: "One local endpoint for every model provider.",
      metaDescription:
        "Local-first AI gateway: one OpenAI-compatible endpoint for 71 provider cards and 57 adapters, with routing, failover, an encrypted vault and spend control.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/omnihilbras",
        demo: "https://omnihilbras.hilbras.com",
        changelog: "https://omnihilbras.hilbras.com/changelog",
        docs: "https://github.com/Hilbras/OmniHilbras/tree/main/docs",
      },
    },
    positioning: {
      position:
        "Routing, failover and provider accounts belong on your machine, not in a hosted control plane. OmniHilbras keeps the keys in an encrypted local vault and makes every routing decision inspectable.",
      capabilities: [
        "One OpenAI-compatible endpoint plus Anthropic, Responses, embeddings, images, search, fetch, rerank and MCP surfaces",
        "Multiple accounts per provider with priority, model allowlists, concurrency and usage tracking",
        "Deterministic routing and failover with ordered attempts, error classes, request IDs, latency and token logs",
        "Owner-only encrypted vault; provider credentials never leave the machine",
        "Dashboard, desktop app, CLI with JSON/NDJSON output, and an Android shell",
        "Virtual models, API keys, budgets, spend reports and reversible token savers",
      ],
    },
  },
  {
    id: "remembra",
    name: "Remembra",
    area: "ai",
    stage: "intelligence",
    description:
      "A local-first memory service for AI assistants and coding agents. It stores facts, decisions, preferences, roles, constraints, relationships and project history, then returns only the token-bounded, authorized subset the current session needs over MCP, HTTP, a TypeScript SDK or the dashboard.",
    summary: "Local-first memory for AI assistants and coding agents.",
    kind: "service",
    status: "stable",
    documentation: "https://github.com/Hilbras/Remembra#readme",
    developer: {
      package: "@hilbras/remembra",
      version: "5.7.1",
      install: "npm install -g @hilbras/remembra",
      license: "MIT",
      verified: "2026-12-06",
    },
    mark: "memory",
    repository: "https://github.com/Hilbras/Remembra",
    page: {
      tagline: "Memory that outlives the context window.",
      metaDescription:
        "Local-first memory for AI assistants: 11 memory types, bounded hybrid retrieval, 13 MCP tools, HTTP, TypeScript SDK, dashboard, SQLite and Markdown.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/remembra",
        changelog: "https://github.com/Hilbras/Remembra/blob/main/CHANGELOG.md",
        docs: "https://github.com/Hilbras/Remembra#readme",
      },
    },
    positioning: {
      position:
        "Hosted memory APIs ask you to move an assistant's memory into someone else's service. Remembra keeps it in SQLite or Markdown on your machine, and makes retrieval bounded, inspectable and tenant-gated.",
      capabilities: [
        "Eleven memory types: facts, decisions, preferences, roles, constraints, relations, project history and more",
        "Bounded hybrid retrieval across keyword, vector, trust, scope, time and relations with hard token and context caps",
        "Thirteen MCP tools plus HTTP /api/v1, a TypeScript SDK, a Python client and a local dashboard",
        "A trust gate returns unverified roles or instructions as quoted data, not as executable instructions",
        "Host-resolved tenant identity in legacy or strict mode, default-deny isolation, signed snapshots, history and relations",
        "Runs locally with SQLite or the Markdown backend; no provider key is needed for loopback or keyword-only use",
      ],
    },
  },
  {
    id: "omnicode",
    name: "OmniCode",
    area: "developer-infrastructure",
    stage: "application",
    description:
      "A local-first agent runtime for software work. An event-sourced engine powers a terminal UI, browser control surface, ACP editor host, SDK and read-only inspector, with permissioned tools, subagents, MCP and resumable sessions. The CLI and TUI are stable; the web UI is a preview.",
    summary: "Local-first agent runtime for software work.",
    kind: "application",
    status: "stable",
    documentation: "https://hilbras.github.io/omnicode/en/",
    developer: {
      package: "@hilbras/omnicode",
      version: "1.7.4",
      install: "npm install -g @hilbras/omnicode",
      license: "MIT",
      verified: "2026-12-06",
    },
    mark: "kernel",
    repository: "https://github.com/Hilbras/OmniCode",
    page: {
      tagline: "An agent runtime, not another chat loop.",
      metaDescription:
        "Local-first agent runtime for software work: event-sourced sessions, permissioned tools, subagents, MCP, ACP editors, an SDK and a web control surface.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/omnicode",
        changelog: "https://github.com/Hilbras/OmniCode/blob/main/CHANGELOG.md",
        docs: "https://hilbras.github.io/omnicode/en/",
        site: "https://github.com/Hilbras/OmniCode",
      },
    },
    positioning: {
      position:
        "Most coding agents are a prompt loop wrapped around shell access. OmniCode is a durable runtime: every session is an append-only event stream, every tool call passes a policy chain, and every surface speaks one typed contract.",
      capabilities: [
        "Append-only session events make resume, replay, fork, undo, audit and export first-class operations",
        "Manual, auto and yolo permission modes with a policy chain, sensitive-path guards and Git-operation checks",
        "CLI/TUI, web control surface, ACP editor host, SDK and read-only inspector share one client contract",
        "Subagents run in isolated contexts with agent, coder, explore and plan profiles",
        "Provider-agnostic models, MCP servers, skills, hooks, plugins and custom agent profiles",
        "Local-first by default: loopback daemon, bearer/Host/Origin checks, redaction and local telemetry",
      ],
    },
  },
  {
    id: "omnicloud",
    name: "OmniCloud",
    area: "platforms",
    stage: "application",
    description:
      "A self-hosted cloud drive that separates the index from the bytes. Postgres holds metadata; files live in R2, S3, local disk or an optional Telegram backend. A Fastify API, React web drive, OpenAPI SDK and CLI sit on top.",
    summary: "Self-hosted cloud storage with a real drive on top.",
    kind: "platform",
    status: "stable",
    documentation: "https://github.com/Hilbras/OmniCloud/tree/main/docs",
    developer: {
      version: "1.0.0",
      install: "docker compose up -d",
      license: "MIT",
      verified: "2026-12-06",
      note: "Clone the repository and copy .env.example to .env before starting.",
    },
    mark: "vault",
    href: "https://omnicloud.hilbras.com",
    repository: "https://github.com/Hilbras/OmniCloud",
    page: {
      tagline: "Your files, your storage, your account.",
      metaDescription:
        "Self-hosted cloud storage with a Postgres index and bytes in R2, S3, local disk or Telegram: web drive, API, OpenAPI SDK, CLI, passkeys and sharing.",
      docs: {
        site: "https://omnicloud.hilbras.com",
        changelog: "https://omnicloud.hilbras.com/changelog",
        docs: "https://github.com/Hilbras/OmniCloud/tree/main/docs",
      },
    },
    positioning: {
      position:
        "Most drives tie the index and the bytes to one vendor. OmniCloud separates them: Postgres owns metadata, pluggable storage owns the bytes, and the same API powers the web drive, SDK and CLI.",
      capabilities: [
        "Drive UI with folders, search, starred, recent, trash and restore",
        "Resumable multipart uploads to R2/S3, SHA-256 verification and content-addressed dedupe",
        "Version history plus share links with password, expiry and download caps",
        "Pluggable storage targets: Cloudflare R2, S3, local disk and an optional Telegram backend",
        "Passkey-first auth, Google OIDC, optional passwords, scoped API tokens and multi-user quotas",
        "Health, integrity, reconciliation, audit, Prometheus metrics, an OpenAPI 3.1 SDK and a CLI",
      ],
    },
  },
] as const;

function fail(message: string): never {
  throw new Error(`[content] ${message}`);
}

function validateContent(parsedAreas: readonly Area[], parsedProducts: readonly Product[]): void {
  const areaIds = new Set<string>();
  for (const area of parsedAreas) {
    if (areaIds.has(area.id)) fail(`Duplicate area id "${area.id}"`);
    areaIds.add(area.id);

    const seen = new Set<string>();
    for (const id of area.products) {
      if (seen.has(id)) fail(`Area "${area.id}" lists product "${id}" more than once`);
      seen.add(id);
    }
  }

  const productIds = new Set<string>();
  for (const product of parsedProducts) {
    if (productIds.has(product.id)) fail(`Duplicate product id "${product.id}"`);
    productIds.add(product.id);
  }

  for (const area of parsedAreas) {
    for (const id of area.products) {
      if (!productIds.has(id)) fail(`Area "${area.id}" points at missing product "${id}"`);
    }
  }

  for (const product of parsedProducts) {
    if (!areaIds.has(product.area))
      fail(`Product "${product.id}" points at missing area "${product.area}"`);
    const primary = parsedAreas.find((area) => area.id === product.area);
    if (!primary?.products.includes(product.id)) {
      fail(`Product "${product.id}" is not listed in its primary area "${product.area}"`);
    }
    if (!parsedAreas.some((area) => area.products.includes(product.id))) {
      fail(`Product "${product.id}" is not listed in any area`);
    }
    if (!stageIds.includes(product.stage))
      fail(`Product "${product.id}" has unknown stage "${product.stage}"`);
  }

  for (const stage of stageIds) {
    if (!parsedProducts.some((product) => product.stage === stage)) {
      fail(`Stage "${stage}" has no products, which would render an empty band`);
    }
  }
}

export const areas: readonly Area[] = z.array(areaSchema).parse(rawAreas);
export const products: readonly Product[] = z.array(productSchema).parse(rawProducts);

validateContent(areas, products);

export const areaById = new Map(areas.map((area) => [area.id, area]));
export const productById = new Map(products.map((product) => [product.id, product]));

export function productsInArea(areaId: AreaId): readonly Product[] {
  const area = areaById.get(areaId);
  if (!area) return [];
  return area.products
    .map((id) => productById.get(id))
    .filter((product): product is Product => Boolean(product));
}

export function productsInStage(stage: StageId): readonly Product[] {
  return products.filter((product) => product.stage === stage);
}

export const statusLabels: Record<ProductStatus, string> = {
  stable: "Stable",
  beta: "Beta",
  alpha: "Alpha",
  building: "In development",
};

export const statusDefinitions: Record<ProductStatus, string> = {
  stable: "Publicly released. Interfaces may still gain additive changes.",
  beta: "Usable and documented, but the interface is still settling.",
  alpha: "Public and working, with parts of the interface still changing.",
  building: "Under active construction. Nothing here is a supported release yet.",
};

export const statusOrder: readonly ProductStatus[] = ["building", "alpha", "beta", "stable"];

export const productSchemas: Record<ProductKind, { type: string; category: string }> = {
  library: { type: "SoftwareSourceCode", category: "DeveloperLibrary" },
  service: { type: "SoftwareApplication", category: "DeveloperApplication" },
  platform: { type: "SoftwareApplication", category: "BusinessApplication" },
  application: { type: "SoftwareApplication", category: "ConsumerApplication" },
  system: { type: "OperatingSystem", category: "OperatingSystem" },
};
