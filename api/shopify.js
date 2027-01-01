// The old generic storefront proxy was not used by the website.
// Do not allow arbitrary GraphQL through a publicly callable server-side endpoint.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(410).json({ ok: false });
}
