# aya-kit

**Versão 1.0.0** · identidade institucional dos apps da AyA no AyAEcoSystem.

O aya-kit padroniza os apps que a AyA faz com um profissional colaborador e serve de base para os apps institucionais. É o irmão do `psicothica-kit`: mesma arquitetura, outra voz.

| | psicothica-kit | aya-kit |
| --- | --- | --- |
| Quando usar | Apps da marca pessoal Psicothica | Apps com colaboração de outro profissional, parceria institucional ou caráter institucional |
| Voz | Pessoal, dramática, neon | Acolhedora, serena, institucional |
| Visual | Fundo escuro, magenta + ciano | Café ou linho, vidro, rose gold |
| Prefixo do armazenamento | `psi.<slug>.v1.` | `aya.<slug>.v1.` |
| Créditos | Alanne | Alanne (responsável técnica) + colaboradores + parceria |

## O que vem no kit

```
tokens.css            cores, temas, tipografia, espaços, @font-face locais
aya-components.css    cartões, botões, campos, escala, selos, avisos, cabeçalho, rodapé
fonts/                Philosopher, Mulish, Alex Brush (WOFF2) + licenças OFL
logo/                 árvore de circuito em PNG/WebP, ícone, favicon, apple-touch-icon
html/                 aya-header.html, aya-footer.html (apps de HTML único)
react/                AyaHeader.tsx, AyaFooter.tsx (apps Vite/React)
js/                   aya-storage.js (global) e aya-storage.ts (módulo)
demo/                 página de demonstração
docs/                 creditos.md, contraste.md
tests/                testes do aya-storage (node tests/aya-storage.test.mjs)
```

## Regras que não mudam

- Nenhuma requisição externa: sem Google Fonts, sem CDN, sem analytics.
- Dados só no aparelho, sempre pelo `aya-storage` com o slug do app.
- Rodapé de créditos sem alteração de texto. Só os campos entre colchetes variam (ver `docs/creditos.md`).
- Fontes comerciais da marca (Brittany, Singel, Extenda) nunca entram no kit nem nos apps. Fora do Canva: Alex Brush no lugar da Brittany, Mulish no lugar da Singel.
- Sem promessa de cura ou resultado. Aviso de CVV 188 e SAMU 192 em todo app.

## Temas

- **café** (padrão, escuro): conversa com o AyAClin.
- **linho** (claro): para leitura longa e temas delicados, como luto.

Escolha no `<html>`: `<html lang="pt-BR" data-aya-tema="linho">`. Sem o atributo, vale o café.

## Aplicar num app de HTML único

1. Copie para a raiz do app: `tokens.css`, `aya-components.css`, `fonts/`, `logo/`, `js/aya-storage.js`.
2. No `<head>`, cole o bloco HEAD de `html/aya-header.html` (o script do modo embutido vem antes de qualquer CSS).
3. Use `<body class="aya">`. Cole o cabeçalho logo no início e o rodapé de `html/aya-footer.html` antes de `</body>`.
4. Registre no topo do HTML: `<!-- aya-kit 1.0.0 -->`.
5. Armazenamento:

```html
<script src="js/aya-storage.js"></script>
<script>
  const store = AyaStorage.criar({ app: 'meu-app', versaoApp: '1.0.0' });
  store.mostrarAviso();                 // aviso se o navegador bloquear o armazenamento
  store.set('registros', []);
  const registros = store.get('registros', []);
  // backup: store.baixarBackup()  ·  restaurar: store.importar(textoDoArquivo)
</script>
```

## Aplicar num app Vite/React

1. Copie o kit para `src/kit/` (CSS, `js/aya-storage.ts`, `react/`) e `fonts/` + `logo/` para `public/`.
2. No `index.html`, cole o script do modo embutido no `<head>` e use `<html data-aya-tema="…">` se quiser o linho.
3. Importe `tokens.css` e `aya-components.css` no `main.tsx`. Ajuste os caminhos de `fonts/` no `tokens.css` se ficarem em outra pasta.
4. `vite.config`: `base: '/<nome-do-repo>/'` para o GitHub Pages. Passe `logoSrc` com o `base` (`import.meta.env.BASE_URL + 'logo/aya-arvore-128.webp'`).
5. Envolva a página em `<div className="aya-app">` e use `<AyaHeader app="…" />` e `<AyaFooter … />`.
6. Registre no topo do `README` do app: `aya-kit 1.0.0`.

## Modo embutido

Dentro da moldura do AyAClin (`ayaclin.com.br/programas/ramificar/apps/<slug>`), o script do HEAD marca o `<html>` com `.aya-embutido` antes da primeira pintura. O cabeçalho fica compacto e o nome do app some da tela (continua para leitores de tela), porque a moldura já o mostra.

A moldura não libera `allow-forms` nem `allow-top-navigation`: não dependa de `submit` de `<form>` e abra links externos com `target="_blank" rel="noopener noreferrer"`.

## Migração de um app que já existe

```js
store.migrar({ 'chave_antiga_do_app': 'nova', 'outra_chave': 'outra' });
```

Copia, confere e só então remove a chave antiga. Roda uma vez. Liste só chaves do próprio app.

## Direitos autorais

© 2026 Alanne Raquel Fragoso de Farias. Todos os direitos reservados. Código, textos, logos e identidade visual deste kit não podem ser copiados, modificados, distribuídos ou usados para fins comerciais sem autorização prévia e por escrito da autora. As fontes em `fonts/` seguem a SIL Open Font License 1.1 (arquivos `OFL-*.txt`).
