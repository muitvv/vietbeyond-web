import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// Exercise the production output, including Astro's Markdown layouts and SEO.
// Run after `npm run build`: node --test tests/i18n.test.mjs
const routes = [
  { file: 'index.html', path: '/', locale: 'en', title: 'Vietnamese craft, beyond borders', privacy: 'Privacy' },
  {
    file: 'vi/index.html',
    path: '/vi',
    locale: 'vi',
    title: 'Nghề thủ công Việt, vươn ra thế giới',
    privacy: 'Quyền riêng tư',
  },
  {
    file: 'privacy/index.html',
    path: '/privacy',
    locale: 'en',
    title: 'Privacy',
    privacy: 'Privacy',
    description:
      'The VietBeyond website uses no cookies or tracking. Learn what data GitHub Pages may process and how we handle the emails you send us.',
  },
  {
    file: 'vi/privacy/index.html',
    path: '/vi/privacy',
    locale: 'vi',
    title: 'Quyền riêng tư',
    privacy: 'Quyền riêng tư',
    description:
      'Website VietBeyond không dùng cookie hay công cụ theo dõi. Tìm hiểu về dữ liệu GitHub Pages có thể xử lý và cách chúng tôi dùng email bạn gửi.',
  },
];

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}

function directoryUrl(path) {
  return `${path.replace(/\/$/, '')}/`;
}

for (const route of routes) {
  test(`${route.path} publishes a complete ${route.locale} page with matching locale links and metadata`, async () => {
    const html = await readFile(new URL(`../dist/${route.file}`, import.meta.url), 'utf8');
    const rootTag = html.match(/<html\b[^>]*>/)[0];
    assert.equal(attribute(rootTag, 'lang'), route.locale);
    assert.ok(html.includes(route.title));

    const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => tag);
    const canonical = links.find((tag) => attribute(tag, 'rel') === 'canonical');
    const expectedUrl = `https://vietbeyond.com${directoryUrl(route.path)}`;
    assert.equal(attribute(canonical, 'href'), expectedUrl);
    const basePage = route.path.replace(/^\/vi(?=\/|$)/, '') || '/';
    for (const locale of ['en', 'vi', 'x-default']) {
      const alternate = links.find((tag) => attribute(tag, 'hreflang') === locale);
      const path = `${locale === 'vi' ? '/vi' : ''}${basePage === '/' ? '' : basePage}`;
      assert.equal(attribute(alternate, 'href'), `https://vietbeyond.com${directoryUrl(path)}`);
    }
    const ogUrl = [...html.matchAll(/<meta\b[^>]*>/g)].find(([tag]) => attribute(tag, 'property') === 'og:url');
    assert.equal(attribute(ogUrl[0], 'content'), expectedUrl);
    const ogLocale = [...html.matchAll(/<meta\b[^>]*>/g)].find(([tag]) => attribute(tag, 'property') === 'og:locale');
    assert.equal(attribute(ogLocale[0], 'content'), route.locale === 'vi' ? 'vi_VN' : 'en_US');

    if (route.description) {
      const meta = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => tag);
      for (const [key, value] of [
        ['name', 'description'],
        ['property', 'og:description'],
      ]) {
        const descriptions = meta.filter((tag) => attribute(tag, key) === value);
        assert.deepEqual(
          descriptions.map((tag) => attribute(tag, 'content')),
          [route.description],
          value
        );
      }
    }

    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    const prefix = route.locale === 'vi' ? '/vi' : '';
    assert.ok(footer.includes(`href="${prefix}/privacy/"`));
    assert.ok(footer.includes(route.privacy));
    for (const area of [html.match(/<header\b[\s\S]*?<\/header>/)[0], footer]) {
      for (const anchor of ['story', 'direction', 'crafts', 'makers', 'contact']) {
        // Every existing anchor must keep the current locale.
        if (area.includes(`#${anchor}"`)) {
          assert.ok(area.includes(`href="${directoryUrl(prefix)}#${anchor}"`));
        }
      }
    }

    const switches = [...html.matchAll(/<a\b[^>]*data-language-switch[^>]*>/g)].map(([tag]) => tag);
    assert.equal(switches.length, 4, 'desktop and mobile both offer ENG / VN');
    for (const link of switches) {
      const locale = attribute(link, 'hreflang');
      const path = `${locale === 'vi' ? '/vi' : ''}${basePage === '/' ? '' : basePage}` || '/';
      assert.equal(attribute(link, 'href'), directoryUrl(path));
      assert.equal(attribute(link, 'aria-current'), locale === route.locale ? 'true' : undefined);
    }
    if (basePage === '/') {
      assert.doesNotMatch(
        rootTag,
        /\b2xl:text-\[20px\]/,
        'the 2xl breakpoint must not override the user-set root font size'
      );
      const headline = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]*>/g, '');
      assert.match(headline, route.locale === 'vi' ? /Việt,\s+vươn/ : /craft,\s+beyond/);
      for (const section of ['story', 'direction', 'crafts', 'name', 'makers', 'contact']) {
        assert.ok(html.includes(`id="${section}"`), `${section} section is present`);
      }
      const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(
        ([, content]) => JSON.parse(content)
      );
      assert.equal(schema.find((entry) => entry['@type'] === 'WebSite').inLanguage, route.locale);
      assert.equal(schema.find((entry) => entry['@type'] === 'WebSite').url, expectedUrl);
    }
  });
}

test('shared GitHub Pages 404 offers recovery in both languages without JavaScript', async () => {
  const html = await readFile(new URL('../dist/404.html', import.meta.url), 'utf8');
  assert.ok(html.includes('Sorry, we couldn'));
  assert.ok(html.includes('Không tìm thấy trang này.'));
  assert.match(html, /href="\/"[^>]*lang="en"/);
  assert.match(html, /href="\/vi\/"[^>]*lang="vi"/);
  assert.match(html, /content="[^"]*noindex/);
});

test('sitemap includes both locale homepages and privacy pages', async () => {
  const sitemap = await readFile(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(urls.sort(), routes.map(({ path }) => `https://vietbeyond.com${directoryUrl(path)}`).sort());
});
