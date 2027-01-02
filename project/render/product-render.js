import { PRODUCT_SEO } from '../data/product-seo.js';
// Auto-extracted from product.html/nl/fr - one exported function per language variant, selected by the caller.

const ROUTINE_STEPS = [
  { n:'01', l:'Cleanse' },
  { n:'02', l:'Tone' },
  { n:'03', l:'Treat' },
  { n:'04', l:'Moisturise' },
  { n:'05', l:'Protect' },
];

const ROUTINE_STEPS_NL = [
  { n:'01', l:'Reinigen' },
  { n:'02', l:'Tonen' },
  { n:'03', l:'Behandelen' },
  { n:'04', l:'Hydrateren' },
  { n:'05', l:'Beschermen' },
];

const ROUTINE_STEPS_FR = [
  { n:'01', l:'Nettoyer' },
  { n:'02', l:'Tonifier' },
  { n:'03', l:'Traiter' },
  { n:'04', l:'Hydrater' },
  { n:'05', l:'Protéger' },
];


const PRODUCT_SKU = {"cleansing-foam": "213628", "hydrating-toner": "213629", "vitamin-c-serum": "213630", "peptide-serum": "213631", "retinol-alt-serum": "213632", "firming-day-cream": "213633", "ceramide-night-cream": "213634", "smoothing-eye-cream": "213635", "spf50-stick": "213636"};

