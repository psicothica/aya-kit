/* aya-kit 1.0.0 — aya-storage.ts (versão módulo para apps Vite/React)
 * Mesmo comportamento de aya-storage.js. Prefixo: aya.<slug>.v1.<chave>
 *
 *   import { criarAyaStorage } from './kit/js/aya-storage';
 *   export const store = criarAyaStorage({ app: 'vias-de-sentido', versaoApp: '1.0.0' });
 */

export const AYA_KIT = 'aya-kit 1.0.0';
const FORMATO = 'aya-backup';
const SLUG_OK = /^[a-z0-9][a-z0-9-]{1,48}$/;

export interface AyaBackup {
  formato: 'aya-backup';
  app: string;
  versaoApp: string;
  kit: string;
  exportadoEm: string;
  dados: Record<string, unknown>;
}

export interface ResultadoImportacao { ok: boolean; mensagem: string; total?: number }
export interface ResultadoMigracao { migradas: number; falhas?: string[]; jaFeita: boolean }

export interface AyaStorage {
  app: string;
  prefixo: string;
  persistente: boolean;
  get<T = unknown>(chave: string, padrao?: T): T | null;
  set(chave: string, valor: unknown): void;
  remove(chave: string): void;
  chaves(): string[];
  limpar(): void;
  exportar(): AyaBackup;
  exportarTexto(): string;
  baixarBackup(nomeArquivo?: string): boolean;
  importar(entrada: string | unknown, modo?: 'substituir' | 'mesclar'): ResultadoImportacao;
  migrar(mapa: Record<string, string>): ResultadoMigracao;
  mostrarAviso(alvo?: HTMLElement): HTMLElement | null;
}

type Base = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

function testarLocalStorage(): Storage | null {
  try {
    const ls = window.localStorage;
    const k = '__aya_teste__';
    ls.setItem(k, '1');
    ls.removeItem(k);
    return ls;
  } catch {
    return null;
  }
}

function memoria(): Base {
  const m: Record<string, string> = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null),
    setItem: (k, v) => { m[k] = String(v); },
    removeItem: (k) => { delete m[k]; },
    key: (i) => Object.keys(m)[i] ?? null,
    get length() { return Object.keys(m).length; },
  };
}

export function criarAyaStorage(opcoes: { app: string; versaoApp?: string }): AyaStorage {
  const slug = opcoes?.app;
  if (!slug || !SLUG_OK.test(slug)) {
    throw new Error('AyaStorage: informe app (slug em minúsculas, ex.: "vias-de-sentido").');
  }
  const versaoApp = opcoes.versaoApp ?? '';
  const prefixo = `aya.${slug}.v1.`;
  const chaveMigracao = `${prefixo}__migracao`;
  const ls = testarLocalStorage();
  const persistente = !!ls;
  const base: Base = ls ?? memoria();

  const chaves = (): string[] => {
    const lista: string[] = [];
    for (let i = 0; i < base.length; i++) {
      const k = base.key(i);
      if (k && k.startsWith(prefixo) && k !== chaveMigracao) lista.push(k.slice(prefixo.length));
    }
    return lista.sort();
  };

  function get<T = unknown>(chave: string, padrao?: T): T | null {
    const bruto = base.getItem(prefixo + chave);
    if (bruto === null) return padrao === undefined ? null : padrao;
    try { return JSON.parse(bruto) as T; } catch { return bruto as unknown as T; }
  }
  const set = (chave: string, valor: unknown) => base.setItem(prefixo + chave, JSON.stringify(valor));
  const remove = (chave: string) => base.removeItem(prefixo + chave);
  const limpar = () => chaves().forEach(remove);

  const exportar = (): AyaBackup => {
    const dados: Record<string, unknown> = {};
    chaves().forEach((k) => { dados[k] = get(k); });
    return { formato: FORMATO, app: slug, versaoApp, kit: AYA_KIT, exportadoEm: new Date().toISOString(), dados };
  };
  const exportarTexto = () => JSON.stringify(exportar(), null, 2);

  const baixarBackup = (nomeArquivo?: string): boolean => {
    if (typeof document === 'undefined') return false;
    const blob = new Blob([exportarTexto()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo ?? `${slug}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
    return true;
  };

  const importar = (entrada: string | unknown, modo: 'substituir' | 'mesclar' = 'substituir'): ResultadoImportacao => {
    let obj: unknown = entrada;
    if (typeof entrada === 'string') {
      try { obj = JSON.parse(entrada); } catch { return { ok: false, mensagem: 'Este arquivo não é um backup válido.' }; }
    }
    const b = obj as Partial<AyaBackup> | null;
    if (!b || typeof b !== 'object' || b.formato !== FORMATO || typeof b.dados !== 'object' || b.dados === null) {
      return { ok: false, mensagem: 'Este arquivo não é um backup de um app da AyA.' };
    }
    if (b.app !== slug) {
      return { ok: false, mensagem: `Este backup é de outro app (${String(b.app)}) e não pode ser aberto aqui.` };
    }
    if (modo !== 'mesclar') limpar();
    let total = 0;
    Object.keys(b.dados).forEach((k) => {
      if (k.startsWith('__')) return;
      set(k, (b.dados as Record<string, unknown>)[k]);
      total++;
    });
    return { ok: true, mensagem: `Backup restaurado: ${total} registro(s).`, total };
  };

  const migrar = (mapa: Record<string, string>): ResultadoMigracao => {
    if (base.getItem(chaveMigracao)) return { migradas: 0, jaFeita: true };
    let migradas = 0;
    const falhas: string[] = [];
    Object.keys(mapa ?? {}).forEach((antiga) => {
      const valor = base.getItem(antiga);
      if (valor === null) return;
      const nova = prefixo + mapa[antiga];
      if (base.getItem(nova) === null) {
        let guardar: string;
        try { JSON.parse(valor); guardar = valor; } catch { guardar = JSON.stringify(valor); }
        base.setItem(nova, guardar);
      }
      if (base.getItem(nova) !== null) { base.removeItem(antiga); migradas++; } else { falhas.push(antiga); }
    });
    if (falhas.length === 0) base.setItem(chaveMigracao, new Date().toISOString());
    return { migradas, falhas, jaFeita: false };
  };

  const mostrarAviso = (alvo?: HTMLElement): HTMLElement | null => {
    if (persistente || typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.className = 'aya-aviso aya-aviso--alerta';
    el.setAttribute('role', 'status');
    const forte = document.createElement('strong');
    forte.textContent = 'Atenção: ';
    el.append(forte, document.createTextNode('seus registros não serão salvos neste navegador. Use o exportar antes de fechar a página.'));
    (alvo ?? document.body).prepend(el);
    return el;
  };

  return { app: slug, prefixo, persistente, get, set, remove, chaves, limpar, exportar, exportarTexto, baixarBackup, importar, migrar, mostrarAviso };
}
