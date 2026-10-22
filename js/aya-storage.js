/* aya-kit 1.0.0 — aya-storage.js
 * Armazenamento local isolado por app. Todos os apps dividem a mesma origem
 * (psicothica.github.io), por isso cada app grava só sob o próprio prefixo:
 *   aya.<slug>.v1.<chave>
 * O exportar leva SÓ as chaves do próprio app; o importar recusa arquivo de outro app.
 * Se o localStorage estiver bloqueado, os dados ficam em memória e o app deve
 * mostrar o aviso (mostrarAviso).
 *
 * Uso em app de HTML único:
 *   <script src="js/aya-storage.js"></script>
 *   const store = AyaStorage.criar({ app: 'vias-de-sentido', versaoApp: '1.0.0' });
 *   store.set('diario', [{ texto: '...' }]);
 *   const diario = store.get('diario', []);
 */
(function (global) {
  'use strict';

  var KIT = 'aya-kit 1.0.0';
  var FORMATO = 'aya-backup';
  var SLUG_OK = /^[a-z0-9][a-z0-9-]{1,48}$/;

  function testarLocalStorage() {
    try {
      var ls = global.localStorage;
      var k = '__aya_teste__';
      ls.setItem(k, '1');
      ls.removeItem(k);
      return ls;
    } catch (e) {
      return null;
    }
  }

  function memoria() {
    var m = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; },
      key: function (i) { return Object.keys(m)[i] || null; },
      get length() { return Object.keys(m).length; }
    };
  }

  function criar(opcoes) {
    opcoes = opcoes || {};
    var slug = opcoes.app;
    if (!slug || !SLUG_OK.test(slug)) {
      throw new Error('AyaStorage: informe app (slug em minúsculas, ex.: "vias-de-sentido").');
    }
    var versaoApp = opcoes.versaoApp || '';
    var prefixo = 'aya.' + slug + '.v1.';
    var chaveMigracao = prefixo + '__migracao';
    var ls = testarLocalStorage();
    var persistente = !!ls;
    var base = ls || memoria();

    function chaves() {
      var lista = [];
      for (var i = 0; i < base.length; i++) {
        var k = base.key(i);
        if (k && k.indexOf(prefixo) === 0 && k !== chaveMigracao) lista.push(k.slice(prefixo.length));
      }
      return lista.sort();
    }

    function get(chave, padrao) {
      var bruto = base.getItem(prefixo + chave);
      if (bruto === null) return padrao === undefined ? null : padrao;
      try { return JSON.parse(bruto); } catch (e) { return bruto; }
    }

    function set(chave, valor) {
      base.setItem(prefixo + chave, JSON.stringify(valor));
    }

    function remove(chave) {
      base.removeItem(prefixo + chave);
    }

    function limpar() {
      chaves().forEach(remove);
    }

    function exportar() {
      var dados = {};
      chaves().forEach(function (k) { dados[k] = get(k); });
      return {
        formato: FORMATO,
        app: slug,
        versaoApp: versaoApp,
        kit: KIT,
        exportadoEm: new Date().toISOString(),
        dados: dados
      };
    }

    function exportarTexto() {
      return JSON.stringify(exportar(), null, 2);
    }

    /* Baixa o backup como arquivo .json (funciona dentro da moldura do AyAClin,
     * que libera allow-downloads). */
    function baixarBackup(nomeArquivo) {
      var doc = global.document;
      if (!doc) return false;
      var blob = new Blob([exportarTexto()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      var data = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = nomeArquivo || (slug + '-backup-' + data + '.json');
      doc.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 0);
      return true;
    }

    /* Valida e grava um backup. Retorna { ok, mensagem, total }.
     * modo: 'substituir' (padrão: apaga as chaves atuais do app antes) ou 'mesclar'. */
    function importar(entrada, modo) {
      var obj = entrada;
      if (typeof entrada === 'string') {
        try { obj = JSON.parse(entrada); } catch (e) {
          return { ok: false, mensagem: 'Este arquivo não é um backup válido.' };
        }
      }
      if (!obj || typeof obj !== 'object' || obj.formato !== FORMATO || typeof obj.dados !== 'object' || obj.dados === null) {
        return { ok: false, mensagem: 'Este arquivo não é um backup de um app da AyA.' };
      }
      if (obj.app !== slug) {
        return { ok: false, mensagem: 'Este backup é de outro app (' + String(obj.app) + ') e não pode ser aberto aqui.' };
      }
      if (modo !== 'mesclar') limpar();
      var total = 0;
      Object.keys(obj.dados).forEach(function (k) {
        if (k.indexOf('__') === 0) return;
        set(k, obj.dados[k]);
        total++;
      });
      return { ok: true, mensagem: 'Backup restaurado: ' + total + ' registro(s).', total: total };
    }

    /* Migração única de chaves antigas DESTE app.
     * mapa: { 'chaveAntiga': 'chaveNova' } — a chave nova fica sob o prefixo.
     * Copia, confere a cópia e só então remove a antiga. Roda uma vez. */
    function migrar(mapa) {
      if (base.getItem(chaveMigracao)) return { migradas: 0, jaFeita: true };
      var migradas = 0;
      var falhas = [];
      Object.keys(mapa || {}).forEach(function (antiga) {
        var valor = base.getItem(antiga);
        if (valor === null) return;
        var nova = prefixo + mapa[antiga];
        var jaExiste = base.getItem(nova) !== null;
        if (!jaExiste) {
          var guardar;
          try { JSON.parse(valor); guardar = valor; } catch (e) { guardar = JSON.stringify(valor); }
          base.setItem(nova, guardar);
        }
        var conferido = base.getItem(nova) !== null;
        if (conferido) { base.removeItem(antiga); migradas++; } else { falhas.push(antiga); }
      });
      if (falhas.length === 0) base.setItem(chaveMigracao, new Date().toISOString());
      return { migradas: migradas, falhas: falhas, jaFeita: false };
    }

    /* Mostra o aviso padrão quando os dados não podem ser salvos. */
    function mostrarAviso(alvo) {
      if (persistente || !global.document) return null;
      var el = global.document.createElement('div');
      el.className = 'aya-aviso aya-aviso--alerta';
      el.setAttribute('role', 'status');
      var forte = global.document.createElement('strong');
      forte.textContent = 'Atenção: ';
      el.appendChild(forte);
      el.appendChild(global.document.createTextNode(
        'seus registros não serão salvos neste navegador. Use o exportar antes de fechar a página.'
      ));
      (alvo || global.document.body).prepend(el);
      return el;
    }

    return {
      app: slug,
      prefixo: prefixo,
      persistente: persistente,
      get: get,
      set: set,
      remove: remove,
      chaves: chaves,
      limpar: limpar,
      exportar: exportar,
      exportarTexto: exportarTexto,
      baixarBackup: baixarBackup,
      importar: importar,
      migrar: migrar,
      mostrarAviso: mostrarAviso
    };
  }

  global.AyaStorage = { criar: criar, KIT: KIT };
})(typeof window !== 'undefined' ? window : globalThis);
