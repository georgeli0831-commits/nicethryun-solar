import { localizedProduct, originalProductImages, productSpecifications } from './product-catalog.mjs';

/** Search metadata uses the same product data as the visible, static pages. */
const pageDefinitions = {
  '/': {
    title: 'Solar outdoor lighting for distributors and brands | NICETHRYUN Solar',
    description: 'Explore solar motion sensor wall lights and separate-panel formats. Compare product configurations and supplier specifications for a B2B quotation.',
  },
  '/products/': {
    title: 'Solar sensor lights and patio lights | NICETHRYUN Solar',
    heading: 'Solar lighting, clearly selected.',
    description: 'Compare solar motion sensor wall lights, split-panel security lights and patio pendants. Review supplier specifications and build a quote list.',
    type: 'CollectionPage', breadcrumb: 'Products',
  },
  '/applications/': {
    title: 'Solar lighting for entrances, driveways and gardens | NICETHRYUN Solar',
    description: 'Plan outdoor solar lighting for entrances, driveways, boundaries and patios. Compare mounting formats and note where each panel will receive sunlight.',
    type: 'CollectionPage', breadcrumb: 'Applications',
  },
  '/manufacturing/': {
    title: 'Inside the solar lighting factory | NICETHRYUN Solar',
    heading: 'Inside the factory. Behind every light.',
    description: 'View supplied photos of solar lighting production and assembly. Discuss fixture selection, sampling needs and production questions with NICETHRYUN.',
    type: 'AboutPage', breadcrumb: 'Factory',
  },
  '/oem/': {
    title: 'Solar lighting OEM and private-label enquiries | NICETHRYUN Solar',
    heading: 'Build the range your market needs.',
    description: 'Prepare an OEM solar lighting brief covering fixture choice, branding, packaging and quantity. Discuss sample costs and lead time for the agreed scope.',
    breadcrumb: 'OEM / ODM',
  },
  '/resources/': {
    title: 'Solar lighting buying guides and product resources | NICETHRYUN Solar',
    heading: 'Clear information. Better buying decisions.',
    description: 'Find solar lighting buying guides, the product range and quotation resources. Use them to prepare a model-specific brief and list the documents you need.',
    type: 'CollectionPage', breadcrumb: 'Resources',
  },
  '/guides/solar-lighting-selection/': {
    title: 'How to select solar outdoor lights for a B2B order | NICETHRYUN Solar',
    description: 'Select solar outdoor lights for B2B orders. Compare daylight exposure, mounting, motion settings and product specifications before checking a sample.',
    breadcrumb: 'Solar lighting selection', parent: ['Resources', '/resources/'],
  },
  '/inquiry/': {
    title: 'Request a solar lighting quotation | NICETHRYUN Solar',
    heading: 'Your next range starts here.',
    description: 'Request a quotation for selected solar lights. Share the fixture formats, quantities, destination and installation needs for your B2B order.',
    type: 'ContactPage', breadcrumb: 'Quotation brief',
  },
  '/inquiry/thanks/': {
    title: 'Thank you for your inquiry | NICETHRYUN Solar',
    description: 'Your inquiry has been received. Continue exploring the NICETHRYUN solar lighting range while our team reviews your requirements.',
  },
  '/404.html': {
    title: 'Page not found | NICETHRYUN Solar',
    heading: 'Let’s get you back to the range.',
    description: 'This page could not be found. Explore NICETHRYUN solar lighting products, applications and purchasing resources.',
  },
};

const applicationDescriptions = {
  driveway: 'Plan solar driveway lighting for home and small business entrances. Compare wall and separate-panel options for the approach and available daylight.',
  entryway: 'Choose solar entryway lights for doors, gates and side entrances. Compare compact wall and split-panel formats for shaded mounting locations.',
  perimeter: 'Plan solar perimeter lighting for boundary walls and side passages. Compare mounting positions, daylight exposure and motion response for the site.',
  garden: 'Choose solar garden and patio lights for gates, seating and sheltered areas. Compare compact wall lights and separate-panel pendant formats.',
};

const productDescriptions = {
  'nm03-three-head-solar-sensor-light': 'NM03 solar motion sensor wall light with three heads and 128 LEDs. Check wall placement, panel exposure and specifications for outdoor entrances.',
  'multi-head': 'Three-head solar motion sensor wall light with an integrated panel and adjustable heads. Review mounting options for entrances and outdoor gates.',
  'compact-wall': 'NW01 compact solar motion sensor wall light with an integrated panel. Review supplier specifications for side passages, doors and garden gates.',
  'slim-wall': 'NW02 three-sided solar motion sensor wall light with an integrated panel. Review the lamp layout and supplier data for entrances and side passages.',
  'garden-spot': 'Four-leaf solar pendant light with a separate panel for sheltered garden seating and patios. Review the mounting format and supplier specifications.',
  'split-panel': '333 LED split-panel solar motion sensor wall light with four heads. Review the separate panel, cable layout and mounting options for doorways.',
  'solar-flood': '333 LED integrated solar motion sensor wall light with four heads and a top-mounted panel. Review the layout and supplier specifications.',
};

