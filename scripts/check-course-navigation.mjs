import assert from 'node:assert/strict';

const { APP_URL, BROWSER_DEBUG_URL } = process.env;
assert(APP_URL && BROWSER_DEBUG_URL, 'Set APP_URL and BROWSER_DEBUG_URL for a running app and disposable Chrome session');
const endpoint = new URL(BROWSER_DEBUG_URL);
const tabs = async () => (await fetch(new URL('/json/list', endpoint))).json();
const target = await (await fetch(new URL('/json/new?about:blank', endpoint), { method: 'PUT' })).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let nextId = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result);
};
const call = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true });
  assert(!result.exceptionDetails, JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const wait = async (expression) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await evaluate(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.fail(`Timed out: ${expression}`);
};

try {
  for (const width of [360, 390]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true });
    await call('Page.navigate', { url: APP_URL });
    await wait(`document.body?.innerText.includes('Leçons du cours')`);
    await wait(`!document.body.innerText.includes('Chargement des leçons enregistrées…')`);
    const button = await evaluate(`(() => {
      const element = document.querySelector('[aria-label="Voir les leçons du cours AI-200"]');
      if (!element) return null;
      element.scrollIntoView({ block: 'center' });
      const rect = element.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    })()`);
    assert(button, 'Course hero must offer lesson-list activation');
    const originalUrl = await evaluate('location.href');
    const originalTabs = (await tabs()).map(tab => tab.id).sort();
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...button });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...button });
    await wait(`(() => {
      const heading = document.activeElement;
      const rect = heading?.getBoundingClientRect();
      return heading?.textContent === 'AI-200 · Azure' && rect.top >= 0 && rect.bottom <= innerHeight;
    })()`);
    assert.equal(await evaluate('location.href'), originalUrl, 'Activation must preserve current route');
    assert.deepEqual((await tabs()).map(tab => tab.id).sort(), originalTabs, 'Activation must preserve browser tabs');
    console.log(`PASS ${width}px: course activation focuses visible lesson list in same tab`);
  }
} finally {
  socket.close();
  await fetch(new URL(`/json/close/${target.id}`, endpoint));
}
