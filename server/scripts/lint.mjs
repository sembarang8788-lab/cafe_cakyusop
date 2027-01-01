/**
 * Pemeriksaan sintaks (lint dasar) untuk seluruh berkas JavaScript server.
 * Setiap berkas diperiksa dengan `node --check`; proses gagal (exit 1)
 * bila ada satu saja berkas yang tidak lolos, sehingga CI mengunci PR.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const roots = ['src', 'tests', 'scripts'];
const files = [];

function collect(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) collect(path);
    else if (path.endsWith('.js') || path.endsWith('.mjs')) files.push(path);
  }
}

for (const root of roots) collect(root);

let failed = 0;
for (const file of files.sort()) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    failed += 1;
    console.error(`✗ ${file}\n${result.stderr}`);
  } else {
    console.log(`✓ ${file}`);
  }
}

if (failed > 0) {
  console.error(`Lint gagal: ${failed} berkas bermasalah.`);
  process.exit(1);
}
console.log(`Lint lolos: ${files.length} berkas diperiksa.`);
