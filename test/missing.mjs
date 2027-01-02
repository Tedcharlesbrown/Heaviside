import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const reference = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const studio = reference.find(r => r.config === 'ocio://studio-config-latest');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'compare-'));
try {
  const file = path.join(dir, 'ref.json');
  const compare = fileURLToPath(new URL('./compare.mjs', import.meta.url));
  const duplicate = [...studio.bakes.slice(1), studio.bakes[1]];
  for (const data of [[], [{ ...studio, bakes: [] }], [{ ...studio, bakes: duplicate }]]) {
    fs.writeFileSync(file, JSON.stringify(data));
    const result = spawnSync(process.execPath, [compare, file], { encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Missing comparison/);
  }
} finally {
  fs.rmSync(dir, { recursive: true });
}
