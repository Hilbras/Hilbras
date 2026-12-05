/**
 * The project's own brand mark, where the project ships one. Rendered from
 * `public/logos/` so the card and the product page show the product's actual
 * identity rather than the data layer's geometric stand-in.
 */
export type BrandLogo = {
  file: string;
  source: string;
};

// The SDK and Remembra repositories ship no SVG brand mark, so those
// products use the geometric mark from the data layer.
const logos: Record<string, BrandLogo> = {
  omnicloud: {
    file: "/logos/omnicloud.svg",
    source: "OmniCloud/apps/site/public/brand/logo-mark.svg",
  },
  omnicode: {
    file: "/logos/omnicode.svg",
    source: "OmniCode/public/icon.svg",
  },
  omnihilbras: {
    file: "/logos/omnihilbras.svg",
    source: "OmniHilbras.old/brand/logo-mark.svg",
  },
};

export function hasBrandLogo(id: string): boolean {
  return Boolean(logos[id]);
}

export function brandLogoFor(id: string): BrandLogo | null {
  return logos[id] ?? null;
}