export function renderProductView_en(PRODUCTS, key, lang, baseUrl = 'https://www.sese.be') {
  const p = PRODUCTS[key];
  if (!Object.hasOwn(PRODUCTS, key) || !p) return null;

  const prefix = lang === 'en' ? '' : '/' + lang;
  const [title, metaDescription] = PRODUCT_SEO[lang]?.[key] ?? [`${p.name} | SESE`, p.tagline];
  const canonicalUrl = baseUrl + prefix + '/product.html?p=' + key;
  const hreflangLinks = [
    { hreflang: 'en', href: baseUrl + '/product.html?p=' + key },
    { hreflang: 'nl', href: baseUrl + '/nl/product.html?p=' + key },
    { hreflang: 'fr', href: baseUrl + '/fr/product.html?p=' + key },
    { hreflang: 'x-default', href: baseUrl + '/product.html?p=' + key },
  ];

  const ldImage = baseUrl + '/' + p.imgs[0].src.replace(/^\.\.\//, '');
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': canonicalUrl + '#product',
    url: canonicalUrl,
    sku: PRODUCT_SKU[key],
    name: p.name,
    description: metaDescription,
    image: p.imgs.map(im => baseUrl + '/' + im.src.replace(/^\.\.\//, '')),
    brand: { '@type': 'Brand', name: 'SESE' },
    offers: {
      '@type': 'Offer',
      price: p.price.replace('€', ''),
      priceCurrency: 'EUR',
      seller: { '@id': baseUrl + '/#organization' },
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    },
  };

  const shopLabel = "Shop";
  const crumbsHtml = `<a href="collection.html">${shopLabel}</a><span class="sep">·</span><span class="cur">${p.name}</span>`;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: shopLabel, item: baseUrl + prefix + '/collection.html' },
      { '@type': 'ListItem', position: 3, name: p.name, item: canonicalUrl },
    ],
  };
  const jsonLd = [productJsonLd, breadcrumbJsonLd];

  // thumbs html
  const thumbsHtml = p.imgs.map((im, i) =>
    `<button type="button" class="thumb${i===0?' active product-thumb':''}${im.photo?' thumb--photo':''}" ${i===0?'data-product-thumb="'+key+'"':''} aria-label="${p.name} · ${i+1}/${p.imgs.length}" aria-pressed="${i===0?'true':'false'}" data-src="${im.src}" data-bg="${im.bg}" data-photo="${im.photo?'1':''}" style="background-color:${im.bg}"><picture>${i===0?`<img src="/project/assets/cart-thumbs/${key}.webp" alt="" loading="lazy" />`:`<source srcset="${im.src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${im.src}" alt="" loading="lazy" />`}</picture></button>`
  ).join('') + (p.imgs.length < 4 ? `<div class="thumb" style="background-color:${p.color};opacity:0.4;"></div>`.repeat(4-p.imgs.length) : '');

  // chips html
  const chipsHtml = p.chips.map(c => `<span class="chip"><span class="d"></span>${c}</span>`).join('');

  // quick cards
  const quickHtml = p.quickInfo.map(([t,s]) =>
    `<div class="quick"><span class="qi"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg></span><div><div class="qt">${t}</div><div class="qs">${s}</div></div></div>`
  ).join('');

  // routine strip
  const routineSteps = ROUTINE_STEPS.map((s,i) => {
    const isActive = i === p.routineActive;
    return `<div class="step${isActive?' active':''}"><div class="n">${s.n}${isActive?' · This':''}</div><div class="l">${s.l}</div></div>`;
  }).join('');

  // ingredients
  const ingsHtml = p.ingredients.map(ing =>
    `<div class="ing"><span class="swatch" style="background:${ing.bg}">${ing.abbr}</span><div><div class="nm">${ing.nm}</div><div class="ds">${ing.ds}</div></div><span class="pct">${ing.pct}</span></div>`
  ).join('');

  // how to use
  const howHtml = p.howSteps.map((s,i) =>
    `<div class="step2"><span class="num">0${i+1}</span><div><div class="h">${s.h}</div><div class="p">${s.p}</div></div></div>`
  ).join('');

  // benefit stats
  const statsHtml = p.stats.map(s =>
    `<div class="bs"><div class="n">${s.n}<em>${s.suf}</em></div><div class="l">${s.l}</div></div>`
  ).join('');

  // faqs
  const faqsHtml = p.faqs.map((f,i) =>
    `<details class="faq-item"${i===0?' open':''}><summary>${f.q}<span class="ic">+</span></summary><div class="answer">${f.a}</div></details>`
  ).join('');

  // pairs
  const pairsHtml = p.pairs.map(pid => {
    const pp = PRODUCTS[pid];
    if (!pp) return '';
    return `<a class="pcard" href="product.html?p=${pid}">
      <div class="pic2" style="background-color:${pp.color}"><picture><source srcset="${pp.img.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${pp.img}" alt="${pp.name}" loading="lazy" /></picture></div>
      <div class="m">
        <div class="nm">${pp.name}</div>
        <div class="sb">${pp.step}</div>
        <div class="pr"><span class="price">${pp.price}</span><button class="add" data-product="${pid}">Add +</button></div>
      </div>
    </a>`;
  }).join('');

  const bodyHtml = `
  <!-- PDP top -->
  <section class="pdp">
    <div class="gallery">
      <div class="thumbs" id="thumbs">${thumbsHtml}</div>
      <div class="main-img${p.imgs[0].photo?' is-photo':''}" id="main-img-wrap" style="background-color:${p.imgs[0].bg}">
        <div class="corner-r"><div>${p.size}</div></div>
        <picture><source srcset="${p.imgs[0].src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img id="main-img" fetchpriority="high" src="${p.imgs[0].src}" alt="SESE ${p.name}" /></picture>
        
      </div>
    </div>

    <aside class="buy">
      <div class="eyebrow">${p.step}</div>
      <h1>${p.nameBreak}</h1>
      <p class="tagline">${p.tagline}</p>
      <div class="chips">${chipsHtml}</div>
      <div class="pricing">
        <span class="now">${p.price}</span>
        <span class="vol">${p.vol} · ${p.volPrice}</span>
        <span class="stock"><span class="d"></span>Available to order · Preparation from 2 business days</span>
      </div>
      <div class="buy-row">
        <div class="qty">
          <button id="qty-minus">−</button>
          <span class="v" id="qty-val">1</span>
          <button id="qty-plus">+</button>
        </div>
        <button class="add-cart" id="add-cart-btn">
          <span>Add to cart</span>
          <span class="right"><span id="add-price">${p.price}</span><span style="font-size:13px;">→</span></span>
        </button>
      </div>
      <div class="ship-line">
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="13" height="9" rx="1.5"/><path d="M16 10h3l2 3v3h-5"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg></span>Tracked delivery · rates at checkout</span>
        <span style="opacity:0.4;">·</span>
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/><path d="M8 14c1 1 2 1.6 4 1.6"/></svg></span>${p.cosmos ? 'COSMOS Natural Certified' : 'Vegan formula'}</span>
      </div>
      <div class="quick-cards">${quickHtml}</div>
    </aside>
  </section>

  <!-- Routine strip -->
  ${p.routineActive >= 0 ? `
  <section class="routine-strip">
    <div class="heading"><div class="eb">Where it fits</div><h3>Step <em>${ROUTINE_STEPS[p.routineActive].n} · ${ROUTINE_STEPS[p.routineActive].l}</em> in the SESE ritual.</h3></div>
    <div class="steps">${routineSteps}</div>
    <div class="cta"><a href="bundle-contents.html?b=full-ritual">See the complete edit →</a></div>
  </section>` : ''}

  <!-- How to use + FAQ -->
  <section class="section-grid">
    <div>
      <div class="eb">HOW TO USE</div>
      <h2>${p.howTitle}</h2>
      <div class="howto"><div class="steps2">${howHtml}</div></div>
    </div>
    <div>
      <div class="eb">Honest answers</div>
      <h2>${p.faqTitle}</h2>
      <div class="faq-list">${faqsHtml}</div>
    </div>
  </section>

  <!-- Certs -->
  <section class="certs">
    ${p.cosmos ? `<div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/></svg></span><div><div class="t">COSMOS Natural</div><div class="s">Certified</div></div></div>` : ''}
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12c2-4 5-6 7-6s5 2 7 6c-2 4-5 6-7 6s-5-2-7-6z"/><circle cx="12" cy="12" r="2"/></svg></span><div><div class="t">Vegan</div><div class="s">No animal derivatives</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 0114 0v3l1 2H4l1-2v-3z"/><path d="M10 19a2 2 0 004 0"/></svg></span><div><div class="t">Cruelty-free</div><div class="s">Not tested on animals</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5 12a14 14 0 0014 0M12 3v18"/></svg></span><div><div class="t">Gluten-free</div><div class="s">No gluten ingredients</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M4 18l5-12 3 7 2-4 6 9"/></svg></span><div><div class="t">Made in EU</div><div class="s">Produced in Europe</div></div></div>
  </section>

  <!-- Benefit -->
  <section class="benefit">
    <div class="visual" style="background:${p.benefitGrad}">
      <span class="credit">Honest results</span>
      <div class="pull">${p.quote}</div>
    </div>
    <div class="copy">
      <h2>${p.benefitTitle}</h2>
      ${p.benefitBody.map(t=>`<p>${t}</p>`).join('')}
      <div class="benefit-stats">${statsHtml}</div>
    </div>
  </section>


  <!-- INCI -->
  <details class="inci">
    <summary><span>Full ingredient list (INCI)</span><span style="font-size:18px;">+</span></summary>
    <div class="body">
      <div class="eb" style="margin-bottom:12px">Key ingredients</div>
      <div class="ingredients-list" style="margin-bottom:24px;border-bottom:1px solid var(--line-soft);padding-bottom:24px">${ingsHtml}</div>
      ${p.inci}<br><br><em>${p.inciNote}</em>
    </div>
  </details>

  <!-- Pairs with -->
  <section class="pair-with">
    <div class="sec-head">
      <div><div class="eb">Make it a ritual</div><h3>Pairs <em>perfectly</em> with.</h3></div>
      <a href="collection.html" class="all">Shop all products →</a>
    </div>
    <div class="pair-grid">${pairsHtml}</div>
  </section>

  <!-- Footer -->
  <footer class="foot-wrap">
    <div class="page">
      <div class="foot-top">
        <div class="foot-col">
          <div class="foot-wm">S E S E</div>
          <div class="foot-tag">Unlock your skin's <em>timeless beauty.</em></div>
          <div class="foot-contact">
            <a href="mailto:info@sese.be">info@sese.be</a>
          </div>
          <div class="foot-socials">
            <a class="circ" href="https://www.instagram.com/sese.skin.official/" target="_blank" rel="noopener" title="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg></a>
            <a class="circ" href="https://www.facebook.com/profile.php?id=61576537267584" target="_blank" rel="noopener" title="Facebook"><svg viewBox="0 0 24 24"><path d="M14 4h-2a3 3 0 00-3 3v3H7v3h2v8h3v-8h2.5l.5-3H12V7a1 1 0 011-1h2V4z"/></svg></a>
            <a class="circ" href="https://www.tiktok.com/@sese.skin.official?_r=1&amp;_t=ZN-97ebiVk2Zjq" target="_blank" rel="noopener" title="TikTok"><svg viewBox="0 0 24 24"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
          <a class="circ" href="https://www.linkedin.com/company/112362041" target="_blank" rel="noopener" title="LinkedIn"><svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a>
          </div>
          <div style="margin-top:28px">
            <h5 style="margin-bottom:10px">Newsletter</h5>
            <form class="newsletter" onsubmit="handleNewsletterSubmit(event)">
              <input type="email" placeholder="Your email" />
              <button type="submit">Subscribe &rarr;</button>
            </form>
          </div>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>Customer Service</h5>
          <ul>
            <li><a href="faq.html">FAQ</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="shipping.html">Shipping &amp; Delivery</a></li>
            <li><a href="returns.html">Returns &amp; Refunds</a></li>
            <li><a href="https://www.trustpilot.com/review/sese.be" target="_blank" rel="noopener noreferrer">Customer reviews on Trustpilot</a></li>
          </ul>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>About &amp; Policies</h5>
          <ul>
            <li><a href="about.html">About Us</a></li>
            <li><a href="privacy.html">Privacy Policy</a></li>
            <li><a href="terms.html">Terms &amp; Conditions</a></li>
            <li><a href="withdrawal.html">Right of Withdrawal</a></li>
            <li><a href="cookie-policy.html">Cookie Policy</a></li>
            <li><a href="#" onclick="event.preventDefault(); window.seseOpenCookieSettings && window.seseOpenCookieSettings();">Cookie Settings</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bot">
        <div>© 2026 SESE BV<br>Dendermondse Steenweg 76A, 9300 Aalst, Belgium<br>VAT BE 1038.530.401 · RLE Ghent, Dendermonde division</div>
        <div class="pay"><img class="pay-ico" src="/project/assets/pay/bancontact.svg" alt="Bancontact" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/visa-light.svg" alt="Visa" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/master-light.svg" alt="Mastercard" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/maestro.svg" alt="Maestro" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/american_express-light.svg" alt="American Express" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/apple_pay-light.svg" alt="Apple Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/google_pay.svg" alt="Google Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/shopify_pay-light.svg" alt="Shop Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/paypal.svg" alt="PayPal" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/unionpay-light.svg" alt="UnionPay" width="38" height="24" loading="lazy" /></div>
        <div class="lang-foot">
          <a href="nl/product.html" style="color:#2A2620;opacity:0.5">NL</a><span class="sep">·</span><span style="color:#2A2620;font-weight:400">EN</span><span class="sep">·</span><a href="fr/product.html" style="color:#2A2620;opacity:0.5">FR</a>
        </div>
      </div>
    </div>
  </footer>
  `;

  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, crumbsHtml, bodyHtml, ogImage: ldImage };
}

