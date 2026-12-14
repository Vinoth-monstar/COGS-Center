// MonstarX syncs text source. Serve the encoded artwork as standard binary images for browsers and social crawlers.
export function brandImage(encoded: string, contentType: string) {
  const bytes = Uint8Array.from(atob(encoded.trim()), character => character.charCodeAt(0))
  return new Response(bytes, { headers: {
    'Content-Type': contentType,
    'Content-Length': String(bytes.byteLength),
    'Cache-Control': 'public, max-age=3600',
  } })
}
