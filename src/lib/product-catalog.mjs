import en from "../i18n/en.json" with { type: "json" };

const localeText = { en };
const translatedFields = ["name", "tag", "short", "desc", "features", "consider", "questions", "metaDescription"];
const localizedLabel = (key, locale) => localeText[locale]?.[key] ?? en[key];
export function productCopy(product, key, locale = 'en') {
  return product.text?.[locale]?.[key] ?? product.text?.en?.[key] ?? product[key];
}

export function localizedProduct(product, locale = 'en') {
  if (!product.text) return product;
  const copy = Object.fromEntries(translatedFields.map((key) => [key, productCopy(product, key, locale)]));
  return { ...product, ...copy };
}

export function productSpecifications(product, locale = 'en') {
  return (product.specs || []).map((spec) => {
    if (Array.isArray(spec)) {
      const [label, value] = spec;
      return { label, value, schemaEligible: Boolean(value) && !/^confirm with sample$/i.test(String(value).trim()) };
    }
    const { key, unit, value, marker, note, status } = spec;
    const label = localizedLabel(`catalogue.spec.${key}`, locale) ?? key.replaceAll('_', ' ');
    const isMissing = value === undefined || value === null || value === '' || ['missing', 'not_specified'].includes(status);
    const isUnconfirmed = ['conflict', 'unconfirmed', 'to_be_confirmed'].includes(status);
    const displayValue = isUnconfirmed ? localizedLabel('catalogue.spec.to_be_confirmed', locale)
      : isMissing ? localizedLabel('catalogue.spec.not_specified', locale)
      : [value, unit].filter((part) => part != null && part !== '').join(' ');
    const explanation = note ? productCopy(product, note, locale) ?? (note.includes(' ') ? note : '') : '';
    return {
      label,
      value: displayValue,
      marker,
      note: explanation,
      schemaEligible: !isMissing && !isUnconfirmed &&
        !/^(not specified|to be confirmed|confirm with sample)$/i.test(displayValue),
    };
  });
}

function productImagePath(product, file) {
  return file.startsWith('/images/') || file.startsWith('products/') ? file : `products/${product.id}/${file}`;
}

const imageDimensions = {
  main: [1600, 1600],
  detail: [1600, 1600],
  scene: [1600, 1200],
  concept: [1920, 1080],
  spec: [1600, 2000],
};
const roleOrder = Object.keys(imageDimensions);

export function productGallery(product, locale = 'en') {
  return (product.images || [])
    .filter((image) => roleOrder.includes(image.role) && typeof image.file === 'string' && image.file)
    .map((image) => {
      const { role, altKey, captionKey, legend } = image;
      const [defaultWidth, defaultHeight] = imageDimensions[role];
      return {
        ...image,
        src: productImagePath(product, image.file),
        thumb: image.thumbnail ? productImagePath(product, image.thumbnail) : undefined,
        width: image.width ?? defaultWidth,
        height: image.height ?? defaultHeight,
        alt: (altKey && productCopy(product, altKey, locale)) || image.alt || productCopy(product, 'name', locale),
        caption: (captionKey && (productCopy(product, captionKey, locale) || localizedLabel(`catalogue.caption.${captionKey}`, locale))) || image.caption || '',
        legend: (legend || []).map(({ marker, key, text }) => ({
          marker, text: productCopy(product, key, locale) ?? text ?? '',
        })).filter((item) => item.text),
      };
    })
    .sort((a, b) => roleOrder.indexOf(a.role) - roleOrder.indexOf(b.role));
}

export function originalProductImages(product, locale = 'en') {
  const gallery = productGallery(product, locale);
  const main = gallery.find((image) => image.role === 'main' && image.evidence === 'photo');
  const detail = gallery.filter((image) => image.role === 'detail' && image.evidence === 'photo');
  return [...new Set([main?.src || product.image, ...detail.map((image) => image.src)].filter(Boolean))].slice(0, 4);
}

export function conceptHeading(image, locale = 'en') {
  const phase = image.file.includes('night') ? 'night_supply' : 'charging';
  return localizedLabel(`catalogue.concept.${phase}`, locale);
}
