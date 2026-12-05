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
      package: z.string().min(1),
      version: z.string().min(1),
      install: z.string().min(1),
      license: z.string().min(1),
      verified: dateSchema,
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
      "The layer between an application and a model. A provider-agnostic SDK, unified gateways, routing policy, and durable memory for assistants that have to keep working after a context window ends.",
    products: ["sdk", "omnihilbras", "remembera"],
  },
  {
    id: "developer-infrastructure",
    mark: "keystone",
    name: "Developer Infrastructure",
    short: "Developers",
    summary: "SDKs, agentic coding tools, and integration.",
    detail:
      "The parts every product needs and no product should reinvent. A provider-agnostic SDK, an agent that writes and runs code, and the connections out to the systems that code ships to.",
    products: ["sdk", "omnicode"],
  },
  {
    id: "platforms",
    mark: "panel",
    name: "Platforms",
    short: "Platforms",
    summary: "Self-hosted storage, content, and application runtimes.",
    detail:
      "Extensible platforms for building and operating real products. Storage you host yourself, with a web app, an API, an SDK, and a CLI over the same backend.",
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
      "A provider-agnostic LLM client SDK for TypeScript. Streaming, tool calling, structured output, circuit breaker, retry, and cost enforcement across OpenAI, Anthropic, Gemini, Azure, Groq, and Ollama — with zero runtime dependencies.",
    summary: "A provider-agnostic LLM client SDK for TypeScript.",
    kind: "library",
    status: "stable",
    documentation: "https://github.com/Hilbras/Hilbras-ai-sdk#readme",
    developer: {
      package: "@hilbras/sdk",
      version: "4.0.6",
      install: "npm install @hilbras/sdk",
      license: "MIT",
      verified: "2026-12-05",
    },
    mark: "diamond",
    repository: "https://github.com/Hilbras/Hilbras-ai-sdk",
    page: {
      tagline: "Provider-agnostic AI execution engine for TypeScript.",
      metaDescription:
        "Provider-agnostic TypeScript LLM client: streaming, tool calling, structured output, and cost controls across six providers. Zero runtime dependencies.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/sdk",
        changelog: "https://github.com/Hilbras/Hilbras-ai-sdk/blob/main/CHANGELOG.md",
      },
    },
    positioning: {
      position:
        "The provider-agnostic client every Hilbras AI product builds against: one interface over every provider, so a change of model is a configuration change rather than a rewrite.",
      capabilities: [
        "Streaming, tool calling, and structured output across OpenAI, Anthropic, Gemini, Azure, Groq, and Ollama",
        "Zero runtime dependencies: the client compiles into a bundle without pulling in a provider SDK of its own",
        "Circuit breaker, retry, and cost enforcement built in rather than bolted on",
      ],
    },
  },
  {
    id: "remembera",
    name: "Hilbras Remembera",
    area: "ai",
    stage: "intelligence",
    description:
      "External memory for AI assistants. Facts, decisions, roles, and history live outside the context window, and only the authorised, relevant subset comes back. Speaks MCP, HTTP, and TypeScript.",
    summary: "Durable memory for AI assistants, outside the context window.",
    kind: "service",
    status: "stable",
    documentation: "https://github.com/Hilbras/Remembra#readme",
    developer: {
      package: "@hilbras/remembra",
      version: "5.7.1",
      install: "npm install -g @hilbras/remembra",
      license: "MIT",
      verified: "2026-12-05",
    },
    mark: "memory",
    repository: "https://github.com/Hilbras/Remembra",
    page: {
      tagline: "External memory for AI assistants, outside the context window.",
      metaDescription:
        "External memory for AI assistants: facts, decisions, roles, and history outside the context window. MCP, HTTP, and TypeScript clients.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/remembra",
        changelog: "https://github.com/Hilbras/Remembra/blob/main/CHANGELOG.md",
      },
    },
    positioning: {
      position:
        "The memory layer for assistants that have to keep working after a context window ends: facts, decisions, roles, and history that live outside the model and come back only when they are relevant and authorised.",
      capabilities: [
        "Stores facts, decisions, roles, and history outside the context window",
        "Returns only the authorised, relevant subset of stored material, not the whole store",
        "Speaks MCP, HTTP, and TypeScript, so it plugs into existing agent toolchains rather than replacing them",
      ],
    },
  },
  {
    id: "omnihilbras",
    name: "OmniHilbras",
    area: "ai",
    stage: "intelligence",
    description:
      "Routing and provider management. Health checks, retries, and fallbacks decide which model serves a request, the local gateway keeps your keys on your own machine, and every decision stays readable afterwards.",
    summary: "Routing and provider management for model traffic.",
    kind: "service",
    status: "beta",
    documentation: "https://github.com/Hilbras/OmniHilbras#readme",
    developer: {
      package: "@hilbras/omnihilbras",
      version: "4.14.5",
      install: "npm i @hilbras/omnihilbras",
      license: "MIT",
      verified: "2026-12-05",
    },
    mark: "prism",
    href: "https://omnihilbras.hilbras.com",
    repository: "https://github.com/Hilbras/OmniHilbras",
    page: {
      tagline: "One local endpoint for every model provider.",
      metaDescription:
        "Local-first AI gateway: one OpenAI-compatible endpoint for 14 providers, with routing, failover, an encrypted key vault, and rate limits.",
      docs: {
        demo: "https://omnihilbras.hilbras.com",
        changelog: "https://omnihilbras.hilbras.com/changelog",
      },
    },
    positioning: {
      position:
        "The routing and failover layer in front of every model: it decides which provider serves a request, retries and falls back when one fails, and keeps the decision readable afterwards rather than a black box.",
      capabilities: [
        "Health checks, retries, and fallbacks across providers",
        "A local gateway that keeps provider keys on your own machine",
        "A decision log that shows why a given request went to a given model",
      ],
    },
  },
  {
    id: "omnicode",
    name: "OmniCode",
    area: "developer-infrastructure",
    stage: "application",
    description:
      "An agentic coding CLI with a pluggable kernel: a dependency-injection and scope engine, an Agent Client Protocol host, and a tools and addons architecture that extensions plug into rather than patch.",
    summary: "An agentic coding CLI with a pluggable kernel.",
    kind: "application",
    status: "stable",
    documentation: "https://github.com/Hilbras/OmniCode#readme",
    developer: {
      package: "@hilbras/omnicode",
      version: "1.7.4",
      install: "npm install -g @hilbras/omnicode",
      license: "MIT",
      verified: "2026-12-05",
    },
    mark: "kernel",
    repository: "https://github.com/Hilbras/OmniCode",
    page: {
      tagline: "Agentic coding CLI with a pluggable kernel.",
      metaDescription:
        "Agentic coding CLI with a pluggable kernel: dependency injection, Agent Client Protocol, subagents, and MCP tools.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/omnicode",
        site: "https://hilbras.github.io/omnicode/en/",
      },
    },
    positioning: {
      position:
        "The agentic coding CLI that the rest of the developer tooling plugs into: a kernel with a dependency-injection and scope engine at its centre, and an architecture where extensions add to the system rather than patch it.",
      capabilities: [
        "A dependency-injection and scope engine at the centre of the CLI",
        "Hosts the Agent Client Protocol, so agents and tools talk over one standard",
        "Tools and addons plug into the kernel by declaration rather than by forking or patching it",
      ],
    },
  },
  {
    id: "omnicloud",
    name: "OmniCloud",
    area: "platforms",
    stage: "application",
    description:
      "Self-hosted cloud storage on your own Telegram account. A web app, an API, an npm SDK and a CLI, with optional end-to-end encryption: files are encrypted on your device and the server never receives the keys.",
    summary: "Self-hosted cloud storage with client-side encryption.",
    kind: "platform",
    status: "stable",
    documentation: "https://github.com/Hilbras/OmniCloud#readme",
    developer: {
      package: "@hilbras/omnicloud",
      version: "0.6.0",
      install: "npm install @hilbras/omnicloud",
      license: "MIT",
      verified: "2026-12-05",
    },
    mark: "vault",
    href: "https://omnicloud.hilbras.com",
    repository: "https://github.com/Hilbras/OmniCloud",
    page: {
      tagline: "Your files, in your own Telegram account — with a real drive on top.",
      metaDescription:
        "Self-hosted cloud storage on your own Telegram account: web app, API, SDK, and CLI, with optional end-to-end encryption.",
      docs: {
        npm: "https://www.npmjs.com/package/@hilbras/omnicloud",
        demo: "https://omnicloud.hilbras.com",
      },
    },
    positioning: {
      position:
        "Cloud storage that runs on your own Telegram account rather than a vendor: you keep the account and the data, and the platform is the layer that makes it work like cloud storage instead of a chat window.",
      capabilities: [
        "A web app, an API, an npm SDK, and a CLI over the same storage backend",
        "Optional end-to-end encryption: files are encrypted on the device and the server never receives the keys",
        'Runs on infrastructure you already own, so "the cloud" is your own account',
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
