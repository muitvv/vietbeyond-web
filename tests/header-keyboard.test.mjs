import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const headerSource = await readFile(new URL('../src/components/widgets/Header.astro', import.meta.url), 'utf8');
const headerScript = headerSource.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(headerScript, 'Header.astro has a client script');
const runnableScript = ts.transpileModule(headerScript, {
  compilerOptions: { module: ts.ModuleKind.None, target: ts.ScriptTarget.ES2022 },
}).outputText;

class FakeClassList {
  constructor(...names) {
    this.names = new Set(names);
  }

  add(...names) {
    names.forEach((name) => this.names.add(name));
  }

  remove(...names) {
    names.forEach((name) => this.names.delete(name));
  }

  contains(name) {
    return this.names.has(name);
  }

  toggle(name, force) {
    const shouldAdd = force ?? !this.contains(name);
    if (shouldAdd) this.add(name);
    else this.remove(name);
    return shouldAdd;
  }
}

class FakeElement {
  constructor(document, name, { tagName = 'DIV', href, visible = () => true } = {}) {
    this.document = document;
    this.name = name;
    this.tagName = tagName;
    this.href = href;
    this.visible = visible;
    this.classList = new FakeClassList();
    this.attributes = new Map();
    this.listeners = new Map();
    this.children = [];
    this.tabIndex = ['A', 'BUTTON'].includes(tagName) ? 0 : -1;
    this.implicitlyFocusable = false;
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type, listener) {
    this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((entry) => entry !== listener)
    );
  }

  dispatch(type, event = {}) {
    for (const listener of this.listeners.get(type) ?? []) listener({ target: this, ...event });
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  hasAttributeValue(name, value) {
    return this.getAttribute(name) === value;
  }

  getClientRects() {
    return this.visible() ? [{}] : [];
  }

  querySelectorAll() {
    return this.children;
  }

  contains(element) {
    return this === element || this.children.some((child) => child.contains(element));
  }

  closest(selector) {
    if (selector === 'a[href]' && this.tagName === 'A' && this.href) return this;
    return null;
  }

  focus(options) {
    this.focusOptions = options;
    if (this.getClientRects().length) this.document.activeElement = this;
  }

  blur() {
    if (this.document.activeElement === this) this.document.activeElement = this.document.body;
  }
}

