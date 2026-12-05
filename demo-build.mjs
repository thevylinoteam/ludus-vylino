import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const output = 'dist';
mkdirSync(output, { recursive: true });
for (const directory of ['css', 'js', 'images', 'webfonts', 'video', 'audio']) {
  cpSync(directory, join(output, directory), { recursive: true });
}
const pages = readdirSync('.').filter((name) => name.endsWith('.html'));
const safe = new Set(pages);
const notice = `<div role="note" style="position:fixed;z-index:2147483647;left:12px;right:12px;bottom:12px;padding:11px 16px;background:#1b1b1b;color:#fff;font:600 14px/1.4 Arial,sans-serif;text-align:center;box-shadow:0 4px 18px #0005">VYLINO design demo · Browse all pages. No real payments or personal credentials. <a href="dashboard.html" style="color:#fff;text-decoration:underline">Customer panel</a> · <a href="https://vylino.com/" style="color:#fff;text-decoration:underline">Visit VYLINO</a> for official enquiries.</div>`;
const guard = `<script>
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('form input, form textarea, form select, form button').forEach(function (el) { el.disabled = true; });
  if (/\\/signin(?:\\.html)?\\/?$/.test(location.pathname)) {
    const form = document.querySelector('.l-f-o__form');
    const email = document.querySelector('#login-email');
    const password = document.querySelector('#login-password');
    const submit = form && form.querySelector('button[type="submit"]');
    if (form && email && password && submit) {
      email.disabled = false; password.disabled = false; submit.disabled = false;
      email.value = 'demo@admin.com'; password.value = 'Admin@1234';
      password.type = 'password';
      form.insertAdjacentHTML('beforebegin', '<p role="note" style="padding:12px;border:1px solid #ddd;margin:15px 0">Customer preview only: <strong>demo@admin.com</strong> / <strong>Admin@1234</strong>. These are public sample values. Do not enter personal credentials.</p>');
    }
  }
});
document.addEventListener('submit', function (event) {
  event.preventDefault(); event.stopImmediatePropagation();
  if (event.target.matches('.l-f-o__form') && /\\/signin(?:\\.html)?\\/?$/.test(location.pathname)) {
    const email = document.querySelector('#login-email').value;
    const password = document.querySelector('#login-password').value;
    if (email === 'demo@admin.com' && password === 'Admin@1234') {
      location.href = 'dashboard.html';
    } else alert('Use the public demo values shown above. No account is created.');
  } else alert('Demo only: this form does not submit or store information.');
}, true);
document.addEventListener('click', function (event) {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (url.origin === location.origin && url.pathname.endsWith('.html') && !${JSON.stringify([...safe])}.includes(url.pathname.slice(1))) {
    event.preventDefault(); event.stopImmediatePropagation();
    alert('This demo page is unavailable. Visit vylino.com for enquiries.');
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
