const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const source = readFileSync(path.join(__dirname, '../src/components/DiagnosticoView.tsx'), 'utf8');

test('o resultado do diagnóstico reserva espaço móvel acima da navegação inferior fixa', () => {
  assert.match(
    source,
    /if \(isResult\)[\s\S]*?className="mx-auto max-w-3xl space-y-6 pb-32 md:pb-6 animate-salro-enter"/
  );
});
