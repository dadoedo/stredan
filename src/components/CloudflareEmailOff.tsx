/**
 * Cloudflare Email Address Obfuscation rewrites emails and mailto: hrefs in
 * HTML before the browser sees them. React then hydrates against a different
 * tree and throws minified error #418. These comments ask Cloudflare to leave
 * the enclosed markup unchanged.
 *
 * The comments are emitted via innerHTML so they survive React's renderer.
 */
export function CloudflareEmailOffStart() {
  return (
    <span
      hidden
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: "<!--email_off-->" }}
    />
  );
}

export function CloudflareEmailOffEnd() {
  return (
    <span
      hidden
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: "<!--/email_off-->" }}
    />
  );
}
