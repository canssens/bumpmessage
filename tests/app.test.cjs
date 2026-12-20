const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const exists = file => fs.existsSync(path.join(ROOT, file));
const run = (context, file) => vm.runInContext(read(file), context, { filename: file });

function loadCatalog() {
  const context = vm.createContext({});
  run(context, 'emoji-catalog.js');
  return JSON.parse(vm.runInContext(`JSON.stringify(emojiCategories.flatMap(category =>
    category.emojis.map(([emoji, label]) => ({ emoji, label, asset: emojiAssetPath(emoji) }))))`, context));
}

class Element {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.handlers = {};
    this.style = {};
    this.hidden = false;
    this.value = '';
    const classes = new Set();
    this.classList = {
      toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name); },
      contains(name) { return classes.has(name); }
    };
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, handler) { this.handlers[name] = handler; }
  focus() {}
  contains() { return true; }
  get textContent() { return this.children.map(node => node.textContent).join(''); }
  set textContent(value) { this.children = [{ textContent: value }]; }
}

function createApp(initialEntries = [{}]) {
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element(id));
      return elements.get(id);
    },
    createElement: name => new Element(name),
    createTextNode: textContent => ({ textContent }),
    addEventListener() {}
  };
  const listeners = {};
  const window = {
    addEventListener(name, handler) { listeners[name] = handler; },
    scrollY: 0,
    scrollTo() {}
  };
  const history = {
    entries: [...initialEntries],
    get state() { return this.entries.at(-1); },
    replaceState(state) { this.entries[this.entries.length - 1] = state; },
    pushState(state) { this.entries.push(state); },
    back() {
      this.entries.pop();
      listeners.popstate({ state: this.state });
    }
  };
  const context = vm.createContext({ document, window, navigator: {}, history,
    requestAnimationFrame: () => 1, cancelAnimationFrame() {}, Intl, console });
  run(context, 'emoji-catalog.js');
  run(context, 'app.js');
  return Object.fromEntries(elements);
}

test('each catalog entry has a unique, local SVG and accessible label', () => {
  const entries = loadCatalog();
  assert.ok(entries.length > 0);
  assert.equal(new Set(entries.map(entry => entry.asset)).size, entries.length);
  for (const { emoji, label, asset } of entries) {
    assert.ok(emoji && label);
    assert.match(asset, /^\.\/emojis\/[a-f0-9-]+\.svg$/);
    assert.ok(exists(asset), asset);
    const svg = read(asset);
    assert.match(svg, /<svg\b[^>]*\bviewBox=/i, asset);
    assert.doesNotMatch(svg, /<(?:image|script|foreignObject)\b/i, asset);
  }
  assert.equal(entries.find(entry => entry.emoji === '❤️').asset, './emojis/2764.svg');
});

test('manifest declares existing app icons with the correct PNG dimensions', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'fullscreen');
  assert.ok(exists(manifest.start_url));
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const image = fs.readFileSync(path.join(ROOT, icon.src));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(`${image.readUInt32BE(16)}x${image.readUInt32BE(20)}`, icon.sizes);
  }
});

test('the app explicitly opts out of automatic darkening', () => {
  const html = read('index.html');
  const declaration = '<meta name="color-scheme" content="only light">';
  assert.ok(html.includes(declaration));
  assert.ok(html.indexOf(declaration) < html.indexOf('rel="stylesheet"'));
  assert.match(read('styles.css'), /:root\s*\{[^}]*color-scheme:\s*only light\s*;/);
});

test('service worker pre-caches the app shell and all picker artwork', () => {
  const context = vm.createContext({ self: { addEventListener() {} }, importScripts(file) {
    run(context, file);
  } });
  run(context, 'sw.js');
  const cache = vm.runInContext('APP_SHELL', context);
  assert.equal(new Set(cache).size, cache.length);
  for (const asset of cache) assert.ok(exists(asset), `Missing cached asset: ${asset}`);
  for (const { asset } of loadCatalog()) assert.ok(cache.includes(asset), asset);
  for (const asset of ['./index.html', './app.js', './emoji-catalog.js', './install.js', './styles.css', './manifest.webmanifest']) {
    assert.ok(cache.includes(asset), asset);
  }
});