// This release changes the metadata on these named routes. Future content edits can
// declare their own dates on the relevant record. Builds leave both dates intact.
const METADATA_UPDATED_ON = '2026-12-08';

export function normalizePath(value = '/') {
  const path = new URL(value, 'https://path.invalid').pathname.replace(/\/{2,}/g, '/');
  if (path === '/404/' || path === '/404') return '/404.html';
  return path === '/' || /\.[a-z\d]+$/i.test(path) ? path : `${path.replace(/\/$/, '')}/`;
}

export function canonicalPathFor(path) {
  const normalized = normalizePath(path);
  return normalized === '/applications/patio/' ? '/applications/garden/' : normalized;
}

export function isSearchIndexable(value) {
  const path = normalizePath(value);
  return !['/inquiry/thanks/', '/404.html', '/applications/patio/'].includes(path);
}

export function robotsText(domain) {
  // Search and model-training preferences are separate. The existing wildcard
  // policy is preserved; this change does not opt the owner out of training.
  return `User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: ${domain.replace(/\/$/, '')}/sitemap-index.xml\n`;
}

function assetPath(image, imagePaths) {
  if (imagePaths[image]) return imagePaths[image];
  const sourceName = image.replace(/^\/images\//, '');
  if (imagePaths[sourceName]) return imagePaths[sourceName];
  // Application data and the static assets use the same source names, with WebP output.
  if (/^scenes\/.+\.png$/.test(image)) return `/images/${image.replace(/\.png$/, '.webp')}`;
  return /^(https?:\/\/|\/)/.test(image) ? image : `/images/${image}`;
}

function productFor(path, products) {
  return products.find((item) => path === `/products/${item.id}/`);
}

function applicationFor(path, applications) {
  return Object.entries(applications).find(([id]) => path === `/applications/${id === 'entryway' ? 'entry' : id}/`);
}

function productImageUrls(product, domain, imagePaths) {
  const urls = originalProductImages(product).map((image) => new URL(assetPath(image, imagePaths), domain).href);
  return [...new Set(urls)];
}

function knownProductValue(value) {
  const text = String(value ?? '').trim();
  return Boolean(text) && !/^(?:confirm with sample|not specified|to be confirmed|unknown|not available|n\/?a|[-—]+)[.!]?$/i.test(text);
}

function fitMetaDescription(value) {
  let description = String(value).trim().replace(/\s+/g, ' ');
  if (description.length < 120) {
    const separator = /[.!?]$/.test(description) ? ' ' : '. ';
    description += `${separator}Review the product range, compare supplier specifications and prepare your B2B solar lighting quotation.`;
  }
  if (description.length <= 155) return description;
  const prefix = description.slice(0, 155);
  const sentences = [...prefix.matchAll(/[.!?](?=\s|$)/g)];
  const end = sentences.at(-1)?.index;
  if (end >= 119) return prefix.slice(0, end + 1);
  const boundary = prefix.lastIndexOf(' ');
  return `${prefix.slice(0, boundary >= 119 ? boundary : 154).replace(/[,;:\s]+$/, '')}…`;
}

function lastmodDate(value) {
  if (typeof value !== 'string') return undefined;
  const iso = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value);
  if (!iso) return undefined;
  const date = value.slice(0, 10);
  const midnight = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== date) return undefined;
  if (value === date) return date;
  const dateTime = new Date(value);
  return Number.isFinite(dateTime.getTime()) ? dateTime.toISOString() : undefined;
}

export function createSitemapSerializer({ domain, products = [], applications = {}, imagePaths = {} }) {
  return (entry) => {
    const path = canonicalPathFor(entry.url);
    const product = productFor(path, products);
    const [applicationId, application] = applicationFor(path, applications) ?? [];
    const revised = pageDefinitions[path] || productDescriptions[product?.id] || applicationDescriptions[applicationId];
    const lastmod = lastmodDate(product?.updatedAt ?? application?.updatedAt) ?? (revised ? METADATA_UPDATED_ON : undefined);
    const images = product ? productImageUrls(product, domain, imagePaths) : [];
    return {
      ...entry,
      ...(lastmod ? { lastmod } : {}),
      ...(images.length ? { img: images } : {}),
    };
  };
}

