import fs from 'node:fs';
import path from 'node:path';
import { BUNDLE_SEO } from '../project/data/bundle-seo.js';
import { PRODUCTS } from '../project/data/products.js';

const BASE = 'https://www.sese.be';
const LANGS = ['en', 'nl', 'fr'];
const prefix = lang => lang === 'en' ? '' : '/' + lang;
const page = (lang, key) => BASE + prefix(lang) + '/bundle-contents.html?b=' + key;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function handler(req, res) {
  const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'en';
  const requested = req.query.b;
  const key = requested || 'forever-routine';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (typeof key !== 'string' || !Object.hasOwn(BUNDLE_SEO, key)) {
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(404).send('<!doctype html><meta charset="utf-8"><title>SESE | 404</title><a href="' + prefix(lang) + '/collection.html#bundles">SESE</a>');
  }
  const bundle = BUNDLE_SEO[key];
  const [title, description] = bundle.seo[lang];
  const canonical = page(lang, key);
  const image = BASE + '/project/assets/products-new/' + bundle.image;
  const shell = fs.readFileSync(path.join(process.cwd(), prefix(lang).slice(1), 'bundle-contents.shell.html'), 'utf8');
  let html = shell.replace('<html lang="' + lang + '">', '<html lang="' + lang + '" data-bundle-seo>')
    .replace(/<title>[^<]*<\/title>/, '<title>' + esc(title) + '</title>')
    .replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="' + esc(description) + '" />')
    .replace(/(<link rel="canonical" id="canonical-link" href=")[^"]*"/, '$1' + esc(canonical) + '"');
  for (const locale of [...LANGS, 'x-default']) {
    const re = new RegExp('(<link rel="alternate" hreflang="' + locale + '" id="hreflang-' + locale + '" href=")[^"]*"');
    html = html.replace(re, '$1' + esc(page(locale === 'x-default' ? 'en' : locale, key)) + '"');
  }
  const social = [
    ['property', 'og:type', 'website'], ['property', 'og:site_name', 'SESE'],
    ['property', 'og:title', title], ['property', 'og:description', description],
    ['property', 'og:url', canonical], ['property', 'og:image', image],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', title],
    ['name', 'twitter:description', description], ['name', 'twitter:image', image]
  ].map(([attr, name, value]) => '<meta ' + attr + '="' + name + '" content="' + esc(value) + '" />').join('\n  ');
  const collectionUrl = BASE + prefix(lang) + '/collection.html#bundles';
  const labels = { en: ['Home', 'Routines'], nl: ['Home', 'Routines'], fr: ['Accueil', 'Routines'] }[lang];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage', '@id': canonical + '#page',
        url: canonical, name: title, description, inLanguage: lang,
        primaryImageOfPage: { '@type': 'ImageObject', url: image },
        publisher: { '@id': BASE + '/#organization' },
        mainEntity: { '@id': canonical + '#products' },
        breadcrumb: { '@id': canonical + '#breadcrumb' }
      },
      {
        '@type': 'ItemList', '@id': canonical + '#products', name: bundle.name,
        numberOfItems: bundle.products.length,
        itemListElement: bundle.products.map((p, index) => ({
          '@type': 'ListItem', position: index + 1,
          name: PRODUCTS[lang][p].name,
          url: BASE + prefix(lang) + '/product.html?p=' + p
        }))
      },
      {
        '@type': 'BreadcrumbList', '@id': canonical + '#breadcrumb',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: labels[0], item: BASE + prefix(lang) + '/' },
          { '@type': 'ListItem', position: 2, name: labels[1], item: collectionUrl },
          { '@type': 'ListItem', position: 3, name: bundle.name, item: canonical }
        ]
      }
    ]
  };
  html = html.replace('</head>', social + '\n<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>\n</head>');
  // Existing interactive bundle markup still renders as usual. Provide useful
  // content for visitors without JavaScript, with actual product links.
  const list = bundle.products.map(p => '<li><a href="' + prefix(lang) + '/product.html?p=' + p + '">' + esc(PRODUCTS[lang][p].name) + '</a></li>').join('');
  html = html.replace('<div id="root"></div>', '<div id="root"><noscript><section class="bundle-hero-text"><h1>' + esc(bundle.name) + '</h1><p>' + esc(description) + '</p><ul>' + list + '</ul></section></noscript></div>');
  html = html.replace(/(<a\b[^>]*\bhref="(?:\.\.\/|nl\/|fr\/|\.\.\/nl\/|\.\.\/fr\/)?bundle-contents\.html)(")/g, '$1?b=' + key + '$2');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(html);
}
