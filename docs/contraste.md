# Contraste — aya-kit 1.0.0

Razão de contraste WCAG 2.1. AA pede 4,5:1 para texto normal e 3:1 para texto grande (24 px, ou 19 px em negrito).

## Tema café (escuro), sobre o fundo #171113

| Token | Cor | Sobre #171113 | Sobre café #241812 | Sobre bordô #620524 |
| --- | --- | --- | --- | --- |
| --aya-texto | #fffaf6 | 17,99 | 16,68 | 12,93 |
| --aya-texto-suave | #ead6cf | 13,34 | 12,37 | 9,59 |
| --aya-texto-discreto | #cdb7ae | 9,75 | 9,04 | 7,01 |
| --aya-destaque | #eab597 | 10,26 | 9,51 | 7,38 |
| --aya-assinatura | #c9958a | 7,24 | 6,71 | 5,20 |
| --aya-foco / --aya-link-hover | #ffd6b6 | 13,81 | 12,80 | 9,92 |
| --aya-sucesso | #a9b58f | 8,61 | 7,98 | 6,19 |
| --aya-alerta | #ff9e8f | 9,36 | 8,68 | 6,73 |

## Tema linho (claro), sobre o fundo #fbf5ef

| Token | Cor | Sobre #fbf5ef | Sobre #fffaf6 | Sobre areia #f1e4d8 |
| --- | --- | --- | --- | --- |
| --aya-texto | #2a1d18 | 15,08 | 15,74 | 13,07 |
| --aya-texto-suave | #5a463c | 8,17 | 8,53 | 7,08 |
| --aya-texto-discreto | #6e5649 | 6,28 | 6,55 | 5,45 |
| --aya-destaque | #620524 | 12,39 | 12,93 | 10,74 |
| --aya-assinatura | #8a4f43 | 5,92 | 6,18 | 5,13 |
| --aya-link | #7a3e33 | 7,57 | 7,90 | 6,56 |
| --aya-sucesso | #4a5a32 | 6,93 | 7,24 | 6,01 |
| --aya-alerta | #a3322a | 6,37 | 6,65 | 5,52 |

Botão do tema linho: texto #2a1d18 sobre rose #c9958a = 6,33.

## Proibido para texto pequeno

- Rose gold #c9958a sobre café claro #4a382f (4,29). Use champagne.
- Rose gold e champagne como texto no tema linho. Use os tokens do tema (bordô, cobre escuro).
- Cores da paleta direto no texto. Use sempre os tokens semânticos.
- Malva ainda não entra no kit: falta o hex oficial.
