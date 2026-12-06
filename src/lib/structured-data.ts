import { products, productSchemas, type Product } from "../data/areas";
import { productsLede, site } from "../data/site";

const organizationId = `${site.domain}/#organization`;
const websiteId = `${site.domain}/#website`;

function absolute(path: string): string {
  return new URL(path, site.domain).href;
}

function productUrl(product: Product): string {
  return absolute(`/products/${product.id}/`);
}

function organizationNode(): Record<string, unknown> {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: site.organisation.legalName,
    url: site.domain,
    logo: absolute(site.logo),
    foundingDate: site.organisation.founding,
    description: site.description,
    sameAs: [
      site.organisation.github,
      "https://x.com/lacrous0",
      "https://www.threads.com/@hilbras.ai",
    ],
  };
}

function websiteNode(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: site.domain,
    name: site.name,
    description: site.description,
    inLanguage: "en",
    publisher: { "@id": organizationId },
  };
}

function webPageNode(path: string, name: string, description: string): Record<string, unknown> {
  const url = absolute(path);
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    dateModified: site.lastModified,
  };
}

function productNode(product: Product): Record<string, unknown> {
  const developer = product.developer;
  const schema = productSchemas[product.kind];
  const npmUrl = developer?.package
    ? `https://www.npmjs.com/package/${developer.package.replace(/^@/, "%40").replace("/", "%2F")}`
    : undefined;
  const sameAs = [product.repository, product.href, product.documentation, npmUrl].filter(
    (value): value is string => Boolean(value),
  );

  return {
    "@type": schema.type,
    "@id": `${productUrl(product)}#software`,
    name: product.name,
    description: product.page?.metaDescription ?? product.description,
    applicationCategory: schema.category,
    operatingSystem: "Any",
    softwareVersion: developer?.version,
    license: developer?.license,
    url: product.href ?? productUrl(product),
    codeRepository: product.repository,
    programmingLanguage: product.kind === "library" ? "TypeScript" : undefined,
    sameAs,
    isPartOf: { "@id": websiteId },
    publisher: { "@id": organizationId },
  };
}

function breadcrumb(items: ReadonlyArray<{ name: string; path: string }>): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absolute(items[items.length - 1]!.path)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}

export function buildLegalJsonLd(
  path: string,
  name: string,
  description: string,
): Record<string, unknown> {
  const url = absolute(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      websiteNode(),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${name} — Hilbras`,
        description,
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        dateModified: site.lastModified,
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name, path },
      ]),
    ],
  };
}

export function buildHomeJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      websiteNode(),
      webPageNode("/", site.searchTitle, site.searchDescription),
      {
        "@type": "ItemList",
        "@id": `${site.domain}/#products`,
        name: "Hilbras products",
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: productUrl(product),
        })),
      },
    ],
  };
}

export function buildProductsIndexJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      websiteNode(),
      {
        "@type": "CollectionPage",
        "@id": `${absolute("/products/")}#webpage`,
        url: absolute("/products/"),
        name: "Products — Hilbras",
        description: productsLede,
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: products.length,
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: product.name,
            url: productUrl(product),
          })),
        },
      },
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Products", path: "/products/" },
      ]),
    ],
  };
}

export function buildProductJsonLd(product: Product): Record<string, unknown> {
  const name = product.name.includes("Hilbras") ? product.name : `${product.name} — Hilbras`;
  const description = product.page?.metaDescription ?? product.description;
  const url = productUrl(product);

  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      websiteNode(),
      {
        ...webPageNode(`/products/${product.id}/`, name, description),
        mainEntity: { "@id": `${url}#software` },
      },
      productNode(product),
      breadcrumb([
        { name: "Home", path: "/" },
        { name: "Products", path: "/products/" },
        { name: product.name, path: `/products/${product.id}/` },
      ]),
    ],
  };
}