function createFixture(width = 375, { locationHref = 'https://vietbeyond.com/', contactHref = '/#contact' } = {}) {
  const documentListeners = new Map();
  const pageTargets = new Map();
  const document = {
    activeElement: null,
    addEventListener(type, listener) {
      const listeners = documentListeners.get(type) ?? [];
      listeners.push(listener);
      documentListeners.set(type, listeners);
    },
    removeEventListener(type, listener) {
      documentListeners.set(
        type,
        (documentListeners.get(type) ?? []).filter((entry) => entry !== listener)
      );
    },
    dispatch(type, event = {}) {
      for (const listener of documentListeners.get(type) ?? []) listener(event);
    },
    getElementById(id) {
      return pageTargets.get(id) ?? null;
    },
    listenerCount(type) {
      return documentListeners.get(type)?.length ?? 0;
    },
  };
  document.body = new FakeElement(document, 'body');
  document.documentElement = new FakeElement(document, 'html');
  document.activeElement = document.body;

  const media = {
    matches: width <= 1023,
    listeners: [],
    addEventListener(type, listener) {
      if (type === 'change') this.listeners.push(listener);
    },
    removeEventListener(type, listener) {
      if (type === 'change') this.listeners = this.listeners.filter((entry) => entry !== listener);
    },
  };
  const windowListeners = new Map();
  const window = {
    location: { href: locationHref, pathname: new URL(locationHref).pathname },
    addEventListener(type, listener) {
      const listeners = windowListeners.get(type) ?? [];
      listeners.push(listener);
      windowListeners.set(type, listeners);
    },
    removeEventListener(type, listener) {
      windowListeners.set(
        type,
        (windowListeners.get(type) ?? []).filter((entry) => entry !== listener)
      );
    },
    matchMedia: () => media,
    getComputedStyle: () => ({ visibility: 'visible' }),
  };

  const header = new FakeElement(document, 'header');
  const nav = new FakeElement(document, 'nav');
  nav.visible = () => !media.matches || !nav.classList.contains('hidden');
  nav.classList.add('hidden');
  const actions = new FakeElement(document, 'fixed-actions');
  actions.classList.add('hidden');
  const logo = new FakeElement(document, 'logo', { tagName: 'A' });
  const languageSwitch = new FakeElement(document, 'language-switch', { tagName: 'A' });
  const toggle = new FakeElement(document, 'toggle', { tagName: 'BUTTON', visible: () => media.matches });
  toggle.setAttribute('aria-expanded', 'false');
  const firstLink = new FakeElement(document, 'first-nav-link', {
    tagName: 'A',
    href: '/#story',
    visible: () => !media.matches || !nav.classList.contains('hidden'),
  });
  const contactLink = new FakeElement(document, 'contact-link', {
    tagName: 'A',
    href: contactHref,
    visible: () => !media.matches || !nav.classList.contains('hidden'),
  });
  const fixedHeaderCta = new FakeElement(document, 'fixed-header-cta', {
    tagName: 'A',
    visible: () => !media.matches || !actions.classList.contains('hidden'),
  });
  const beforeHeader = new FakeElement(document, 'before-header', { tagName: 'A' });
  const obscuredMainCta = new FakeElement(document, 'obscured-main-cta', { tagName: 'A' });
  const pageContact = new FakeElement(document, 'contact-section');
  const pageCrafts = new FakeElement(document, 'crafts-section');
  pageTargets.set('contact', pageContact);
  pageTargets.set('crafts', pageCrafts);
  header.children = [logo, languageSwitch, toggle, firstLink, contactLink, fixedHeaderCta];
  const containsHeaderChild = header.contains.bind(header);
  header.contains = (element) => element === nav || containsHeaderChild(element);
  const documentOrder = [
    beforeHeader,
    logo,
    languageSwitch,
    toggle,
    nav,
    firstLink,
    contactLink,
    fixedHeaderCta,
    obscuredMainCta,
  ];
  header.querySelectorAll = (selector) => (selector === 'nav a[href]' ? [] : header.children);

  const hostElements = new Map([
    ['#header', header],
    ['[data-aw-toggle-menu]', toggle],
    ['#header nav', nav],
    ['#header > div > div:last-child', actions],
  ]);

  class FakeHTMLElement extends FakeElement {
    hasAttribute() {
      return false;
    }
  }

  let AwHeader;
  const registry = {
    get: () => AwHeader,
    define: (name, constructor) => {
      if (name === 'aw-header') AwHeader = constructor;
    },
  };
  vm.runInNewContext(runnableScript, { HTMLElement: FakeHTMLElement, document, window, customElements: registry, URL });
  const host = new AwHeader(document, 'aw-header');
  host.querySelector = (selector) => hostElements.get(selector) ?? null;
  host.querySelectorAll = () => [];
  host.contains = (element) => header.contains(element);
  host.connectedCallback();

  const focusablesInDocument = () =>
    documentOrder.filter(
      (element) => element.getClientRects().length > 0 && (element.tabIndex >= 0 || element.implicitlyFocusable)
    );
  const press = (key, shiftKey = false) => {
    const event = {
      key,
      shiftKey,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
    };
    for (const listener of documentListeners.get('keydown') ?? []) listener(event);
    if (key === 'Tab' && !event.defaultPrevented) {
      const focusables = focusablesInDocument();
      const index = focusables.indexOf(document.activeElement);
      const step = shiftKey ? -1 : 1;
      const nextIndex =
        index === -1 ? (shiftKey ? focusables.length - 1 : 0) : (index + step + focusables.length) % focusables.length;
      focusables[nextIndex]?.focus();
    }
    return event;
  };

  return {
    actions,
    contactLink,
    document,
    fixedHeaderCta,
    firstLink,
    header,
    host,
    logo,
    media,
    nav,
    obscuredMainCta,
    pageCrafts,
    pageContact,
    pageTargets,
    window,
    documentListenerCount: (type) => document.listenerCount(type),
    press,
    resize(nextWidth) {
      media.matches = nextWidth <= 1023;
      media.listeners.forEach((listener) => listener({ matches: media.matches }));
    },
    toggle,
    openMenu() {
      toggle.focus();
      toggle.dispatch('click');
    },
  };
}

test('Escape closes the mobile menu and returns focus to its toggle', () => {
  const fixture = createFixture();
  fixture.openMenu();
  fixture.contactLink.focus();

  fixture.press('Escape');

  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(fixture.document.activeElement, fixture.toggle);
});

test('Tab wraps after the visible fixed header CTA instead of entering the obscured main CTA', () => {
  const fixture = createFixture();
  fixture.openMenu();
  fixture.contactLink.focus();

  fixture.press('Tab');
  assert.equal(
    fixture.document.activeElement,
    fixture.fixedHeaderCta,
    'the fixed CTA inside the open header is in scope'
  );
  fixture.press('Tab');
  assert.notEqual(
    fixture.document.activeElement,
    fixture.obscuredMainCta,
    'the CTA in the covered main content is outside the scope'
  );
  assert.equal(fixture.document.activeElement, fixture.logo, 'focus wraps to the first visible header control');

  fixture.logo.focus();
  fixture.press('Tab', true);
  assert.equal(
    fixture.document.activeElement,
    fixture.fixedHeaderCta,
    'Shift+Tab wraps back to the last visible header control'
  );
});

