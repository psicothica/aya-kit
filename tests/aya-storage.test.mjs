// aya-kit 1.0.0 — testes do aya-storage.js (node tests/aya-storage.test.mjs)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const codigo = readFileSync(new URL('../js/aya-storage.js', import.meta.url), 'utf8');

function fakeStorage(bloqueado = false) {
  const m = new Map();
  const s = {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (bloqueado) throw new Error('bloqueado'); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
    key: (i) => [...m.keys()][i] ?? null,
    get length() { return m.size; },
    _m: m,
  };
  return s;
}

function carregar(ls) {
  const ctx = { localStorage: ls, console };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(codigo, ctx);
  return ctx.AyaStorage;
}

let passou = 0;
function teste(nome, fn) { fn(); passou++; console.log('ok -', nome); }

teste('grava e lê com prefixo do app', () => {
  const ls = fakeStorage();
  const A = carregar(ls);
  const s = A.criar({ app: 'vias-de-sentido', versaoApp: '1.0.0' });
  s.set('diario', [{ t: 'oi' }]);
  assert.equal(ls.getItem('aya.vias-de-sentido.v1.diario'), '[{"t":"oi"}]');
  assert.deepEqual(JSON.parse(JSON.stringify(s.get('diario'))), [{ t: 'oi' }]);
  assert.equal(s.get('nada', 7), 7);
  assert.equal(s.persistente, true);
});

teste('exportar leva só as chaves do próprio app', () => {
  const ls = fakeStorage();
  ls.setItem('psi.balanca-da-decisao.v1.decisoes', '[1]');
  ls.setItem('aya.outro-app.v1.x', '1');
  const A = carregar(ls);
  const s = A.criar({ app: 'vias-de-sentido' });
  s.set('a', 1);
  const b = s.exportar();
  assert.equal(b.formato, 'aya-backup');
  assert.equal(b.app, 'vias-de-sentido');
  assert.deepEqual(Object.keys(b.dados), ['a']);
});

teste('importar recusa backup de outro app e de outro formato', () => {
  const A = carregar(fakeStorage());
  const s = A.criar({ app: 'vias-de-sentido' });
  const r1 = s.importar({ formato: 'aya-backup', app: 'outro', dados: { a: 1 } });
  assert.equal(r1.ok, false);
  const r2 = s.importar('{"app":"balanca-da-decisao","dados":{}}');
  assert.equal(r2.ok, false);
  const r3 = s.importar('não é json');
  assert.equal(r3.ok, false);
});

teste('importar restaura e substitui só as chaves do app', () => {
  const ls = fakeStorage();
  ls.setItem('aya.outro-app.v1.x', '1');
  const A = carregar(ls);
  const s = A.criar({ app: 'vias-de-sentido' });
  s.set('velha', 1);
  const r = s.importar(JSON.stringify({ formato: 'aya-backup', app: 'vias-de-sentido', dados: { nova: 2, __migracao: 'x' } }));
  assert.equal(r.ok, true);
  assert.equal(r.total, 1);
  assert.deepEqual([...s.chaves()], ['nova']);
  assert.equal(ls.getItem('aya.outro-app.v1.x'), '1');
});

teste('migração única copia, confere e remove só as chaves listadas', () => {
  const ls = fakeStorage();
  ls.setItem('luto_diario', '[{"t":"x"}]');
  ls.setItem('nome_cru', 'texto simples');
  ls.setItem('chave_de_outro_app', 'fica');
  const A = carregar(ls);
  const s = A.criar({ app: 'vias-de-sentido' });
  const r = s.migrar({ luto_diario: 'diario', nome_cru: 'nome' });
  assert.equal(r.migradas, 2);
  assert.equal(ls.getItem('luto_diario'), null);
  assert.equal(ls.getItem('chave_de_outro_app'), 'fica');
  assert.equal(s.get('nome'), 'texto simples');
  const r2 = s.migrar({ luto_diario: 'diario' });
  assert.equal(r2.jaFeita, true);
  assert.ok(!s.chaves().includes('__migracao'));
});

teste('cai para memória quando o localStorage está bloqueado', () => {
  const A = carregar(fakeStorage(true));
  const s = A.criar({ app: 'vias-de-sentido' });
  assert.equal(s.persistente, false);
  s.set('a', 1);
  assert.equal(s.get('a'), 1);
});

teste('slug inválido é recusado', () => {
  const A = carregar(fakeStorage());
  assert.throws(() => A.criar({ app: 'Vias De Sentido' }));
});

console.log(`\n${passou} testes passaram.`);
