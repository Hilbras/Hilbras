/**
 * The project's own brand mark, where the project ships one. Rendered from
 * `public/logos/` so the card and the product page show the product's actual
 * identity rather than the data layer's geometric stand-in.
 */
export type BrandLogo = {
  file: string;
  source: string;
};

const logos: Record<string, BrandLogo> = {
  omnicloud: {
    file: "/logos/omnicloud.svg",
    source: "OmniCloud/brand/logo-mark.svg",
  },
  omnicode: {
    file: "/logos/omnicode.svg",
    source: "OmniCode-V/public/icon.svg",
  },
  omnihilbras: {
    file: "/logos/omnihilbras.svg",
    source: "OmniHilbras/brand/logo-mark.svg",
  },
};

export function hasBrandLogo(id: string): boolean {
  return Boolean(logos[id]);
}

export function brandLogoFor(id: string): BrandLogo | null {
  return logos[id] ?? null;
}