test('Tab from an implicitly focusable scrollable nav follows native navigation', () => {
  const fixture = createFixture();
  fixture.openMenu();
  fixture.nav.implicitlyFocusable = true;
  fixture.nav.focus();

  const tab = fixture.press('Tab');

  assert.equal(tab.defaultPrevented, false);
  assert.equal(fixture.document.activeElement, fixture.firstLink);
});

test('choosing an in-page menu link closes the menu and focuses its destination', () => {
  const fixture = createFixture();
  fixture.openMenu();

  fixture.nav.dispatch('click', { target: fixture.contactLink });

  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(fixture.document.activeElement, fixture.pageContact);
  assert.equal(fixture.pageContact.focusOptions?.preventScroll, true);
});

test('mobile anchor focus is restored after a redirected Astro page swap', () => {
  const fixture = createFixture(375, {
    locationHref: 'https://vietbeyond.com/vi/',
    contactHref: '/vi#crafts',
  });
  fixture.openMenu();

  fixture.nav.dispatch('click', { target: fixture.contactLink });
  assert.equal(fixture.pageCrafts.focusOptions, undefined, 'focus waits for the replacement page');

  const swappedCrafts = new FakeElement(fixture.document, 'swapped-crafts-section');
  fixture.pageTargets.set('crafts', swappedCrafts);
  fixture.document.activeElement = fixture.document.body;
  fixture.window.location.href = 'https://vietbeyond.com/vi/#crafts';
  fixture.window.location.pathname = '/vi/';
  fixture.document.dispatch('astro:page-load');

  assert.equal(fixture.document.activeElement, swappedCrafts);
  assert.equal(swappedCrafts.focusOptions?.preventScroll, true);
});

test('mobile anchor focus survives the persisted header reconnecting before page load', () => {
  const fixture = createFixture(375, {
    locationHref: 'https://vietbeyond.com/vi/',
    contactHref: '/vi#crafts',
  });
  fixture.openMenu();
  fixture.nav.dispatch('click', { target: fixture.contactLink });

  fixture.host.disconnectedCallback();
  fixture.host.connectedCallback();
  const swappedCrafts = new FakeElement(fixture.document, 'swapped-crafts-section');
  fixture.pageTargets.set('crafts', swappedCrafts);
  fixture.document.activeElement = fixture.document.body;
  fixture.window.location.href = 'https://vietbeyond.com/vi/#crafts';
  fixture.window.location.pathname = '/vi/';
  fixture.document.dispatch('astro:page-load');

  assert.equal(fixture.document.activeElement, swappedCrafts);
  assert.equal(swappedCrafts.focusOptions?.preventScroll, true);
});

test('reconnecting the header binds its menu and keyboard listeners once', () => {
  const fixture = createFixture();
  fixture.host.disconnectedCallback();
  fixture.host.connectedCallback();

  assert.equal(fixture.documentListenerCount('keydown'), 1);
  assert.equal(fixture.documentListenerCount('astro:page-load'), 1);
  fixture.openMenu();
  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'true');
  fixture.press('Escape');
  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(fixture.document.activeElement, fixture.toggle);
});

test('resizing transfers focus only when the previously focused control becomes hidden', () => {
  const fixture = createFixture(1280);
  fixture.contactLink.focus();
  fixture.resize(375);
  assert.equal(fixture.document.activeElement, fixture.toggle, 'a desktop nav link becomes hidden at mobile width');

  fixture.openMenu();
  fixture.toggle.focus();
  fixture.resize(1280);
  assert.equal(fixture.toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(
    fixture.document.activeElement,
    fixture.logo,
    'focus leaves the toggle when it becomes hidden on desktop'
  );
});

test('desktop navigation keeps native Escape and Tab behavior', () => {
  const fixture = createFixture(1280);
  fixture.contactLink.focus();

  const escape = fixture.press('Escape');
  assert.equal(escape.defaultPrevented, false);
  assert.equal(fixture.document.activeElement, fixture.contactLink);

  fixture.fixedHeaderCta.focus();
  const tab = fixture.press('Tab');
  assert.equal(tab.defaultPrevented, false);
  assert.equal(fixture.document.activeElement, fixture.obscuredMainCta);
});
