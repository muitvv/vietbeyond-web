import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const sourcePath = process.env.HEADER_SOURCE_PATH ?? new URL('../src/components/widgets/Header.astro', import.meta.url);
const source = await readFile(sourcePath, 'utf8');
const clientScript = source.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(clientScript, 'Header client script exists');

function eventTarget() {
  const listeners = new Map();

  return {
    addEventListener(type, listener) {
      const registered = listeners.get(type) ?? new Set();
      registered.add(listener);
      listeners.set(type, registered);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    dispatch(type, event = {}) {
      for (const listener of listeners.get(type) ?? []) listener.call(this, event);
    },
    listenerCount(type) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

function element(classes = []) {
  const events = eventTarget();
  const classesSet = new Set(classes);
  const attributes = new Map();

  return {
    ...events,
    classList: {
      add(...names) {
        names.forEach((name) => classesSet.add(name));
      },
      remove(...names) {
        names.forEach((name) => classesSet.delete(name));
      },
      toggle(name) {
        if (classesSet.has(name)) {
          classesSet.delete(name);
          return false;
        }
        classesSet.add(name);
        return true;
      },
      contains(name) {
        return classesSet.has(name);
      },
    },
    setAttribute(name, value) {
      attributes.set(name, value);
    },
    getAttribute(name) {
      return attributes.get(name) ?? null;
    },
    hasAttribute(name) {
      return attributes.has(name);
    },
  };
}

function createHeader() {
  const mediaQueries = [];
  const document = eventTarget();
  document.body = element();
  document.documentElement = element();
  document.activeElement = null;

  const window = Object.assign(eventTarget(), {
    location: new URL('https://vietbeyond.com/vi?qa=language#story'),
    scrollY: 549,
    requestAnimationFrame(callback) {
      callback();
    },
    matchMedia(query) {
      const mediaQuery = eventTarget();
      mediaQuery.media = query;
      mediaQueries.push(mediaQuery);
      return mediaQuery;
    },
  });

  const header = element();
  header.setAttribute('data-aw-sticky-header', '');
  const toggle = element();
  const nav = element(['hidden']);
  const actions = element(['hidden']);
  const children = new Map([
    ['#header', header],
    ['[data-aw-toggle-menu]', toggle],
    ['#header nav', nav],
    ['#header > div > div:last-child', actions],
  ]);

  class HeaderHost {
    querySelector(selector) {
      return children.get(selector) ?? null;
    }

    querySelectorAll() {
      return [];
    }

    contains() {
      return false;
    }
  }

  const registeredElements = new Map();
  const customElements = {
    get(name) {
      return registeredElements.get(name);
    },
    define(name, constructor) {
      registeredElements.set(name, constructor);
    },
  };

  const javascript = ts.transpileModule(clientScript, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText;

  runInNewContext(javascript, { HTMLElement: HeaderHost, customElements, document, window, URL });

  const host = new (registeredElements.get('aw-header'))();
  host.connectedCallback();

  return { host, document, window, mediaQueries, header, toggle, nav, actions };
}

function openMenu(fixture) {
  fixture.toggle.dispatch('click');
  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'true');
  assert.ok(fixture.toggle.classList.contains('expanded'));
  assert.ok(fixture.document.body.classList.contains('overflow-hidden'));
  assert.ok(fixture.header.classList.contains('expanded'));
  assert.ok(fixture.nav.classList.contains('hidden') === false);
  assert.ok(fixture.actions.classList.contains('hidden') === false);
}

function assertMenuClosed(fixture) {
  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(fixture.toggle.classList.contains('expanded'), false);
  assert.equal(fixture.document.body.classList.contains('overflow-hidden'), false);
  assert.equal(fixture.header.classList.contains('expanded'), false);
  assert.equal(fixture.header.classList.contains('bg-page'), false);
  assert.ok(fixture.nav.classList.contains('hidden'));
  assert.ok(fixture.actions.classList.contains('hidden'));
}

test('a page swap while the mobile menu is open closes it and releases the scroll lock', () => {
  const fixture = createHeader();
  openMenu(fixture);

  fixture.document.dispatch('astro:before-swap');

  assertMenuClosed(fixture);
});

test('Back within the same page closes the mobile menu and releases the scroll lock', () => {
  const fixture = createHeader();
  openMenu(fixture);

  fixture.window.dispatch('popstate');

  assertMenuClosed(fixture);
});

test('crossing the 1023px breakpoint closes the menu without expanding the header', () => {
  const fixture = createHeader();
  openMenu(fixture);
  assert.equal(fixture.header.classList.contains('h-screen'), false);

  assert.equal(fixture.mediaQueries[0].media, '(max-width: 1023px)');
  fixture.mediaQueries[0].dispatch('change');

  assertMenuClosed(fixture);
  assert.equal(fixture.header.classList.contains('h-screen'), false);
});

test('disconnect removes document, breakpoint, and popstate listeners', () => {
  const fixture = createHeader();
  const mediaQuery = fixture.mediaQueries[0];

  assert.equal(fixture.document.listenerCount('astro:before-swap'), 1);
  assert.equal(fixture.document.listenerCount('astro:page-load'), 1);
  assert.equal(fixture.document.listenerCount('scroll'), 1);
  assert.equal(fixture.window.listenerCount('popstate'), 1);
  assert.equal(mediaQuery.listenerCount('change'), 1);

  fixture.host.disconnectedCallback();

  assert.equal(fixture.document.listenerCount('astro:before-swap'), 0);
  assert.equal(fixture.document.listenerCount('astro:page-load'), 0);
  assert.equal(fixture.document.listenerCount('scroll'), 0);
  assert.equal(fixture.window.listenerCount('popstate'), 0);
  assert.equal(mediaQuery.listenerCount('change'), 0);
});
