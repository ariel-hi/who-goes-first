/* global Response */
// Cloudflare Pages Function for /games/*.
//
// Since December 2026 most starting rules are answered on alphabetical lookup pages instead of their
// own page (src/lib/rule-path.ts). Their old URLs, /games/<slug>/, get a permanent redirect to the
// rule's anchor on its lookup page. The map is built with the site (/rule-redirects.json), so it
// always matches the deployed pages. Cloudflare's static _redirects file is capped at 2,000 rules,
// which the legacy board-game redirects already mostly use.
//
// Anything not in the map, and any failure, falls through to the static site unchanged.

let redirects;

export async function onRequest(context) {
  try {
    const url = new URL(context.request.url);
    const match = url.pathname.match(/^\/games\/([a-z0-9-]+)\/?$/);
    if (match) {
      if (!redirects) {
        const response = await context.env.ASSETS.fetch(new URL('/rule-redirects.json', url.origin));
        if (response.ok) redirects = await response.json();
      }
      const target = redirects && Object.hasOwn(redirects, match[1]) ? redirects[match[1]] : undefined;
      if (typeof target === 'string' && target.startsWith('/games/letter/')) {
        const destination = new URL(target, url.origin);
        destination.search = url.search;
        return Response.redirect(destination.href, 301);
      }
    }
  } catch {
    // Serve the static response below.
  }
  return context.next();
}
