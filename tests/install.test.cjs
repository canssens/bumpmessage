const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname, '../install.js'), 'utf8');

function createInstaller({ navigator = {}, secure = true, protocol = 'https:', installedMode = false } = {}) {
  const elements = new Map();
  const listeners = new Map();
  const document = { activeElement: null, getElementById(id) { return elements.get(id); } };
  for (const id of ['install-button', 'install-help', 'install-help-close', 'install-status', 'smiley-tab']) {
    elements.set(id, {
      hidden: id === 'install-button' || id === 'install-help',
      textContent: '',
      attributes: {},
      handlers: {},
      setAttribute(name, value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; },
      addEventListener(name, callback) { this.handlers[name] = callback; },
      focus() { document.activeElement = this; }
    });
  }
  const media = { matches: installedMode, addEventListener(name, handler) { this.handler = handler; } };
  const window = {
    isSecureContext: secure,
    location: { protocol },
    matchMedia: () => media,
    addEventListener(name, handler) { listeners.set(name, handler); }
  };
  vm.runInNewContext(source, { window, document, navigator, console: { warn() {} } });
  return {
    button: elements.get('install-button'),
    help: elements.get('install-help'),
    close: elements.get('install-help-close'),
    status: elements.get('install-status'),
    document,
    emit(name, event) { listeners.get(name)(event); },
    changeMode(matches) { media.matches = matches; media.handler(); }
  };
}

function installPrompt(outcome = 'accepted') {
  return {
    prompts: 0,
    prevented: false,
    preventDefault() { this.prevented = true; },
    async prompt() { this.prompts++; },
    userChoice: Promise.resolve({ outcome })
  };
}

test('unsupported browsers and insecure pages do not show an install button', () => {
  assert.equal(createInstaller().button.hidden, true);
  assert.equal(createInstaller({ secure: false, navigator: { install() {} } }).button.hidden, true);
  assert.equal(createInstaller({ protocol: 'file:', navigator: { userAgent: 'iPhone' } }).button.hidden, true);
});

test('legacy install prompt is captured and only triggered by a click', async () => {
  const installer = createInstaller();
  const prompt = installPrompt();
  installer.emit('beforeinstallprompt', prompt);
  assert.equal(prompt.prevented, true);
  assert.equal(prompt.prompts, 0);
  assert.equal(installer.button.hidden, false);
  installer.button.focus();
  await installer.button.handlers.click();
  assert.equal(prompt.prompts, 1);
  assert.equal(installer.button.hidden, true);
  assert.equal(installer.document.activeElement, installer.status);
  assert.match(installer.status.textContent, /installed/);
});

test('a canceled legacy prompt is consumed and a new prompt can be used', async () => {
  const installer = createInstaller();
  const first = installPrompt('dismissed');
  installer.emit('beforeinstallprompt', first);
  await installer.button.handlers.click();
  assert.equal(installer.button.hidden, true);
  assert.match(installer.status.textContent, /canceled/);
  await installer.button.handlers.click();
  assert.equal(first.prompts, 1);
  const next = installPrompt();
  installer.emit('beforeinstallprompt', next);
  assert.equal(installer.button.hidden, false);
  await installer.button.handlers.click();
  assert.equal(next.prompts, 1);
});

test('navigator.install is preferred and duplicate clicks are ignored while pending', async () => {
  let calls = 0;
  let resolve;
  const installer = createInstaller({ navigator: {
    install() { calls++; return new Promise(done => { resolve = done; }); }
  } });
  const prompt = installPrompt();
  installer.emit('beforeinstallprompt', prompt);
  const result = installer.button.handlers.click();
  assert.equal(calls, 1);
  assert.equal(installer.button.attributes['aria-disabled'], 'true');
  await installer.button.handlers.click();
  assert.equal(calls, 1);
  assert.equal(prompt.prompts, 0);
  resolve({});
  await result;
  assert.equal(installer.button.hidden, true);
  assert.equal(installer.button.attributes['aria-disabled'], undefined);
});

test('canceling navigator.install allows a retry', async () => {
  const installer = createInstaller({ navigator: {
    install() { return Promise.reject({ name: 'AbortError' }); }
  } });
  await installer.button.handlers.click();
  assert.equal(installer.button.hidden, false);
  assert.match(installer.status.textContent, /canceled/);
});

test('a failing newer install API can fall back to the captured prompt on a new click', async () => {
  const installer = createInstaller({ navigator: {
    install() { return Promise.reject({ name: 'DataError' }); }
  } });
  const prompt = installPrompt();
  installer.emit('beforeinstallprompt', prompt);
  await installer.button.handlers.click();
  assert.equal(prompt.prompts, 0);
  assert.equal(installer.button.hidden, false);
  await installer.button.handlers.click();
  assert.equal(prompt.prompts, 1);
  assert.equal(installer.button.hidden, true);
});

test('iPhone and desktop-mode iPad show dismissible installation instructions', async () => {
  for (const navigator of [{ userAgent: 'iPhone' }, { userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 5 }]) {
    const installer = createInstaller({ navigator });
    assert.equal(installer.button.hidden, false);
    assert.equal(installer.help.hidden, true);
    await installer.button.handlers.click();
    assert.equal(installer.help.hidden, false);
    assert.equal(installer.button.attributes['aria-expanded'], 'true');
    installer.close.handlers.click();
    assert.equal(installer.help.hidden, true);
    assert.equal(installer.document.activeElement, installer.button);
  }
});

test('installed display mode, Apple standalone mode and appinstalled event hide installation UI', async () => {
  assert.equal(createInstaller({ installedMode: true, navigator: { install() {} } }).button.hidden, true);
  assert.equal(createInstaller({ navigator: { userAgent: 'iPhone', standalone: true } }).button.hidden, true);
  const installer = createInstaller({ navigator: { userAgent: 'iPhone' } });
  await installer.button.handlers.click();
  installer.changeMode(true);
  assert.equal(installer.help.hidden, true);
  assert.equal(installer.button.hidden, true);
  installer.changeMode(false);
  assert.equal(installer.button.hidden, false);
  installer.emit('appinstalled');
  assert.equal(installer.button.hidden, true);
});
