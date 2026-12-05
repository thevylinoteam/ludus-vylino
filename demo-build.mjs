import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const output = 'dist';
mkdirSync(output, { recursive: true });
for (const directory of ['css', 'js', 'images', 'webfonts', 'video', 'audio']) {
  cpSync(directory, join(output, directory), { recursive: true });
}
const pages = ['index.html', 'index-2.html', 'index-3.html', 'shop-grid-full.html', 'product-detail.html', 'about.html', 'faq.html', '404.html'];
const safe = new Set(pages);
const notice = `<div role="note" style="position:fixed;z-index:2147483647;left:12px;right:12px;bottom:12px;padding:11px 16px;background:#1b1b1b;color:#fff;font:600 14px/1.4 Arial,sans-serif;text-align:center;box-shadow:0 4px 18px #0005">VYLINO design demo · No payments or credentials. <a href="https://vylino.com/" style="color:#fff;text-decoration:underline">Visit VYLINO</a> for official enquiries.</div>`;
const guard = `<script>
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('form input, form textarea, form select, form button').forEach(function (el) { el.disabled = true; });
});
document.addEventListener('submit', function (event) { event.preventDefault(); event.stopImmediatePropagation(); }, true);
document.addEventListener('click', function (event) {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (url.origin === location.origin && url.pathname.endsWith('.html') && !${JSON.stringify([...safe])}.includes(url.pathname.slice(1))) {
    event.preventDefault(); event.stopImmediatePropagation();
    alert('This is a design demo. Purchases, accounts and forms are disabled. Visit vylino.com for enquiries.');
  }
}, true);
</script>`;
for (const page of pages) {
  let html = readFileSync(page, 'utf8');
  html = html.replace(/<head>/i, '<head>\n<meta name="robots" content="noindex, nofollow, noarchive">');
  html = html.replace(/<\/body>/i, `${notice}\n${guard}\n</body>`);
  writeFileSync(join(output, page), html);
}
writeFileSync(join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(output, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n');
