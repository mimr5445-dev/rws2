// Convert the locally vendored CC0 glTF candidate into a static bind-pose model.
// The runtime renderer did not display its skinned hull/tracks. This is not a rig.
import { readFile, writeFile } from 'node:fs/promises';
const input = await readFile(new URL('../research/scene-assets/quaternius-tank.glb', import.meta.url));
if (input.toString('ascii', 0, 4) !== 'glTF' || input.readUInt32LE(4) !== 2) throw new Error('Invalid GLB');
const size = input.readUInt32LE(12);
if (input.readUInt32LE(16) !== 0x4e4f534a) throw new Error('Missing GLB JSON');
const json = JSON.parse(input.subarray(20, 20 + size));
for (const node of json.nodes) delete node.skin;
for (const mesh of json.meshes) for (const primitive of mesh.primitives)
  for (const key of Object.keys(primitive.attributes)) if (/^(JOINTS|WEIGHTS)_/.test(key)) delete primitive.attributes[key];
delete json.skins;
delete json.animations;
let chunk = Buffer.from(JSON.stringify(json));
chunk = Buffer.concat([chunk, Buffer.alloc((4 - chunk.length % 4) % 4, 0x20)]);
const rest = input.subarray(20 + size);
const header = Buffer.alloc(20);
header.write('glTF', 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(20 + chunk.length + rest.length, 8);
header.writeUInt32LE(chunk.length, 12); header.writeUInt32LE(0x4e4f534a, 16);
await writeFile(new URL('../public/scene-assets/quaternius-tank.glb', import.meta.url), Buffer.concat([header, chunk, rest]));