test('all picker buttons open their matching SVG and return to the picker', () => {
  const app = createApp();
  const buttons = app['emoji-categories'].children.flatMap(section => section.children[1].children);
  assert.equal(buttons.length, loadCatalog().length);
  for (const button of buttons) {
    const image = button.children[0];
    assert.equal(image.tagName, 'img');
    assert.ok(exists(image.src));
    assert.ok(button.attributes['aria-label']);
    button.handlers.click();
    const display = app['display-message'];
    assert.equal(app['display-view'].hidden, false);
    assert.equal(display.children[0].src, image.src);
    assert.equal(display.attributes.role, 'img');
    assert.equal(display.attributes['aria-label'], button.attributes['aria-label']);
    app['back-button'].handlers.click();
    assert.equal(app['display-view'].hidden, true);
    assert.equal(app.picker.hidden, false);
  }
});

test('text entry rejects empty input and limits messages to 50 characters', () => {
  const app = createApp();
  app['text-tab'].handlers.click();
  const input = app['message-input'];
  input.value = '   ';
  app['message-form'].handlers.submit({ preventDefault() {} });
  assert.equal(input.attributes['aria-invalid'], 'true');
  assert.ok(app['message-error'].textContent);
  input.value = '❤️'.repeat(51);
  input.handlers.input();
  assert.equal(input.value, '❤️'.repeat(50));
  assert.equal(app['character-count'].textContent, '50 / 50');
  assert.equal(input.attributes['aria-invalid'], undefined);
});

test('text display preserves words, newlines and plain-text input after going back', () => {
  const app = createApp();
  app['text-tab'].handlers.click();
  const input = app['message-input'];
  const value = 'Bonjour arc-en-ciel\n<b>hello</b>';
  input.value = value;
  app['message-form'].handlers.submit({ preventDefault() {} });
  const display = app['display-message'];
  assert.equal(display.textContent, value);
  assert.deepEqual(display.children.filter(node => node.className === 'display-word').map(node => node.textContent),
    ['Bonjour', 'arc-en-ciel', '<b>hello</b>']);
  assert.equal(display.attributes.role, undefined);
  assert.equal(display.classList.contains('is-emoji'), false);
  app['back-button'].handlers.click();
  assert.equal(app['text-panel'].hidden, false);
  assert.equal(input.value, value);
});

test('all quick messages open immediately without editing the input', () => {
  const app = createApp();
  app['text-tab'].handlers.click();
  const buttons = app['quick-message-grid'].children;
  assert.deepEqual(buttons.map(button => button.textContent), [
    'I love you!', 'Miss you!', "You're the best!", 'Marry me?', 'Big hug!',
    'Amazing!', 'Incredible!', 'Awesome!', 'Congratulations!', 'Happy Birthday!',
    "Let's go!", 'You got this!', 'Never give up!', 'Well done!', 'Go for it!',
    'Hello!', 'Thank you!', 'I agree!', 'OMG!', 'Wow!', '5 min left', '1 min left'
  ]);
  const input = app['message-input'];
  for (const draft of ['', 'My custom message']) {
    input.value = draft;
    input.handlers.input();
    for (const button of buttons) {
      assert.equal(button.type, 'button');
      button.handlers.click();
      assert.equal(app['display-view'].hidden, false);
      assert.equal(app.picker.hidden, true);
      assert.equal(app['display-message'].textContent, button.textContent);
      assert.equal(app['display-message'].classList.contains('is-emoji'), false);
      app['back-button'].handlers.click();
      assert.equal(app['display-view'].hidden, true);
      assert.equal(app['text-panel'].hidden, false);
      assert.equal(input.value, draft);
      assert.equal(app['character-count'].textContent, draft.length + ' / 50');
    }
  }
});

test('reloading a quick message display preserves the separate text draft', () => {
  const app = createApp([
    { bumpMessage: true, view: 'picker', mode: 'text' },
    { bumpMessage: true, view: 'display', mode: 'text', value: 'Amazing!', draft: 'My draft' }
  ]);
  assert.equal(app['display-view'].hidden, false);
  assert.equal(app['display-message'].textContent, 'Amazing!');
  app['back-button'].handlers.click();
  assert.equal(app['text-panel'].hidden, false);
  assert.equal(app['message-input'].value, 'My draft');
  assert.equal(app['character-count'].textContent, '8 / 50');
});
