'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const fonte = fs.readFileSync(path.join(raiz, 'src/data/manual.ts'), 'utf8');
const problemas = JSON.parse(fs.readFileSync(path.join(raiz, 'public/content/problemas.json'), 'utf8')).problemas;

function extrairFuncao(nome) {
  const inicio = fonte.indexOf(`export function ${nome}(`);
  assert.notEqual(inicio, -1, `${nome} encontrada na fonte TypeScript`);
  const abre = fonte.indexOf('{', inicio);
  let profundidade = 0;
  for (let fim = abre; fim < fonte.length; fim++) {
    if (fonte[fim] === '{') profundidade++;
    else if (fonte[fim] === '}' && --profundidade === 0) return fonte.slice(inicio, fim + 1);
  }
  throw new Error(`${nome}: bloco sem fecho`);
}

const stopMatch = fonte.match(/export const SEARCH_STOP = (\[[^\]]+\]);/);
assert.ok(stopMatch, 'lista SEARCH_STOP encontrada');
const fontes = [
  extrairFuncao('norm').replace(/^export function norm\(s\?: string \| null\): string/, 'function norm(s)'),
  extrairFuncao('searchTokens').replace(/^export function searchTokens\(q: string\): string\[\]/, 'function searchTokens(q)'),
  extrairFuncao('scoreProblema').replace(/^export function scoreProblema\(p: ProblemaItem, qRaw: string, tokens: string\[\]\): number/, 'function scoreProblema(p, qRaw, tokens)'),
];
const busca = vm.runInNewContext(`const SEARCH_STOP = ${stopMatch[1]}; ${fontes.join(';\n')}; ({ searchTokens, scoreProblema })`);

function ranking(query) {
  const tokens = busca.searchTokens(query);
  return problemas
    .map((p, indice) => ({ id: p.id, score: busca.scoreProblema(p, query, tokens), indice }))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score || a.indice - b.indice);
}

test('busca: avalista no aluguel prioriza fiador e ignora o pronome me como substring', () => {
  const query = 'me pediram um avalista no aluguel';
  const tokens = busca.searchTokens(query);
  assert.ok(!tokens.includes('me'), 'pronome isolado não deve pontuar dentro de “meses” ou “imóvel”');
  assert.equal(ranking(query)[0]?.id, 'fiador-contrato');
  assert.equal(ranking('avalista')[0]?.id, 'fiador-contrato');
});