/** No guessed commercial terms, ownership, certifications or product identifiers. */
export function createPageSeo(path, data, overrides = {}) {
  const { site, products = [], applications = {}, imagePaths = {}, familyNames = {} } = data;
  const canonicalPath = canonicalPathFor(overrides.canonicalPath || path);
  const url = new URL(canonicalPath, site.domain).href;
  const home = new URL('/', site.domain).href;
  const orgId = `${home}#organization`;
  const websiteId = `${home}#website`;
  const productRecord = productFor(canonicalPath, products);
  const product = productRecord ? localizedProduct(productRecord) : undefined;
  const productImages = product ? productImageUrls(product, site.domain, imagePaths) : [];
  const [applicationId, application] = applicationFor(canonicalPath, applications) ?? [];
  let definition = { ...pageDefinitions[canonicalPath] };
  let crumbs = definition.breadcrumb ? [['Home', '/'], ...(definition.parent ? [definition.parent] : []), [definition.breadcrumb, canonicalPath]] : [];
  if (product) {
    definition = {
      title: `${product.name} | NICETHRYUN Solar`,
      heading: product.name,
      description: product.seoDescription || productDescriptions[product.id] || `${product.name}. Review supplier specifications, mounting information and configuration for a B2B solar lighting quotation.`,
    };
    crumbs = [['Home', '/'], ['Products', '/products/'], [familyNames[product.family] || product.family, `/products/?family=${encodeURIComponent(product.family)}`], [product.name, canonicalPath]];
  } else if (application) {
    definition = {
      title: `${application.label} solar lighting | NICETHRYUN Solar`,
      heading: application.title,
      description: applicationDescriptions[applicationId] || application.intro,
      image: application.image,
    };
    crumbs = [['Home', '/'], ['Applications', '/applications/'], [application.label, canonicalPath]];
  }
  // StaticPage synthesizes titles from decorative H1 copy. Use descriptive route
  // titles for those defaults while preserving an intentionally supplied title.
  const automaticTitles = [site.title, definition.heading && `NICETHRYUN — ${definition.heading}`];
  const title = overrides.title && !automaticTitles.includes(overrides.title)
    ? overrides.title : (definition.title || site.title);
  const automaticDescriptions = [site.description, product?.desc, productRecord?.desc, application?.intro];
  const description = fitMetaDescription(overrides.description && !automaticDescriptions.includes(overrides.description)
    ? overrides.description : (definition.description || site.description));
  const image = productImages[0] || new URL(assetPath(overrides.image || definition.image || site.defaultImage, imagePaths), site.domain).href;
  const organization = {
    '@type': 'Organization', '@id': orgId, name: site.brand, url: home,
    ...(site.contact?.email ? { email: site.contact.email } : {}),
    ...(site.contact?.phone ? { telephone: site.contact.phone } : {}),
  };
  const webpage = {
    '@type': definition.type || 'WebPage', '@id': `${url}#webpage`, url,
    name: title, description, inLanguage: 'en',
    isPartOf: { '@id': websiteId }, publisher: { '@id': orgId },
    ...(crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...(product ? { mainEntity: { '@id': `${url}#product` } } : {}),
  };
  const graph = [
    organization,
    { '@type': 'WebSite', '@id': websiteId, name: site.brand, url: home, inLanguage: 'en', publisher: { '@id': orgId } },
    webpage,
  ];
  if (crumbs.length) graph.push({
    '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map(([name, item], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: new URL(item, site.domain).href,
    })),
  });
  if (product) {
    const model = knownProductValue(product.model) ? String(product.model).trim() : undefined;
    const category = familyNames[product.family];
    const additionalProperty = [
      { label: 'Panel arrangement', value: product.panel },
      { label: 'Installation format', value: product.mount },
      ...productSpecifications(product).filter((spec) => spec.schemaEligible),
    ].filter((spec) => knownProductValue(spec.value)).map(({ label, value, note }) => ({
      '@type': 'PropertyValue', name: label, value, ...(note ? { description: note } : {}),
    }));
    graph.push({
      '@type': 'Product', '@id': `${url}#product`, url, name: product.name,
      description: [product.desc, product.specNote || product.source].filter(Boolean).join(' '),
      brand: { '@id': orgId },
      ...(category ? { category } : {}),
      ...(productImages.length ? { image: productImages } : {}),
      ...(model ? { model, mpn: model } : {}),
      additionalProperty,
    });
  }
  return { title, description, image, canonical: url, canonicalPath, graph: { '@context': 'https://schema.org', '@graph': graph } };
}

export function serializeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
