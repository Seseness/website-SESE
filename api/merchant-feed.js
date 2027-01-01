import { PRODUCTS } from '../project/data/products.js';
import { PRODUCT_SEO } from '../project/data/product-seo.js';

// Merchant Center primary source. Prices/content are shared with the public
// storefront; the nine Selfnamed products were checked in Shopify on 2027-01-01.
// Shopify does not track inventory for these dropship products; review their
// purchasability and identifiers when supplier availability changes.
// Bundles are intentionally excluded until their Shopify checkout is verified.
const BASE = 'https://www.sese.be';
const LANGS = ['en', 'nl', 'fr'];
const PRODUCTS_FOR_MERCHANT = {
  'cleansing-foam': '213628',
  'hydrating-toner': '213629',
  'vitamin-c-serum': '213630',
  'peptide-serum': '213631',
  'retinol-alt-serum': '213632',
  'firming-day-cream': '213633',
  'ceramide-night-cream': '213634',
  'smoothing-eye-cream': '213635',
  'spf50-stick': '213636',
};
// Actual Shopify variant shipping weights verified 2027-01-01.
const SHIPPING_WEIGHT_G = {
  "cleansing-foam": 305,
  "hydrating-toner": 340,
  "vitamin-c-serum": 160,
  "peptide-serum": 175,
  "retinol-alt-serum": 160,
  "firming-day-cream": 181,
  "ceramide-night-cream": 175,
  "smoothing-eye-cream": 138,
  "spf50-stick": 140
};
const esc = value => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const tag = (name, value) => '<g:' + name + '>' + esc(value) + '</g:' + name + '>';
const imageUrl = src => BASE + '/' + src.replace(/^(?:\.\.\/|\.\/|\/)+/, '');

export function createMerchantFeed(lang) {
  if (!LANGS.includes(lang)) throw new Error('Unsupported language');
  const prefix = lang === 'en' ? '' : '/' + lang;
  const items = Object.entries(PRODUCTS_FOR_MERCHANT).map(([key, sku]) => {
    const p = PRODUCTS[lang][key];
    const seo = PRODUCT_SEO[lang][key];
    if (!p || !seo || !p.imgs?.length) throw new Error('Missing product data: ' + key);
    const price = Number(p.price.replace(/[^\d.,]/g, '').replace(',', '.'));
    if (!Number.isFinite(price) || price <= 0) throw new Error('Invalid price: ' + key);
    const title = 'SESE ' + seo[0].replace(/\s*\|\s*SESE\s*$/, '');
    const attributes = [
      tag('id', 'sese-' + sku),
      tag('title', title),
      tag('description', seo[1]),
      tag('link', BASE + prefix + '/product.html?p=' + encodeURIComponent(key)),
      tag('image_link', imageUrl(p.imgs[0].src)),
      ...p.imgs.slice(1, 11).map(image => tag('additional_image_link', imageUrl(image.src))),
      tag('price', price.toFixed(2) + ' EUR'),
      tag('availability', 'in_stock'),
      tag('condition', 'new'),
      tag('shipping_weight', SHIPPING_WEIGHT_G[key] + ' g'),
      tag('brand', 'SESE'),
      // Selfnamed does not assign GTINs for private label products, and no
      // manufacturer part number or barcode has been verified for these items.
      tag('identifier_exists', 'no'),
    ];
    return '<item>\n' + attributes.map(a => '  ' + a).join('\n') + '\n</item>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n' +
    '<title>SESE Skincare (' + esc(lang.toUpperCase()) + ')</title>\n' +
    '<link>' + BASE + prefix + '/</link>\n' +
    '<description>SESE product catalogue</description>\n' +
    items.join('\n') + '\n</channel>\n</rss>\n';
}

export default function handler(req, res) {
  const lang = req.query.lang || 'en';
  if (!LANGS.includes(lang)) return res.status(400).send('Unsupported language');
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
  return res.status(200).send(createMerchantFeed(lang));
}
