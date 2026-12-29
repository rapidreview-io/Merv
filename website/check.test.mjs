// The front door's promises, read from its own config: the root opens the board app, the visitor route proves
// itself with the deployment's secret (from the project's environment, never written here), and nothing else is local.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url)));
const route = (src) => config.routes.find((each) => each.src === src);

test('the root opens the board app', () => {
  assert.equal(route('/').status, 307);
  assert.equal(route('/').headers.Location, '/ui/');
});
test('the old site\'s addresses lead to the new landing, never a dead end', () => {
  assert.deepEqual([route('/index\\.html').status, route('/index\\.html').headers.Location], [308, '/']);
  assert.deepEqual([route('/social\\.png').status, route('/social\\.png').headers.Location], [308, '/ui/og.png']);
  const at = (src) => config.routes.findIndex((each) => each.src === src);
  assert.ok(at('/index\\.html') < config.routes.findLastIndex((each) => each.src === '/(.*)'), 'before the board server is asked');
});
test('only the front page\'s own live board may stand in a frame, and only on this site', () => {
  const framed = config.routes.filter((each) => each.headers?.['X-Frame-Options'] === 'SAMEORIGIN');
  assert.deepEqual([route('/(.*)').headers['X-Frame-Options'], framed.map((each) => each.src)], ['DENY', ['/ui/try/?']]);
});
test('the visitor route sends the proxy secret from the environment', () => {
  const guest = route('/board-guest(/.*)?');
  assert.match(guest.dest, /^https:\/\/merv-board\.eastus2\.cloudapp\.azure\.com\/board-guest\$1$/);
  const [transform] = guest.transforms;
  assert.deepEqual([transform.type, transform.op, transform.target.key, transform.args, transform.env], ['request.headers', 'set', 'x-merv-proxy', '$MERV_GUEST_PROXY_SECRET', ['MERV_GUEST_PROXY_SECRET']]);
});
test('only robots, the sitemap and the favicon are served from here', () => {
  assert.deepEqual(readdirSync(new URL('./public', import.meta.url)).sort(), ['favicon.svg', 'robots.txt', 'sitemap.xml']);
  assert.ok(config.routes.findIndex((each) => each.handle === 'filesystem') < config.routes.length - 1, 'the board app answers everything else');
});
