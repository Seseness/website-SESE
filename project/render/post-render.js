// Auto-extracted from blog-post.html/nl/fr - one exported function per language variant, selected by the caller.
import { POSTS } from '../data/posts.js';

function hasPublishedTranslations(id) {
  return ['en', 'nl', 'fr'].every(lang =>
    POSTS[lang].some(p => p.id === id && p.published && new Date(p.date) <= new Date())
  );
}

export function renderPostView_en(post, allPosts, lang, baseUrl = 'https://www.sese.be') {
  const prefix = lang === 'en' ? '' : '/' + lang;
  const title = post.title + ' | SESE';
  const metaDescription = post.excerpt;
  const canonicalUrl = baseUrl + prefix + '/blog-post.html?p=' + post.id;
  const hreflangLinks = hasPublishedTranslations(post.id) ? [
    { hreflang: 'en', href: baseUrl + '/blog-post.html?p=' + post.id },
    { hreflang: 'nl', href: baseUrl + '/nl/blog-post.html?p=' + post.id },
    { hreflang: 'fr', href: baseUrl + '/fr/blog-post.html?p=' + post.id },
    { hreflang: 'x-default', href: baseUrl + '/blog-post.html?p=' + post.id },
  ] : [];

  const breadcrumbTitle = post.title;
  const ldPostUrl = canonicalUrl;
  const ldImage = baseUrl + '/' + (post.image || 'project/assets/journal-cover-mallorca.jpg').replace(/^\.\.\//, '');
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: ldImage,
    datePublished: new Date(post.date).toISOString(),
    mainEntityOfPage: ldPostUrl,
    author: { '@type': 'Organization', name: 'SESE' },
    publisher: { '@type': 'Organization', name: 'SESE', logo: { '@type': 'ImageObject', url: baseUrl + '/project/assets/logo-mark.png' } },
  };
  const journalLabel = "Blog";
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: journalLabel, item: baseUrl + prefix + '/blog.html' },
      { '@type': 'ListItem', position: 3, name: post.title, item: ldPostUrl },
    ],
  };
  const jsonLd = [blogPostingJsonLd, breadcrumbJsonLd];

function getRelatedPosts(allPosts, currentId) {
  return allPosts
    .filter(p => p.published && new Date(p.date) <= new Date() && p.id !== currentId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

  // Build article header
  const imageHtml = false ? `
    <div class="article-image">
      <div class="img-frame" style="background-image:url('${post.image}');background-color:#EFDFC2;background-size:contain;background-repeat:no-repeat;">
        <div class="img-placeholder" style="background:transparent"></div>
      </div>
    </div>
  ` : '';

  const articleHtml = `
    <div class="article-header">
      <div class="article-meta">
        <span>${post.date}</span>
        <span class="sep">·</span>
        <span>${post.readtime}</span>
        <span class="sep">·</span>
        <span>By SESE</span>
      </div>
      <h1>${post.title}</h1>
      <p class="article-lead">${post.excerpt}</p>
    </div>
    ${imageHtml}
    <div class="article-body">
      ${post.fullBody}
    </div>
    ${post.sources ? `
    <div class="article-sources">
      <h4>Sources &amp; further reading</h4>
      <ol>${post.sources.map(s => `<li>${s}</li>`).join('')}</ol>
    </div>` : ''}
    <hr class="article-divider">
  `;


  const related = getRelatedPosts(allPosts, post.id);
  const relatedHtml = `
    <div class="related-label">More from the blog</div>
    <div class="related-grid">
      ${related.map(r => `
        <a href="blog-post.html?p=${r.id}" class="related-card">
          <div class="related-card-date">${r.date} · ${r.readtime}</div>
          <h4>${r.title}</h4>
          <span class="related-card-link">Read →</span>
        </a>
      `).join('')}
    </div>
  `;


  const _now = new Date();
  const _list = (allPosts || []).filter(p => p.published && !isNaN(new Date(p.date)) && new Date(p.date) <= _now).sort((a, b) => new Date(a.date) - new Date(b.date));
  const _i = _list.findIndex(p => p.id === post.id);
  const _prev = _i > 0 ? _list[_i - 1] : null;
  const _next = _i >= 0 && _i < _list.length - 1 ? _list[_i + 1] : null;
  const navHtml = `
    <nav class="post-nav" aria-label="Blog">
      <a class="post-nav-back" href="blog.html">← All articles</a>
      <div class="post-nav-pn">
        ${_prev ? `<a class="post-nav-link prev" href="blog-post.html?p=${_prev.id}"><span class="post-nav-dir">← Previous article</span><span class="post-nav-title">${_prev.title}</span></a>` : '<span></span>'}
        ${_next ? `<a class="post-nav-link next" href="blog-post.html?p=${_next.id}"><span class="post-nav-dir">Next article →</span><span class="post-nav-title">${_next.title}</span></a>` : '<span></span>'}
      </div>
    </nav>`;
  const topBackHtml = `<a class="post-back-top" href="blog.html">← All articles</a>`;
  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, breadcrumbTitle, articleHtml: articleHtml + navHtml, relatedHtml, ogImage: ldImage };
;
}

