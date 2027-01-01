import { randomBytes } from 'node:crypto';
import { isIP } from 'node:net';

// Dedicated endpoint: never forwards arbitrary GraphQL supplied by a client.
const STORE = 'ec1qg1-tw.myshopify.com';
const API_VERSION = '2026-10';
const MUTATION = `
  mutation NewsletterSignup($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer { id }
      customerUserErrors { code }
    }
  }
`;

function allowedOrigin(origin) {
  const origins = new Set(['https://sese.be', 'https://www.sese.be']);
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]) {
    if (host && /^[a-z0-9.-]+\.vercel\.app$/i.test(host)) origins.add('https://' + host);
  }
  return typeof origin === 'string' && origins.has(origin);
}

function validEmail(email) {
  return typeof email === 'string' && email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/[\x00-\x1f\x7f]/.test(email);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const reject = (status) => res.status(status).json({ ok: false });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reject(405);
  }
  if (!allowedOrigin(req.headers.origin)) return reject(403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return reject(415);
  if (Number(req.headers['content-length'] || 0) > 1024) return reject(413);

  let body = req.body;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > 1024) return reject(413);
    try { body = JSON.parse(body); } catch { return reject(400); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => key !== 'email') ||
      !validEmail(body.email)) return reject(400);

  // Vercel replaces x-forwarded-for with the client IP; Shopify uses this
  // on server-side customer traffic for its own abuse protection.
  const buyerIP = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (!isIP(buyerIP)) return reject(400);

  const privateToken = process.env.SHOPIFY_NEWSLETTER_PRIVATE_TOKEN;
  const existingToken = process.env.SHOPIFY_STOREFRONT_TOKEN;
  if (!privateToken && !existingToken) return reject(503);
  // Reuse the already protected, existing Storefront credential if present.
  // A scoped private token takes precedence when securely configured.
  const auth = privateToken
    ? { 'Shopify-Storefront-Private-Token': privateToken }
    : { 'X-Shopify-Storefront-Access-Token': existingToken };

  // Preview-only diagnostics: allowlisted categories, never raw upstream data.
  const diagnostic = (category) => {
    if (process.env.VERCEL_ENV === 'preview') console.warn('newsletter:' + category);
  };
  try {
    const response = await fetch(`https://${STORE}/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...auth,
        'Shopify-Storefront-Buyer-IP': buyerIP,
      },
      body: JSON.stringify({
        query: MUTATION,
        variables: { input: {
          email: body.email,
          acceptsMarketing: true,
          password: randomBytes(32).toString('base64url') + '!A1',
        } },
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      diagnostic([401, 403, 429].includes(response.status) ? 'upstream_http_' + response.status : 'upstream_http_error');
      return reject(502);
    }
    const json = await response.json();
    const result = json?.data?.customerCreate;
    if (json?.errors?.length || !result?.customer?.id ||
        !Array.isArray(result.customerUserErrors) || result.customerUserErrors.length !== 0) {
      diagnostic(json?.errors?.some(error => ['ACCESS_DENIED', 'FORBIDDEN'].includes(error?.extensions?.code))
        ? 'access_denied'
        : json?.errors?.length ? 'graphql_error'
        : result?.customerUserErrors?.some(error => error?.code === 'TAKEN') ? 'existing_customer'
        : Array.isArray(result?.customerUserErrors) && result.customerUserErrors.length ? 'customer_rejected'
        : 'unexpected_result');
      // Never reveal whether an email belongs to an existing customer.
      // In particular TAKEN does not prove marketing consent or subscription.
      return reject(502);
    }
    res.status(200).json({ ok: true });
  } catch {
    // No email addresses, generated passwords, tokens or upstream errors in logs.
    diagnostic('upstream_network_or_parse_error');
    return reject(502);
  }
}
