// Minimal, dependency-free HTML sanitizer for admin-authored content.
//
// We escape every character that has HTML meaning, then re-enable a small,
// fixed allowlist of formatting tags. This neutralises <script>, <iframe>,
// inline event handlers, javascript: URLs and any other injection vector,
// while still rendering paragraphs, headings, lists, links and emphasis.
//
// If you ever need richer markup, swap this for DOMPurify with a strict
// config — do not relax this allowlist.

const ALLOWED_TAGS = new Set([
  'p', 'br', 'b', 'strong', 'i', 'em', 'u',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li',
  'blockquote', 'code', 'pre',
  'a',
]);

const ALLOWED_HREF = /^(https?:\/\/|mailto:|\/[^\s]|#)/i;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Sanitize admin-authored HTML.
 *
 * - Replaces bare newlines with `<br />` first so plain-text input still
 *   renders with line breaks.
 * - Allows only the tags in {@link ALLOWED_TAGS}; everything else (including
 *   `<script>`, `<iframe>`, `<style>`, inline `on*` handlers) is escaped to
 *   text.
 * - For `<a>` tags, keeps only `href` (subject to a scheme allowlist), forces
 *   `rel="noopener noreferrer"` and `target="_blank"`.
 */
export function sanitizeHtml(input: string): string {
  if (!input) return '';
  // Normalise newlines to <br /> for plain-text-with-newlines input.
  const normalised = input.replace(/\r\n?/g, '\n');

  // First pass: escape everything.
  const escaped = normalised
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // Second pass: un-escape only the allowed tags.
  const result = escaped.replace(
    /&lt;(\/?)([a-z0-9]+)([^&]*?)&gt;/gi,
    (_match, slash, tag, rawAttrs) => {
      const lowerTag = String(tag).toLowerCase();
      if (!ALLOWED_TAGS.has(lowerTag)) {
        return _match; // leave escaped
      }
      if (slash) return `</${lowerTag}>`;

      // Self-closing <br>
      if (lowerTag === 'br') return '<br />';

      // <a href="...">
      if (lowerTag === 'a') {
        const hrefMatch = String(rawAttrs).match(/href=&quot;([^&]*?)&quot;/i);
        const href = hrefMatch?.[1] ?? '';
        if (!ALLOWED_HREF.test(href)) return `<a>`;
        return `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">`;
      }

      // Everything else: strip all attributes.
      return `<${lowerTag}>`;
    }
  );

  // Replace plain `\n` (now `\n` between safe tags) with <br /> so admin-
  // typed line breaks render. We do this *after* the un-escape pass so the
  // <br /> we insert isn't itself escaped.
  return result.replace(/\n/g, '<br />');
}