export function renderPostView_nl(post, allPosts, lang, baseUrl = 'https://www.sese.be') {
  const prefix = lang === 'en' ? '' : '/' + lang;
  const title = post.title + ' | SESE';
  const metaDescription = post.excerpt;
  const canonicalUrl = baseUrl + prefix + '/blog-post.html?p=' + post.id;
  const hreflangLinks = hasPublishedTranslations(post.id) ? [
    { hreflang: 'en', href: baseUrl + '/blog-post.html?p=' + post.id },
    { hreflang: 'nl', href: baseUrl + '/nl/blog-post.html?p=' + post.id },
    { hreflang: 'fr', href: baseUrl + '/fr/blog-post.html?p=' + post.id },
    { hreflang: 'x-default', href: baseUrl + '/blog-post.html?p=' + post.id },
  ] : [];

  const breadcrumbTitle = post.title;
  const ldPostUrl = canonicalUrl;
  const ldImage = baseUrl + '/' + (post.image || 'project/assets/journal-cover-mallorca.jpg').replace(/^\.\.\//, '');
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: ldImage,
    datePublished: new Date(post.date).toISOString(),
    mainEntityOfPage: ldPostUrl,
    author: { '@type': 'Organization', name: 'SESE' },
    publisher: { '@type': 'Organization', name: 'SESE', logo: { '@type': 'ImageObject', url: baseUrl + '/project/assets/logo-mark.png' } },
  };
  const journalLabel = "Blog";
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: journalLabel, item: baseUrl + prefix + '/blog.html' },
      { '@type': 'ListItem', position: 3, name: post.title, item: ldPostUrl },
    ],
  };
  const jsonLd = [blogPostingJsonLd, breadcrumbJsonLd];

function getRelatedPosts(allPosts, currentId) {
  return allPosts
    .filter(p => p.published && new Date(p.date) <= new Date() && p.id !== currentId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function formatDate(dateStr) {
  const months = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
}

  // Build article header
  const imageHtml = false ? `
    <div class="article-image">
      <div class="img-frame" style="background-image:url('${post.image}');background-color:#EFDFC2;background-size:contain;background-repeat:no-repeat;">
        <div class="img-placeholder" style="background:transparent"></div>
      </div>
    </div>
  ` : '';

  const articleHtml = `
    <div class="article-header">
      <div class="article-meta">
        <span>${formatDate(post.date)}</span>
        <span class="sep">·</span>
        <span>${post.readtime}</span>
        <span class="sep">·</span>
        <span>Door SESE</span>
      </div>
      <h1>${post.title}</h1>
      <p class="article-lead">${post.excerpt}</p>
    </div>
    ${imageHtml}
    <div class="article-body">
      ${post.fullBody}
    </div>
    ${post.sources ? `
    <div class="article-sources">
      <h4>Bronnen &amp; verder lezen</h4>
      <ol>${post.sources.map(s => `<li>${s}</li>`).join('')}</ol>
    </div>` : ''}
    <hr class="article-divider">
  `;


  const related = getRelatedPosts(allPosts, post.id);
  const relatedHtml = `
    <div class="related-label">Meer uit de blog</div>
    <div class="related-grid">
      ${related.map(r => `
        <a href="blog-post.html?p=${r.id}" class="related-card">
          <div class="related-card-date">${formatDate(r.date)} · ${r.readtime}</div>
          <h4>${r.title}</h4>
          <span class="related-card-link">Lees →</span>
        </a>
      `).join('')}
    </div>
  `;


  const _now = new Date();
  const _list = (allPosts || []).filter(p => p.published && !isNaN(new Date(p.date)) && new Date(p.date) <= _now).sort((a, b) => new Date(a.date) - new Date(b.date));
  const _i = _list.findIndex(p => p.id === post.id);
  const _prev = _i > 0 ? _list[_i - 1] : null;
  const _next = _i >= 0 && _i < _list.length - 1 ? _list[_i + 1] : null;
  const navHtml = `
    <nav class="post-nav" aria-label="Blog">
      <a class="post-nav-back" href="blog.html">← Alle artikels</a>
      <div class="post-nav-pn">
        ${_prev ? `<a class="post-nav-link prev" href="blog-post.html?p=${_prev.id}"><span class="post-nav-dir">← Vorig artikel</span><span class="post-nav-title">${_prev.title}</span></a>` : '<span></span>'}
        ${_next ? `<a class="post-nav-link next" href="blog-post.html?p=${_next.id}"><span class="post-nav-dir">Volgend artikel →</span><span class="post-nav-title">${_next.title}</span></a>` : '<span></span>'}
      </div>
    </nav>`;
  const topBackHtml = `<a class="post-back-top" href="blog.html">← Alle artikels</a>`;
  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, breadcrumbTitle, articleHtml: articleHtml + navHtml, relatedHtml, ogImage: ldImage };
;
}

