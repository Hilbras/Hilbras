import { areas, products } from "./areas";

export const site = {
  name: "Hilbras",
  domain: "https://www.hilbras.com",
  tagline: "Technology for building what comes next.",
  headline: "Build. Connect. Create.",
  description:
    "Hilbras is an independent technology company building AI infrastructure, developer tools, and self-hosted platforms.",
  searchTitle: "Hilbras — AI, Developer Tools & Cloud Platforms",
  searchDescription:
    "Independent, open-source software: a TypeScript AI SDK, local AI gateway, agent memory, coding runtime and self-hosted cloud drive.",
  socialHandle: "@lacrous0",
  imageAlt: "Hilbras — a technology ecosystem of independent products.",
  logo: "/brand-mark.svg",
  lastModified: "2026-12-06",
  organisation: {
    legalName: "Hilbras",
    founding: "2026",
    github: "https://github.com/Hilbras",
  },
} as const;

export type NavLink = { href: string; label: string };

export const navLinks: readonly NavLink[] = [
  { href: "/#ecosystem", label: "Ecosystem" },
  { href: "/#technology", label: "Technology" },
  { href: "/#philosophy", label: "About" },
] as const;

export const heroAssurances = [
  "Independent products",
  "Bring your own infrastructure",
  "Open where it matters",
];

export const audiences = [
  {
    id: "developers",
    title: "Developers",
    lede: "Build on modular infrastructure instead of assembling it yourself.",
    body: "Every Hilbras product is usable on its own. Take the SDK, or the gateway, or memory, and keep the rest of the surface out of your way until you want it.",
    points: [
      "Install one package, not a platform",
      "Bring your own keys and your own infrastructure",
      "Readable defaults, no proprietary request format",
    ],
    cta: { href: "/#products", label: "See the products" },
  },
  {
    id: "businesses",
    title: "Businesses",
    lede: "Technology designed around integration, extensibility, and automation.",
    body: "Hilbras systems are meant to sit inside existing operations. They expose stable interfaces, keep your data where it belongs, and can be automated without a bespoke integration layer.",
    points: [
      "Self-hosted or vendor-controlled, your choice",
      "Extensible at the edges that actually change",
      "Auditable decisions and access by default",
    ],
    cta: { href: "/#philosophy", label: "How we build" },
  },
  {
    id: "self-hosters",
    title: "Self-hosters",
    lede: "Own the infrastructure, the keys, and the data.",
    body: "The gateway keeps provider keys on your machine, the storage runs on your own account, and the coding CLI runs locally. You can inspect the path a request takes instead of trusting a dashboard.",
    points: [
      "Keys stay on your machine, not a vendor's",
      "Storage runs on an account you already own",
      "Every hop is inspectable and replaceable",
    ],
    cta: { href: "/#ecosystem", label: "Explore the ecosystem" },
  },
];

export const principles = [
  {
    id: "independent",
    number: "01",
    title: "Independent by design",
    body: "Every Hilbras product has to be worth installing on its own. If a project only makes sense next to another one, it is not finished yet.",
  },
  {
    id: "connected",
    number: "02",
    title: "Connected by choice",
    body: "Integration should add value, not obligation. Products interoperate because the interfaces are good, not because they are bundled.",
  },
  {
    id: "developer-first",
    number: "03",
    title: "Developer first",
    body: "The person reading the logs should be able to understand the system. Control, visibility, and escape hatches come before convenience.",
  },
  {
    id: "long-term",
    number: "04",
    title: "Build for the long term",
    body: "Foundations outlast features. We would rather ship a smaller surface that stays correct than a large one that quietly rots.",
  },
  {
    id: "open",
    number: "05",
    title: "Open where it matters",
    body: "Where a Hilbras project can be transparent, interoperable, and community-welcoming, it is — starting with the parts developers have to depend on.",
  },
];