export function renderProductView_nl(PRODUCTS, key, lang, baseUrl = 'https://www.sese.be') {
  const p = PRODUCTS[key];
  if (!Object.hasOwn(PRODUCTS, key) || !p) return null;

  const prefix = lang === 'en' ? '' : '/' + lang;
  const [title, metaDescription] = PRODUCT_SEO[lang]?.[key] ?? [`${p.name} | SESE`, p.tagline];
  const canonicalUrl = baseUrl + prefix + '/product.html?p=' + key;
  const hreflangLinks = [
    { hreflang: 'en', href: baseUrl + '/product.html?p=' + key },
    { hreflang: 'nl', href: baseUrl + '/nl/product.html?p=' + key },
    { hreflang: 'fr', href: baseUrl + '/fr/product.html?p=' + key },
    { hreflang: 'x-default', href: baseUrl + '/product.html?p=' + key },
  ];

  const ldImage = baseUrl + '/' + p.imgs[0].src.replace(/^\.\.\//, '');
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': canonicalUrl + '#product',
    url: canonicalUrl,
    sku: PRODUCT_SKU[key],
    name: p.name,
    description: metaDescription,
    image: p.imgs.map(im => baseUrl + '/' + im.src.replace(/^\.\.\//, '')),
    brand: { '@type': 'Brand', name: 'SESE' },
    offers: {
      '@type': 'Offer',
      price: p.price.replace('€', ''),
      priceCurrency: 'EUR',
      seller: { '@id': baseUrl + '/#organization' },
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    },
  };

  const shopLabel = "Winkel";
  const crumbsHtml = `<a href="collection.html">${shopLabel}</a><span class="sep">·</span><span class="cur">${p.name}</span>`;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: shopLabel, item: baseUrl + prefix + '/collection.html' },
      { '@type': 'ListItem', position: 3, name: p.name, item: canonicalUrl },
    ],
  };
  const jsonLd = [productJsonLd, breadcrumbJsonLd];

  // thumbs html
  const thumbsHtml = p.imgs.map((im, i) =>
    `<button type="button" class="thumb${i===0?' active product-thumb':''}${im.photo?' thumb--photo':''}" ${i===0?'data-product-thumb="'+key+'"':''} aria-label="${p.name} · ${i+1}/${p.imgs.length}" aria-pressed="${i===0?'true':'false'}" data-src="${im.src}" data-bg="${im.bg}" data-photo="${im.photo?'1':''}" style="background-color:${im.bg}"><picture>${i===0?`<img src="/project/assets/cart-thumbs/${key}.webp" alt="" loading="lazy" />`:`<source srcset="${im.src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${im.src}" alt="" loading="lazy" />`}</picture></button>`
  ).join('') + (p.imgs.length < 4 ? `<div class="thumb" style="background-color:${p.color};opacity:0.4;"></div>`.repeat(4-p.imgs.length) : '');

  // chips html
  const chipsHtml = p.chips.map(c => `<span class="chip"><span class="d"></span>${c}</span>`).join('');

  // quick cards
  const quickHtml = p.quickInfo.map(([t,s]) =>
    `<div class="quick"><span class="qi"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg></span><div><div class="qt">${t}</div><div class="qs">${s}</div></div></div>`
  ).join('');

  // routine strip
  const routineStaps = ROUTINE_STEPS_NL.map((s,i) => {
    const isActive = i === p.routineActive;
    return `<div class="step${isActive?' active':''}"><div class="n">${s.n}${isActive?' · Deze':''}</div><div class="l">${s.l}</div></div>`;
  }).join('');

  // ingredients
  const ingsHtml = p.ingredients.map(ing =>
    `<div class="ing"><span class="swatch" style="background:${ing.bg}">${ing.abbr}</span><div><div class="nm">${ing.nm}</div><div class="ds">${ing.ds}</div></div><span class="pct">${ing.pct}</span></div>`
  ).join('');

  // how to use
  const howHtml = p.howStaps.map((s,i) =>
    `<div class="step2"><span class="num">0${i+1}</span><div><div class="h">${s.h}</div><div class="p">${s.p}</div></div></div>`
  ).join('');

  // benefit stats
  const statsHtml = p.stats.map(s =>
    `<div class="bs"><div class="n">${s.n}<em>${s.suf}</em></div><div class="l">${s.l}</div></div>`
  ).join('');

  // faqs
  const faqsHtml = p.faqs.map((f,i) =>
    `<details class="faq-item"${i===0?' open':''}><summary>${f.q}<span class="ic">+</span></summary><div class="answer">${f.a}</div></details>`
  ).join('');

  // pairs
  const pairsHtml = p.pairs.map(pid => {
    const pp = PRODUCTS[pid];
    if (!pp) return '';
    return `<a class="pcard" href="product.html?p=${pid}">
      <div class="pic2" style="background-color:${pp.color}"><picture><source srcset="${pp.img.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${pp.img}" alt="${pp.name}" loading="lazy" /></picture></div>
      <div class="m">
        <div class="nm">${pp.name}</div>
        <div class="sb">${pp.step}</div>
        <div class="pr"><span class="price">${pp.price}</span><button class="add" data-product="${pid}">Toevoegen +</button></div>
      </div>
    </a>`;
  }).join('');

  const bodyHtml = `
  <!-- PDP top -->
  <section class="pdp">
    <div class="gallery">
      <div class="thumbs" id="thumbs">${thumbsHtml}</div>
      <div class="main-img${p.imgs[0].photo?' is-photo':''}" id="main-img-wrap" style="background-color:${p.imgs[0].bg}">
        <div class="corner-r"><div>${p.size}</div></div>
        <picture><source srcset="${p.imgs[0].src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img id="main-img" fetchpriority="high" src="${p.imgs[0].src}" alt="SESE ${p.name}" /></picture>
        
      </div>
    </div>

    <aside class="buy">
      <div class="eyebrow">${p.step}</div>
      <h1>${p.nameBreak}</h1>
      <p class="tagline">${p.tagline}</p>
      <div class="chips">${chipsHtml}</div>
      <div class="pricing">
        <span class="now">${p.price}</span>
        <span class="vol">${p.vol} · ${p.volPrice}</span>
        <span class="stock"><span class="d"></span>Beschikbaar · Voorbereiding vanaf 2 werkdagen</span>
      </div>
      <div class="buy-row">
        <div class="qty">
          <button id="qty-minus">−</button>
          <span class="v" id="qty-val">1</span>
          <button id="qty-plus">+</button>
        </div>
        <button class="add-cart" id="add-cart-btn">
          <span>Toevoegen aan winkelmandje</span>
          <span class="right"><span id="add-price">${p.price}</span><span style="font-size:13px;">→</span></span>
        </button>
      </div>
      <div class="ship-line">
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="13" height="9" rx="1.5"/><path d="M16 10h3l2 3v3h-5"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg></span>Verzending met tracking · tarief bij afrekenen</span>
        <span style="opacity:0.4;">·</span>
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/><path d="M8 14c1 1 2 1.6 4 1.6"/></svg></span>${p.cosmos ? 'COSMOS Natural Gecertificeerd' : 'Vegan formule'}</span>
      </div>
      <div class="quick-cards">${quickHtml}</div>
    </aside>
  </section>

  <!-- Routine strip -->
  ${p.routineActive >= 0 ? `
  <section class="routine-strip">
    <div class="heading"><div class="eb">Waar dit past</div><h3>Stap <em>${ROUTINE_STEPS_NL[p.routineActive].n} · ${ROUTINE_STEPS_NL[p.routineActive].l}</em> in het SESE-ritueel.</h3></div>
    <div class="steps">${routineStaps}</div>
    <div class="cta"><a href="bundle-contents.html?b=full-ritual">Zie de volledige collectie →</a></div>
  </section>` : ''}

  <!-- Gebruiksaanwijzing + Veelgestelde vragen -->
  <section class="section-grid">
    <div>
      <div class="eb">HOE TE GEBRUIKEN</div>
      <h2>${p.howTitle}</h2>
      <div class="howto"><div class="steps2">${howHtml}</div></div>
    </div>
    <div>
      <div class="eb">Eerlijke antwoorden</div>
      <h2>${p.faqTitle}</h2>
      <div class="faq-list">${faqsHtml}</div>
    </div>
  </section>

  <!-- Certs -->
  <section class="certs">
    ${p.cosmos ? `<div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/></svg></span><div><div class="t">COSMOS Natural</div><div class="s">Gecertificeerd</div></div></div>` : ''}
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12c2-4 5-6 7-6s5 2 7 6c-2 4-5 6-7 6s-5-2-7-6z"/><circle cx="12" cy="12" r="2"/></svg></span><div><div class="t">Vegan</div><div class="s">Geen dierlijke afgeleiden</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 0114 0v3l1 2H4l1-2v-3z"/><path d="M10 19a2 2 0 004 0"/></svg></span><div><div class="t">Cruelty-free</div><div class="s">Niet getest op dieren</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5 12a14 14 0 0014 0M12 3v18"/></svg></span><div><div class="t">Glutenvrij</div><div class="s">Zonder gluten</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M4 18l5-12 3 7 2-4 6 9"/></svg></span><div><div class="t">Made in EU</div><div class="s">Geproduceerd in Europa</div></div></div>
  </section>

  <!-- Benefit -->
  <section class="benefit">
    <div class="visual" style="background:${p.benefitGrad}">
      <span class="credit">Honest results</span>
      <div class="pull">${p.quote}</div>
    </div>
    <div class="copy">
      <h2>${p.benefitTitle}</h2>
      ${p.benefitBody.map(t=>`<p>${t}</p>`).join('')}
      <div class="benefit-stats">${statsHtml}</div>
    </div>
  </section>


  <!-- INCI -->
  <details class="inci">
    <summary><span>Volledige ingrediëntenlijst (INCI)</span><span style="font-size:18px;">+</span></summary>
    <div class="body">
      <div class="eb" style="margin-bottom:12px">Key ingredients</div>
      <div class="ingredients-list" style="margin-bottom:24px;border-bottom:1px solid var(--line-soft);padding-bottom:24px">${ingsHtml}</div>
      ${p.inci}<br><br><em>${p.inciNote}</em>
    </div>
  </details>

  <!-- Pairs with -->
  <section class="pair-with">
    <div class="sec-head">
      <div><div class="eb">Maak er een ritueel van</div><h3>Combineert <em>perfect</em> met.</h3></div>
      <a href="collection.html" class="all">Bekijk alle producten →</a>
    </div>
    <div class="pair-grid">${pairsHtml}</div>
  </section>

  <!-- Footer -->
  <footer class="foot-wrap">
    <div class="page">
      <div class="foot-top">
        <div class="foot-col">
          <div class="foot-wm">S E S E</div>
          <div class="foot-tag">Onthul de <em>tijdloze schoonheid</em> van jouw huid.</div>
          <div class="foot-contact">
            <a href="mailto:info@sese.be">info@sese.be</a>
          </div>
          <div class="foot-socials">
            <a class="circ" href="https://www.instagram.com/sese.skin.official/" target="_blank" rel="noopener" title="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg></a>
            <a class="circ" href="https://www.facebook.com/profile.php?id=61576537267584" target="_blank" rel="noopener" title="Facebook"><svg viewBox="0 0 24 24"><path d="M14 4h-2a3 3 0 00-3 3v3H7v3h2v8h3v-8h2.5l.5-3H12V7a1 1 0 011-1h2V4z"/></svg></a>
            <a class="circ" href="https://www.tiktok.com/@sese.skin.official?_r=1&amp;_t=ZN-97ebiVk2Zjq" target="_blank" rel="noopener" title="TikTok"><svg viewBox="0 0 24 24"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
          <a class="circ" href="https://www.linkedin.com/company/112362041" target="_blank" rel="noopener" title="LinkedIn"><svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a>
          </div>
          <div style="margin-top:28px">
            <h5 style="margin-bottom:10px">Nieuwsbrief</h5>
            <form class="newsletter" onsubmit="handleNewsletterSubmit(event)">
              <input type="email" placeholder="Jouw e-mail" />
              <button type="submit">Inschrijven &rarr;</button>
            </form>
          </div>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>Klantenservice</h5>
          <ul>
            <li><a href="faq.html">Veelgestelde vragen</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="shipping.html">Verzending &amp; Levering</a></li>
            <li><a href="returns.html">Retourzendingen &amp; Terugbetalingen</a></li>
            <li><a href="https://www.trustpilot.com/review/sese.be" target="_blank" rel="noopener noreferrer">Klantbeoordelingen op Trustpilot</a></li>
          </ul>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>Over ons &amp; Beleid</h5>
          <ul>
            <li><a href="about.html">Over ons</a></li>
            <li><a href="privacy.html">Privacybeleid</a></li>
            <li><a href="terms.html">Algemene voorwaarden</a></li>
            <li><a href="withdrawal.html">Herroepingsrecht</a></li>
            <li><a href="cookie-policy.html">Cookiebeleid</a></li>
            <li><a href="#" onclick="event.preventDefault(); window.seseOpenCookieSettings && window.seseOpenCookieSettings();">Cookievoorkeuren</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bot">
        <div>© 2026 SESE BV<br>Dendermondse Steenweg 76A, 9300 Aalst, België<br>BTW BE 1038.530.401 · RPR Gent, afdeling Dendermonde</div>
        <div class="pay"><img class="pay-ico" src="/project/assets/pay/bancontact.svg" alt="Bancontact" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/visa-light.svg" alt="Visa" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/master-light.svg" alt="Mastercard" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/maestro.svg" alt="Maestro" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/american_express-light.svg" alt="American Express" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/apple_pay-light.svg" alt="Apple Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/google_pay.svg" alt="Google Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/shopify_pay-light.svg" alt="Shop Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/paypal.svg" alt="PayPal" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/unionpay-light.svg" alt="UnionPay" width="38" height="24" loading="lazy" /></div>
        <div class="lang-foot">
          <span style="color:#2A2620;font-weight:400">NL</span><span class="sep">·</span><a href="../product.html" style="color:#2A2620;opacity:0.5">EN</a><span class="sep">·</span><a href="../fr/product.html" style="color:#2A2620;opacity:0.5">FR</a>
        </div>
      </div>
    </div>
  </footer>
  `;

  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, crumbsHtml, bodyHtml, ogImage: ldImage };
}

