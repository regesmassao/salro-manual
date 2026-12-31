/* Gera os PNGs do ícone escuro papel claro no build (v1.17.5, #30).
   Por quê: o conector GitHub só sobe texto UTF-8 (testado 2026-12-31:
   PNG em latin-1 corrompeu os bytes e base64 foi gravado literal), então
   os PNGs vivem como payload base64 em scripts/icones-base64.json — mesmo
   padrão do icon.svg, que já embutia o PNG — e nascem byte a byte no
   dist/ a cada build. Uso: node scripts/gerar-icones.mjs [destino] */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const destino = process.argv[2] || 'dist';
const payload = JSON.parse(readFileSync(path.join(aqui, 'icones-base64.json'), 'utf8'));
mkdirSync(destino, { recursive: true });
for (const [nome, b64] of Object.entries(payload)) {
  const bytes = Buffer.from(b64, 'base64');
  if (bytes.subarray(1, 4).toString('ascii') !== 'PNG') {
    throw new Error(`payload de ${nome} não é PNG válido`);
  }
  writeFileSync(path.join(destino, nome), bytes);
}