export const vision = {
  lede: "Hilbras is not one application. The long-term work is a technology ecosystem, built in the order the layers actually depend on each other.",
  stages: [
    {
      id: "interfaces",
      label: "Interfaces",
      body: "The surfaces where people and software meet the system.",
    },
    { id: "ai", label: "AI", body: "Reaching models through infrastructure you control." },
    { id: "memory", label: "Memory", body: "Keeping what matters past the end of a session." },
    {
      id: "applications",
      label: "Applications",
      body: "Runtimes that turn infrastructure into products.",
    },
    {
      id: "automation",
      label: "Automation",
      body: "Work that runs on a schedule, with humans in the loop.",
    },
    {
      id: "development",
      label: "Development",
      body: "Tools for building the next piece of the ecosystem.",
    },
    { id: "collaboration", label: "Collaboration", body: "Shared work, review, and community." },
    { id: "computing", label: "Computing", body: "The environment all of it runs in." },
  ],
};

export const visionCaveat =
  "This is a direction, not a delivery date. Some of these layers are usable today; others are early. We would rather show the structure than predict the timeline.";

export const footerGroups: ReadonlyArray<{ title: string; links: readonly NavLink[] }> = [
  {
    title: "Resources",
    links: [
      { href: "/#ecosystem", label: "Ecosystem" },
      { href: "/#connect", label: "Ecosystem map" },
      { href: "/#technology", label: "Technology areas" },
      { href: "/#built-for", label: "Built for" },
      { href: "https://github.com/Hilbras", label: "GitHub" },
    ],
  },
  {
    title: "Documentation",
    links: products.flatMap((product) => {
      const href = product.page?.docs?.docs ?? product.documentation;
      return href ? [{ href, label: `${product.name} docs` }] : [];
    }),
  },
  {
    title: "Company",
    links: [
      { href: "/#about", label: "About" },
      { href: "/#philosophy", label: "Philosophy" },
      { href: "/#vision", label: "Vision" },
      { href: "/google/", label: "Google sign-in" },
    ],
  },
  {
    title: "Social",
    links: [
      { href: "https://x.com/lacrous0", label: "X" },
      { href: "https://www.threads.com/@hilbras.ai", label: "Threads" },
    ],
  },
] as const;

export const counts = {
  areas: areas.length,
  products: products.length,
  public: products.filter((product) => product.repository || product.href).length,
  multiArea: products.filter(
    (product) => areas.filter((area) => area.products.includes(product.id)).length > 1,
  ).length,
  principles: principles.length,
  audiences: audiences.length,
} as const;

const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
] as const;

const TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
] as const;

export function spell(value: number): string {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`spell(${value}): not a non-negative integer`);
  }
  if (value < ONES.length) return ONES[value];
  if (value > 999_999) {
    throw new RangeError(
      `spell(${value}): above a million, which is a number this has not thought about`,
    );
  }
  if (value < 100) {
    const tens = TENS[Math.floor(value / 10)];
    const ones = value % 10;
    return ones ? `${tens}-${ONES[ones]}` : tens;
  }

  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const head = `${ONES[hundreds]} hundred`;
  return rest ? `${head} ${spell(rest)}` : head;
}

export function sentence(value: number): string {
  const word = spell(value);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function externalRel(href: string): "noreferrer noopener" | undefined {
  return isExternalHref(href) ? "noreferrer noopener" : undefined;
}

const allProductsPublic = counts.public === counts.products;

export const productsLede = `${sentence(counts.products)} projects, each at whatever stage it has reached. ${
  allProductsPublic ? `All ${spell(counts.products)}` : `${sentence(counts.public)} of them`
} are public today, with source, issues, and releases where the project has them.`;

export const ecosystemNote =
  counts.multiArea > 0
    ? `Areas overlap on purpose: ${spell(counts.multiArea)} of these products ${
        counts.multiArea === 1 ? "sits" : "sit"
      } in more than one. The ecosystem is a graph, not a catalogue.`
    : "Each product has one primary area today. The ecosystem is a graph, not a catalogue.";

export const technologyNote =
  "The areas are a map, not a filing cabinet. A product can appear in more than one, and the work is the same.";
