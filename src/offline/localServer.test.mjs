import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { createLocalServer } from '../../scripts/local-server.mjs';

test('portable server serves local MIME/HEAD and rejects missing/method/symlink escape', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'rws2-server-'));
  const site = join(temp, 'site'); await mkdir(site);
  await writeFile(join(site, 'index.html'), '<h1>Local</h1>');
  await writeFile(join(site, 'app.js'), 'export default 1');
  await writeFile(join(temp, 'secret.txt'), 'not-public');
  await symlink(join(temp, 'secret.txt'), join(site, 'escape.txt'));
  const server = createLocalServer(site);
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const root = await fetch(base); assert.equal(root.status, 200); assert.match(await root.text(), /Local/);
    const script = await fetch(`${base}/app.js`); assert.match(script.headers.get('content-type'), /javascript/);
    assert.equal(script.headers.get('x-content-type-options'), 'nosniff');
    assert.equal((await fetch(base, { method: 'HEAD' })).headers.get('content-length'), '14');
    assert.equal((await fetch(base, { method: 'POST' })).status, 405);
    assert.equal((await fetch(`${base}/escape.txt`)).status, 403);
    assert.equal((await fetch(`${base}/missing`)).status, 404);
    assert.equal((await fetch(`${base}/%00`)).status, 404);
    assert.equal((await fetch(`${base}/..%5csecret.txt`)).status, 404);
  } finally { await new Promise((resolve) => server.close(resolve)); await rm(temp, { recursive: true, force: true }); }
});
