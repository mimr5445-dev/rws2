import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const output = resolve('artifacts');
const bundle = resolve(output, 'rws2-local');
// Only regenerate the fixed build-output folder, never user scene/content files.
await mkdir(output, { recursive: true });
await rm(bundle, { recursive: true, force: true });
await mkdir(bundle, { recursive: true });
await cp('dist', resolve(bundle, 'site'), { recursive: true });
await cp('scripts/local-server.mjs', resolve(bundle, 'local-server.mjs'));
await cp('docs/operations/LOCAL-RUN-AR.md', resolve(bundle, 'START-HERE-AR.md'));
await cp('LICENSE', resolve(bundle, 'ENGINE-LICENSE.txt'));
await mkdir(resolve(bundle, 'notices'));
for (const [source, target] of [
  ['node_modules/cesium/LICENSE.md', 'CESIUM-LICENSE.md'],
  ['node_modules/cesium/ThirdParty.json', 'CESIUM-ThirdParty.json'],
  ['node_modules/cesium/ThirdParty.extra.json', 'CESIUM-ThirdParty.extra.json'],
  ['node_modules/@cesium/engine/LICENSE.md', 'CESIUM-ENGINE-LICENSE.md'],
  ['node_modules/@cesium/widgets/LICENSE.md', 'CESIUM-WIDGETS-LICENSE.md'],
  ['node_modules/kdbush/LICENSE', 'KDBUSH-LICENSE'],
  ['docs/source-mapping/UPSTREAM-MANIFEST.md', 'UPSTREAM-MANIFEST.md'],
]) await cp(source, resolve(bundle, 'notices', target));
await writeFile(resolve(bundle, 'BUILD.json'), JSON.stringify({ format: 'rws2-local-bundle', version: 1, commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), builtAt: new Date().toISOString(), requires: 'Node.js >=22.12; modern browser with WebGL2', contains: ['static site', 'local static server', 'source credits and notices'], excludes: ['Node runtime', 'browser', 'user localStorage', 'source code', 'elevation', 'satellite imagery'], rights: 'See ENGINE-LICENSE.txt and site/data-packs/earth-starter notices; underlying data redistribution review remains open.' }, null, 2));
const archive = resolve(output, 'rws2-local.tar.gz');
execFileSync('tar', ['-czf', archive, '-C', output, 'rws2-local']);
const hash = createHash('sha256').update(await readFile(archive)).digest('hex');
await writeFile(`${archive}.sha256`, `${hash}  rws2-local.tar.gz\n`);
console.log(`Local bundle: ${archive}\nSHA-256: ${hash}`);
