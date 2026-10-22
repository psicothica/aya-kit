# Créditos nos apps AyA — regras do aya-kit 1.0.0

O rodapé de créditos é fixo. Só variam os campos entre colchetes e os blocos opcionais.

## Quem aparece e como

| Papel no rodapé | Quem | Quando |
| --- | --- | --- |
| Idealização, desenvolvimento e responsabilidade técnica | Alanne Raquel Fragoso de Farias, psicóloga (CRP 13/9646) | Sempre. Texto fixo. |
| Colaboração e revisão de conteúdo | O profissional que colaborou e revisou o conteúdo | Quando houver. Um parágrafo por pessoa. |
| Parceria institucional | A instituição parceira do app | Quando o app nasce de uma parceria formal. |

## Regras

1. **Nome completo, profissão e registro.** Profissões regulamentadas levam o conselho e o número (ex.: `CRP 13/0000`, `CRN-6 0000`, `CRM-PB 0000`). Sem registro, o profissional não entra como revisor de conteúdo clínico.
2. **Sem títulos que a pessoa não tem.** Nunca "Dr.", "Dra.", "Doutor(a)" para quem não tem doutorado. O cargo vem da profissão.
3. **Autorização por escrito.** O nome de um colaborador ou de uma instituição só entra no rodapé depois do aceite por escrito (e-mail ou contrato).
4. **Frase de IA no plural ou no singular.**
   - Com colaborador: "…revisados pelos profissionais responsáveis."
   - Sem colaborador: "…revisados pela profissional responsável."
5. **Aviso médico** só em apps que falam de diagnóstico, medicação ou tratamento médico. Esses apps precisam de revisão de um(a) médico(a) com CRM no bloco de colaboração antes da publicação.
6. **Programa.** O padrão é Ramificar. Um app de outro programa (ex.: Germinar) troca só o nome do programa, no cabeçalho e no rodapé.
7. **Direitos autorais.** "© [ano] Alanne Raquel Fragoso de Farias. Todos os direitos reservados." Se um contrato definir outra titularidade para um app, ajuste só esse app e registre a decisão no README dele.

## Exemplo (React)

```tsx
<AyaFooter
  app="[Nome do app]"
  versao="1.0.0"
  revisadoEm="out/2026"
  colaboradores={[{ nome: '[Nome completo]', profissao: '[profissão]', registro: '[conselho e número]' }]}
  parceiro="[Nome da instituição]"
/>
```
