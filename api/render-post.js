import fs from 'node:fs';
import path from 'node:path';
import { POSTS } from '../project/data/posts.js';
import { renderPostView } from '../project/render/post-render.js';

const SHELL_PATH = {
  en: 'blog-post.shell.html',
  nl: 'nl/blog-post.shell.html',
  fr: 'fr/blog-post.shell.html',
};

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function jsonLdScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

const HREFLANG_IDS = ['en', 'nl', 'fr', 'x-default'];

function splice(shell, view, postId) {
  let html = shell;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(view.title)}</title>`);

  html = html.replace(
    /<meta name="description" id="meta-description" content="[^"]*" \/>/,
    `<meta name="description" id="meta-description" content="${escapeAttr(view.metaDescription)}" />`
  );

  html = html.replace(
    /<link rel="canonical" id="canonical-link" href="[^"]*" \/>/,
    `<link rel="canonical" id="canonical-link" href="${escapeAttr(view.canonicalUrl)}" />`
  );

  html = html.replace(/<meta property="og:title" id="og-title" content="[^"]*" \/>/, `<meta property="og:title" id="og-title" content="${escapeAttr(view.title)}" />`);
  html = html.replace(/<meta property="og:description" id="og-description" content="[^"]*" \/>/, `<meta property="og:description" id="og-description" content="${escapeAttr(view.metaDescription)}" />`);
  html = html.replace(/<meta property="og:url" id="og-url" content="[^"]*" \/>/, `<meta property="og:url" id="og-url" content="${escapeAttr(view.canonicalUrl)}" />`);
  html = html.replace(/<meta property="og:image" id="og-image" content="[^"]*" \/>/, `<meta property="og:image" id="og-image" content="${escapeAttr(view.ogImage)}" />`);
  html = html.replace(/<meta name="twitter:title" id="twitter-title" content="[^"]*" \/>/, `<meta name="twitter:title" id="twitter-title" content="${escapeAttr(view.title)}" />`);
  html = html.replace(/<meta name="twitter:description" id="twitter-description" content="[^"]*" \/>/, `<meta name="twitter:description" id="twitter-description" content="${escapeAttr(view.metaDescription)}" />`);
  html = html.replace(/<meta name="twitter:image" id="twitter-image" content="[^"]*" \/>/, `<meta name="twitter:image" id="twitter-image" content="${escapeAttr(view.ogImage)}" />`);

  if (view.hreflangLinks.length) {
    for (const { hreflang, href } of view.hreflangLinks) {
      const re = new RegExp(`<link rel="alternate" hreflang="${hreflang}" id="hreflang-${hreflang}" href="[^"]*" />`);
      html = html.replace(re, `<link rel="alternate" hreflang="${hreflang}" id="hreflang-${hreflang}" href="${escapeAttr(href)}" />`);
    }
  } else {
    for (const hreflang of HREFLANG_IDS) {
      const re = new RegExp(`\\s*<link rel="alternate" hreflang="${hreflang}" id="hreflang-${hreflang}" href="[^"]*" />\\n?`);
      html = html.replace(re, '');
    }
  }

  html = html.replace(
    /<script type="application\/ld\+json" id="ld-json"><\/script>/,
    `<script type="application/ld+json" id="ld-json">${jsonLdScript(view.jsonLd[0])}</script>`
  );
  html = html.replace(
    /<script type="application\/ld\+json" id="ld-json-breadcrumb"><\/script>/,
    `<script type="application/ld+json" id="ld-json-breadcrumb">${jsonLdScript(view.jsonLd[1])}</script>`
  );

  html = html.replace(
    /<span class="current" id="breadcrumb-title">[^<]*<\/span>/,
    `<span class="current" id="breadcrumb-title">${escapeAttr(view.breadcrumbTitle)}</span>`
  );

  html = html.replace(
    /<article id="article-container"><\/article>/,
    `<article id="article-container" data-ssr="true">${view.articleHtml}</article>`
  );

  html = html.replace(
    /<div class="related-section" id="related-section"><\/div>/,
    `<div class="related-section" id="related-section">${view.relatedHtml}</div>`
  );

  // Server-render the language switches, including the article ID for crawlers and no-JS clients.
  html = html.replace(/(<a href=")((?:\.\.\/)?(?:(?:nl|fr)\/)?blog-post\.html)(")/g,
    (_, start, href, end) => `${start}${href}?p=${postId}${end}`);
  // The legacy client fallback only supplies the query when the server has not already done so.
  html = html.replace("a.setAttribute('href', a.getAttribute('href') + window.location.search);",
    "if (!a.getAttribute('href').includes('?')) a.setAttribute('href', a.getAttribute('href') + window.location.search);");

  return html;
}

export default async function handler(req, res) {
  const lang = ['en', 'nl', 'fr'].includes(req.query.lang) ? req.query.lang : 'en';
  const id = /^\d+$/.test(req.query.p || '') ? Number(req.query.p) : NaN;

  const shellPath = path.join(process.cwd(), SHELL_PATH[lang]);
  const shell = fs.readFileSync(shellPath, 'utf-8');

  const langPosts = POSTS[lang];
  const post = langPosts.find(p => p.id === id && p.published && new Date(p.date) <= new Date());
  if (!post) {
    const message = {en: 'Article not found', nl: 'Artikel niet gevonden', fr: 'Article introuvable'}[lang];
    const label = {en: 'Back to the journal', nl: 'Terug naar de blog', fr: 'Retour au journal'}[lang];
    const prefix = lang === 'en' ? '' : '/' + lang;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(404).send(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${message} | SESE</title></head><body style="font-family:Georgia,serif;background:#f8f6f2;color:#29241f;max-width:40rem;margin:10vh auto;padding:2rem"><h1>${message}</h1><p><a href="${prefix}/blog.html">${label}</a></p></body></html>`);
  }

  const view = renderPostView(lang, post, langPosts);
  const html = splice(shell, view, post.id);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(html);
}