export function renderPostView_fr(post, allPosts, lang, baseUrl = 'https://www.sese.be') {
  const prefix = lang === 'en' ? '' : '/' + lang;
  const title = post.title + ' | SESE';
  const metaDescription = post.excerpt;
  const canonicalUrl = baseUrl + prefix + '/blog-post.html?p=' + post.id;
  const hreflangLinks = hasPublishedTranslations(post.id) ? [
    { hreflang: 'en', href: baseUrl + '/blog-post.html?p=' + post.id },
    { hreflang: 'nl', href: baseUrl + '/nl/blog-post.html?p=' + post.id },
    { hreflang: 'fr', href: baseUrl + '/fr/blog-post.html?p=' + post.id },
    { hreflang: 'x-default', href: baseUrl + '/blog-post.html?p=' + post.id },
  ] : [];

  const breadcrumbTitle = post.title;
  const ldPostUrl = canonicalUrl;
  const ldImage = baseUrl + '/' + (post.image || 'project/assets/journal-cover-mallorca.jpg').replace(/^\.\.\//, '');
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: ldImage,
    datePublished: new Date(post.date).toISOString(),
    mainEntityOfPage: ldPostUrl,
    author: { '@type': 'Organization', name: 'SESE' },
    publisher: { '@type': 'Organization', name: 'SESE', logo: { '@type': 'ImageObject', url: baseUrl + '/project/assets/logo-mark.png' } },
  };
  const journalLabel = "Blog";
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: journalLabel, item: baseUrl + prefix + '/blog.html' },
      { '@type': 'ListItem', position: 3, name: post.title, item: ldPostUrl },
    ],
  };
  const jsonLd = [blogPostingJsonLd, breadcrumbJsonLd];

function getRelatedPosts(allPosts, currentId) {
  return allPosts
    .filter(p => p.published && new Date(p.date) <= new Date() && p.id !== currentId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function formatDate(dateStr) {
  const months = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
}

  // Build article header
  const imageHtml = false ? `
    <div class="article-image">
      <div class="img-frame" style="background-image:url('${post.image}');background-color:#EFDFC2;background-size:contain;background-repeat:no-repeat;">
        <div class="img-placeholder" style="background:transparent"></div>
      </div>
    </div>
  ` : '';

  const articleHtml = `
    <div class="article-header">
      <div class="article-meta">
        <span>${formatDate(post.date)}</span>
        <span class="sep">·</span>
        <span>${post.readtime}</span>
        <span class="sep">·</span>
        <span>Par SESE</span>
      </div>
      <h1>${post.title}</h1>
      <p class="article-lead">${post.excerpt}</p>
    </div>
    ${imageHtml}
    <div class="article-body">
      ${post.fullBody}
    </div>
    ${post.sources ? `
    <div class="article-sources">
      <h4>Sources &amp; lectures complémentaires</h4>
      <ol>${post.sources.map(s => `<li>${s}</li>`).join('')}</ol>
    </div>` : ''}
    <hr class="article-divider">
  `;


  const related = getRelatedPosts(allPosts, post.id);
  const relatedHtml = `
    <div class="related-label">À lire aussi</div>
    <div class="related-grid">
      ${related.map(r => `
        <a href="blog-post.html?p=${r.id}" class="related-card">
          <div class="related-card-date">${formatDate(r.date)} · ${r.readtime}</div>
          <h4>${r.title}</h4>
          <span class="related-card-link">Lire →</span>
        </a>
      `).join('')}
    </div>
  `;


  const _now = new Date();
  const _list = (allPosts || []).filter(p => p.published && !isNaN(new Date(p.date)) && new Date(p.date) <= _now).sort((a, b) => new Date(a.date) - new Date(b.date));
  const _i = _list.findIndex(p => p.id === post.id);
  const _prev = _i > 0 ? _list[_i - 1] : null;
  const _next = _i >= 0 && _i < _list.length - 1 ? _list[_i + 1] : null;
  const navHtml = `
    <nav class="post-nav" aria-label="Blog">
      <a class="post-nav-back" href="blog.html">← Tous les articles</a>
      <div class="post-nav-pn">
        ${_prev ? `<a class="post-nav-link prev" href="blog-post.html?p=${_prev.id}"><span class="post-nav-dir">← Article précédent</span><span class="post-nav-title">${_prev.title}</span></a>` : '<span></span>'}
        ${_next ? `<a class="post-nav-link next" href="blog-post.html?p=${_next.id}"><span class="post-nav-dir">Article suivant →</span><span class="post-nav-title">${_next.title}</span></a>` : '<span></span>'}
      </div>
    </nav>`;
  const topBackHtml = `<a class="post-back-top" href="blog.html">← Tous les articles</a>`;
  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, breadcrumbTitle, articleHtml: articleHtml + navHtml, relatedHtml, ogImage: ldImage };
;
}

export function renderPostView(lang, post, allPosts, baseUrl) {
  if (lang === 'nl') return renderPostView_nl(post, allPosts, lang, baseUrl);
  if (lang === 'fr') return renderPostView_fr(post, allPosts, lang, baseUrl);
  return renderPostView_en(post, allPosts, lang, baseUrl);
}
