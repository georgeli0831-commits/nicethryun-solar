import { conceptHeading, productGallery, productSpecifications } from "../product-catalog.mjs";
import { assets, esc } from "./shared.js";

function renderImage(image, loading, thumbnail = false) {
  const useThumbnail = thumbnail && image.thumb;
  const src = useThumbnail ? image.thumb : image.src;
  const width = useThumbnail ? image.thumbnailWidth : image.width;
  const height = useThumbnail ? image.thumbnailHeight : image.height;
  const dimensions = width && height ? ` width="${width}" height="${height}"` : "";
  return `<img src="${esc(assets(src))}" alt="${esc(image.alt)}"${dimensions} loading="${loading}" decoding="async">`;
}

export function renderGallery(product, productImage, assetsForApplication, locale) {
  const gallery = productGallery(product, locale);
  const main = gallery.find((image) => image.role === "main");
  if (!main) {
    const detail = product.detail ? `<button class="thumbnail" data-gallery="${esc(product.detail)}" data-product="${esc(product.id)}" aria-pressed="false" aria-label="Reference drawing"><img src="${esc(assets(product.detail))}" alt="Reference drawing" loading="lazy"></button>` : "";
    const application = assetsForApplication(product.apps[0]);
    return `<div class="detail-gallery"><div class="detail-image" id="detail-image">${productImage(product, "", "eager")}</div><div class="detail-thumbnails"><button class="thumbnail" data-gallery="${esc(product.image)}" data-product="${esc(product.id)}" aria-pressed="true" aria-label="Main product image">${productImage(product)}</button>${detail}<button class="thumbnail" data-gallery="${esc(application)}" data-product="${esc(product.id)}" aria-pressed="false" aria-label="Application scene"><img src="${esc(assets(application))}" alt="Application scene" loading="lazy"></button></div><p class="subtle-note">Supplier product image. Application scenes are illustrative.</p></div>`;
  }

  const thumbnails = gallery.map((image) => `<button type="button" class="thumbnail" data-gallery="${esc(image.src)}" data-gallery-role="${image.role}" data-gallery-alt="${esc(image.alt)}" data-gallery-caption="${esc(image.caption)}" data-gallery-width="${image.width}" data-gallery-height="${image.height}" aria-pressed="${image === main}" aria-label="${esc(image.alt)}">${renderImage(image, "lazy", true)}</button>`).join("");
  return `<div class="detail-gallery product-gallery"><div class="detail-image" id="detail-image" data-image-role="${main.role}">${renderImage(main, "eager")}</div><p id="detail-image-caption" class="subtle-note product-gallery-caption" aria-live="polite"${main.caption ? "" : " hidden"}>${esc(main.caption)}</p><div class="detail-thumbnails" role="group" aria-label="Product gallery">${thumbnails}</div><p class="subtle-note">Supplier product image. Application scenes are illustrative.</p></div>`;
}

export function renderSpecification(product, locale) {
  const rows = productSpecifications(product, locale).map((specification) => {
    const { label, value, note, marker } = specification;
    const number = marker ? `<span class="product-image-marker">${esc(marker)}</span>` : "";
    return `<tr><th scope="row">${number}${esc(label)}</th><td>${esc(value)}${note ? `<small>${esc(note)}</small>` : ""}</td></tr>`;
  }).join("");
  if (!rows) return "";
  return `<section class="product-specification" aria-labelledby="product-specification-title"><p class="eyebrow blue-text">PRODUCT SPECIFICATION</p><h2 id="product-specification-title">Know what you are selecting.</h2><table class="product-specification-table"><tbody>${rows}</tbody></table><p class="subtle-note">${esc(product.specNote || product.source)}</p></section>`;
}

export function renderConcepts(product, locale) {
  const conceptImages = productGallery(product, locale).filter(({ role }) => role === "concept");
  if (!conceptImages.length) return "";
  const figures = conceptImages.map((image) => {
    const legend = image.legend.length ? `<ol>${image.legend.map(({ marker, text }) => `<li value="${marker}">${esc(text)}</li>`).join("")}</ol>` : "";
    return `<figure>${renderImage(image, "lazy")}<figcaption><h3>${esc(conceptHeading(image, locale))}</h3><p>${esc(image.caption || "Illustrative concept")}</p>${legend}</figcaption></figure>`;
  }).join("");
  return `<section class="product-concepts" aria-labelledby="product-concepts-title"><h2 id="product-concepts-title">Inside the light</h2><div class="product-concept-grid">${figures}</div></section>`;
}