export function renderProductView_fr(PRODUCTS, key, lang, baseUrl = 'https://www.sese.be') {
  const p = PRODUCTS[key];
  if (!Object.hasOwn(PRODUCTS, key) || !p) return null;

  const prefix = lang === 'en' ? '' : '/' + lang;
  const [title, metaDescription] = PRODUCT_SEO[lang]?.[key] ?? [`${p.name} | SESE`, p.tagline];
  const canonicalUrl = baseUrl + prefix + '/product.html?p=' + key;
  const hreflangLinks = [
    { hreflang: 'en', href: baseUrl + '/product.html?p=' + key },
    { hreflang: 'nl', href: baseUrl + '/nl/product.html?p=' + key },
    { hreflang: 'fr', href: baseUrl + '/fr/product.html?p=' + key },
    { hreflang: 'x-default', href: baseUrl + '/product.html?p=' + key },
  ];

  const ldImage = baseUrl + '/' + p.imgs[0].src.replace(/^\.\.\//, '');
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': canonicalUrl + '#product',
    url: canonicalUrl,
    sku: PRODUCT_SKU[key],
    name: p.name,
    description: metaDescription,
    image: p.imgs.map(im => baseUrl + '/' + im.src.replace(/^\.\.\//, '')),
    brand: { '@type': 'Brand', name: 'SESE' },
    offers: {
      '@type': 'Offer',
      price: p.price.replace('€', ''),
      priceCurrency: 'EUR',
      seller: { '@id': baseUrl + '/#organization' },
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
    },
  };

  const shopLabel = "Boutique";
  const crumbsHtml = `<a href="collection.html">${shopLabel}</a><span class="sep">·</span><span class="cur">${p.name}</span>`;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + prefix + '/' },
      { '@type': 'ListItem', position: 2, name: shopLabel, item: baseUrl + prefix + '/collection.html' },
      { '@type': 'ListItem', position: 3, name: p.name, item: canonicalUrl },
    ],
  };
  const jsonLd = [productJsonLd, breadcrumbJsonLd];

  // thumbs html
  const thumbsHtml = p.imgs.map((im, i) =>
    `<button type="button" class="thumb${i===0?' active product-thumb':''}${im.photo?' thumb--photo':''}" ${i===0?'data-product-thumb="'+key+'"':''} aria-label="${p.name} · ${i+1}/${p.imgs.length}" aria-pressed="${i===0?'true':'false'}" data-src="${im.src}" data-bg="${im.bg}" data-photo="${im.photo?'1':''}" style="background-color:${im.bg}"><picture>${i===0?`<img src="/project/assets/cart-thumbs/${key}.webp" alt="" loading="lazy" />`:`<source srcset="${im.src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${im.src}" alt="" loading="lazy" />`}</picture></button>`
  ).join('') + (p.imgs.length < 4 ? `<div class="thumb" style="background-color:${p.color};opacity:0.4;"></div>`.repeat(4-p.imgs.length) : '');

  // chips html
  const chipsHtml = p.chips.map(c => `<span class="chip"><span class="d"></span>${c}</span>`).join('');

  // quick cards
  const quickHtml = p.quickInfo.map(([t,s]) =>
    `<div class="quick"><span class="qi"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg></span><div><div class="qt">${t}</div><div class="qs">${s}</div></div></div>`
  ).join('');

  // routine strip
  const routineÉtapes = ROUTINE_STEPS_FR.map((s,i) => {
    const isActive = i === p.routineActive;
    return `<div class="step${isActive?' active':''}"><div class="n">${s.n}${isActive?' · Ici':''}</div><div class="l">${s.l}</div></div>`;
  }).join('');

  // ingredients
  const ingsHtml = p.ingredients.map(ing =>
    `<div class="ing"><span class="swatch" style="background:${ing.bg}">${ing.abbr}</span><div><div class="nm">${ing.nm}</div><div class="ds">${ing.ds}</div></div><span class="pct">${ing.pct}</span></div>`
  ).join('');

  // how to use
  const howHtml = p.howÉtapes.map((s,i) =>
    `<div class="step2"><span class="num">0${i+1}</span><div><div class="h">${s.h}</div><div class="p">${s.p}</div></div></div>`
  ).join('');

  // benefit stats
  const statsHtml = p.stats.map(s =>
    `<div class="bs"><div class="n">${s.n}<em>${s.suf}</em></div><div class="l">${s.l}</div></div>`
  ).join('');

  // faqs
  const faqsHtml = p.faqs.map((f,i) =>
    `<details class="faq-item"${i===0?' open':''}><summary>${f.q}<span class="ic">+</span></summary><div class="answer">${f.a}</div></details>`
  ).join('');

  // pairs
  const pairsHtml = p.pairs.map(pid => {
    const pp = PRODUCTS[pid];
    if (!pp) return '';
    return `<a class="pcard" href="product.html?p=${pid}">
      <div class="pic2" style="background-color:${pp.color}"><picture><source srcset="${pp.img.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img src="${pp.img}" alt="${pp.name}" loading="lazy" /></picture></div>
      <div class="m">
        <div class="nm">${pp.name}</div>
        <div class="sb">${pp.step}</div>
        <div class="pr"><span class="price">${pp.price}</span><button class="add" data-product="${pid}">Ajouter +</button></div>
      </div>
    </a>`;
  }).join('');

  const bodyHtml = `
  <!-- PDP top -->
  <section class="pdp">
    <div class="gallery">
      <div class="thumbs" id="thumbs">${thumbsHtml}</div>
      <div class="main-img${p.imgs[0].photo?' is-photo':''}" id="main-img-wrap" style="background-color:${p.imgs[0].bg}">
        <div class="corner-r"><div>${p.size}</div></div>
        <picture><source srcset="${p.imgs[0].src.replace(/\.(png|jpg)$/,'.webp')}" type="image/webp"><img id="main-img" fetchpriority="high" src="${p.imgs[0].src}" alt="SESE ${p.name}" /></picture>
        
      </div>
    </div>

    <aside class="buy">
      <div class="eyebrow">${p.step}</div>
      <h1>${p.nameBreak}</h1>
      <p class="tagline">${p.tagline}</p>
      <div class="chips">${chipsHtml}</div>
      <div class="pricing">
        <span class="now">${p.price}</span>
        <span class="vol">${p.vol} · ${p.volPrice}</span>
        <span class="stock"><span class="d"></span>Disponible · Préparation à partir de 2 jours ouvrables</span>
      </div>
      <div class="buy-row">
        <div class="qty">
          <button id="qty-minus">−</button>
          <span class="v" id="qty-val">1</span>
          <button id="qty-plus">+</button>
        </div>
        <button class="add-cart" id="add-cart-btn">
          <span>Ajouter au panier</span>
          <span class="right"><span id="add-price">${p.price}</span><span style="font-size:13px;">→</span></span>
        </button>
      </div>
      <div class="ship-line">
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="13" height="9" rx="1.5"/><path d="M16 10h3l2 3v3h-5"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg></span>Livraison suivie · frais au paiement</span>
        <span style="opacity:0.4;">·</span>
        <span class="row"><span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/><path d="M8 14c1 1 2 1.6 4 1.6"/></svg></span>${p.cosmos ? 'Certifié COSMOS Natural' : 'Formule vegan'}</span>
      </div>
      <div class="quick-cards">${quickHtml}</div>
    </aside>
  </section>

  <!-- Routine strip -->
  ${p.routineActive >= 0 ? `
  <section class="routine-strip">
    <div class="heading"><div class="eb">Où cela s'intègre</div><h3>Étape <em>${ROUTINE_STEPS_FR[p.routineActive].n} · ${ROUTINE_STEPS_FR[p.routineActive].l}</em> dans le rituel SESE.</h3></div>
    <div class="steps">${routineÉtapes}</div>
    <div class="cta"><a href="bundle-contents.html?b=full-ritual">Voir l'édition complète →</a></div>
  </section>` : ''}

  <!-- Comment utiliser + FAQ -->
  <section class="section-grid">
    <div>
      <div class="eb">COMMENT L'UTILISER</div>
      <h2>${p.howTitle}</h2>
      <div class="howto"><div class="steps2">${howHtml}</div></div>
    </div>
    <div>
      <div class="eb">Réponses honnêtes</div>
      <h2>${p.faqTitle}</h2>
      <div class="faq-list">${faqsHtml}</div>
    </div>
  </section>

  <!-- Certs -->
  <section class="certs">
    ${p.cosmos ? `<div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M12 3c-3 3-5 6-5 9a5 5 0 0010 0c0-3-2-6-5-9z"/></svg></span><div><div class="t">COSMOS Natural</div><div class="s">Certifié</div></div></div>` : ''}
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12c2-4 5-6 7-6s5 2 7 6c-2 4-5 6-7 6s-5-2-7-6z"/><circle cx="12" cy="12" r="2"/></svg></span><div><div class="t">Vegan</div><div class="s">Sans dérivés animaux</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 0114 0v3l1 2H4l1-2v-3z"/><path d="M10 19a2 2 0 004 0"/></svg></span><div><div class="t">Sans cruauté</div><div class="s">Non testé sur les animaux</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5 12a14 14 0 0014 0M12 3v18"/></svg></span><div><div class="t">Sans gluten</div><div class="s">Sans ingrédients à gluten</div></div></div>
    <div class="cert"><span class="b"><svg viewBox="0 0 24 24"><path d="M4 18l5-12 3 7 2-4 6 9"/></svg></span><div><div class="t">Made in EU</div><div class="s">Produit en Europe</div></div></div>
  </section>

  <!-- Benefit -->
  <section class="benefit">
    <div class="visual" style="background:${p.benefitGrad}">
      <span class="credit">Honest results</span>
      <div class="pull">${p.quote}</div>
    </div>
    <div class="copy">
      <h2>${p.benefitTitle}</h2>
      ${p.benefitBody.map(t=>`<p>${t}</p>`).join('')}
      <div class="benefit-stats">${statsHtml}</div>
    </div>
  </section>


  <!-- INCI -->
  <details class="inci">
    <summary><span>Liste complète des ingrédients (INCI)</span><span style="font-size:18px;">+</span></summary>
    <div class="body">
      <div class="eb" style="margin-bottom:12px">Key ingredients</div>
      <div class="ingredients-list" style="margin-bottom:24px;border-bottom:1px solid var(--line-soft);padding-bottom:24px">${ingsHtml}</div>
      ${p.inci}<br><br><em>${p.inciNote}</em>
    </div>
  </details>

  <!-- Pairs with -->
  <section class="pair-with">
    <div class="sec-head">
      <div><div class="eb">Faites-en un rituel</div><h3>S'associe <em>parfaitement</em> à.</h3></div>
      <a href="collection.html" class="all">Voir tous les produits →</a>
    </div>
    <div class="pair-grid">${pairsHtml}</div>
  </section>

  <!-- Footer -->
  <footer class="foot-wrap">
    <div class="page">
      <div class="foot-top">
        <div class="foot-col">
          <div class="foot-wm">S E S E</div>
          <div class="foot-tag">Révélez la <em>beauté intemporelle</em> de votre peau.</div>
          <div class="foot-contact">
            <a href="mailto:info@sese.be">info@sese.be</a>
          </div>
          <div class="foot-socials">
            <a class="circ" href="https://www.instagram.com/sese.skin.official/" target="_blank" rel="noopener" title="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg></a>
            <a class="circ" href="https://www.facebook.com/profile.php?id=61576537267584" target="_blank" rel="noopener" title="Facebook"><svg viewBox="0 0 24 24"><path d="M14 4h-2a3 3 0 00-3 3v3H7v3h2v8h3v-8h2.5l.5-3H12V7a1 1 0 011-1h2V4z"/></svg></a>
            <a class="circ" href="https://www.tiktok.com/@sese.skin.official?_r=1&amp;_t=ZN-97ebiVk2Zjq" target="_blank" rel="noopener" title="TikTok"><svg viewBox="0 0 24 24"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg></a>
          <a class="circ" href="https://www.linkedin.com/company/112362041" target="_blank" rel="noopener" title="LinkedIn"><svg viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a>
          </div>
          <div style="margin-top:28px">
            <h5 style="margin-bottom:10px">Newsletter</h5>
            <form class="newsletter" onsubmit="handleNewsletterSubmit(event)">
              <input type="email" placeholder="Votre e-mail" />
              <button type="submit">S'abonner &rarr;</button>
            </form>
          </div>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>Service client</h5>
          <ul>
            <li><a href="faq.html">FAQ</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="shipping.html">Livraison &amp; Expédition</a></li>
            <li><a href="returns.html">Retours &amp; Remboursements</a></li>
            <li><a href="https://www.trustpilot.com/review/sese.be" target="_blank" rel="noopener noreferrer">Avis clients sur Trustpilot</a></li>
          </ul>
        </div>
        <div class="foot-divider"></div>
        <div class="foot-col">
          <h5>À propos &amp; Politiques</h5>
          <ul>
            <li><a href="about.html">À propos</a></li>
            <li><a href="privacy.html">Politique de confidentialité</a></li>
            <li><a href="terms.html">Conditions générales</a></li>
            <li><a href="withdrawal.html">Droit de rétractation</a></li>
            <li><a href="cookie-policy.html">Politique de cookies</a></li>
            <li><a href="#" onclick="event.preventDefault(); window.seseOpenCookieSettings && window.seseOpenCookieSettings();">Préférences de Cookies</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bot">
        <div>© 2026 SESE BV<br>Dendermondse Steenweg 76A, 9300 Aalst, Belgique<br>TVA BE 1038.530.401 · RPM Gand, division Termonde</div>
        <div class="pay"><img class="pay-ico" src="/project/assets/pay/bancontact.svg" alt="Bancontact" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/visa-light.svg" alt="Visa" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/master-light.svg" alt="Mastercard" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/maestro.svg" alt="Maestro" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/american_express-light.svg" alt="American Express" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/apple_pay-light.svg" alt="Apple Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/google_pay.svg" alt="Google Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/shopify_pay-light.svg" alt="Shop Pay" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/paypal.svg" alt="PayPal" width="38" height="24" loading="lazy" /><img class="pay-ico" src="/project/assets/pay/unionpay-light.svg" alt="UnionPay" width="38" height="24" loading="lazy" /></div>
        <div class="lang-foot">
          <a href="../nl/product.html" style="color:#2A2620;opacity:0.5">NL</a><span class="sep">·</span><a href="../product.html" style="color:#2A2620;opacity:0.5">EN</a><span class="sep">·</span><span style="color:#2A2620;font-weight:400">FR</span>
        </div>
      </div>
    </div>
  </footer>
  `;

  return { title, metaDescription, canonicalUrl, hreflangLinks, jsonLd, crumbsHtml, bodyHtml, ogImage: ldImage };
}

export function renderProductView(lang, PRODUCTS, key, baseUrl) {
  if (lang === 'nl') return renderProductView_nl(PRODUCTS, key, lang, baseUrl);
  if (lang === 'fr') return renderProductView_fr(PRODUCTS, key, lang, baseUrl);
  return renderProductView_en(PRODUCTS, key, lang, baseUrl);
}
