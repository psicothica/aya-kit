/* aya-kit 1.0.0 — AyaFooter.tsx (sem dependências além de React)
 * Mesmo texto e visual de html/aya-footer.html. O texto fixo não é configurável
 * de propósito: só os créditos, a versão e os blocos opcionais variam.
 * Regras de crédito: docs/creditos.md.
 */
import React from 'react';

export interface AyaColaborador {
  /** Nome completo, ex.: "Alanne Raquel Fragoso de Farias" */
  nome: string;
  /** Profissão, ex.: "psicólogo", "nutricionista" */
  profissao: string;
  /** Conselho e número, ex.: "CRP 13/0000". Obrigatório para profissões regulamentadas. */
  registro?: string;
}

export interface AyaFooterProps {
  app: string;
  versao: string;
  /** Mês/ano da última revisão, ex.: "out/2026" */
  revisadoEm: string;
  /** Ano do copyright. Padrão: ano atual */
  ano?: number;
  programa?: string;
  colaboradores?: AyaColaborador[];
  /** Instituição parceira do app, ex.: o nome da parceira institucional */
  parceiro?: string;
  /** Mostra o aviso médico (apps que falam de diagnóstico ou tratamento médico) */
  avisoMedico?: boolean;
  logoSrc?: string;
}

export function AyaFooter({
  app,
  versao,
  revisadoEm,
  ano = new Date().getFullYear(),
  programa = 'Ramificar',
  colaboradores = [],
  parceiro,
  avisoMedico = false,
  logoSrc = 'logo/aya-arvore-64.webp',
}: AyaFooterProps) {
  const temColaborador = colaboradores.length > 0;
  return (
    <footer className="aya-rodape" aria-label="Créditos e informações">
      <div className="aya-rodape__interno">
        <div className="aya-rodape__topo">
          <img className="aya-rodape__logo" src={logoSrc} width={44} height={64} alt="" />
          <span className="aya-rodape__app">{app}</span>
        </div>

        <div className="aya-rodape__creditos">
          <p>
            <span className="aya-rodape__papel">Idealização, desenvolvimento e responsabilidade técnica</span>
            <strong>Alanne Raquel Fragoso de Farias</strong>, psicóloga (CRP 13/9646)
          </p>
          {colaboradores.map((c) => (
            <p key={c.nome}>
              <span className="aya-rodape__papel">Colaboração e revisão de conteúdo</span>
              <strong>{c.nome}</strong>, {c.profissao}
              {c.registro ? ` (${c.registro})` : ''}
            </p>
          ))}
          {parceiro ? (
            <p>
              <span className="aya-rodape__papel">Parceria institucional</span>
              <strong>{parceiro}</strong>
            </p>
          ) : null}
        </div>

        <p>Disponível no Programa {programa} da AyA Clínica Integrada.</p>
        <p>
          Material informativo e de apoio. Não substitui avaliação, diagnóstico ou acompanhamento profissional, e não
          oferece promessa de cura ou de resultado.
        </p>
        <p>
          Conteúdo e interface elaborados com auxílio de ferramentas de inteligência artificial e revisados{' '}
          {temColaborador ? 'pelos profissionais responsáveis.' : 'pela profissional responsável.'}
        </p>
        {avisoMedico ? (
          <p>
            As informações sobre diagnóstico e tratamento médico têm caráter apenas informativo e se baseiam em
            literatura científica publicada. Decisões sobre medicação ou tratamento devem ser tomadas com seu(sua)
            médico(a).
          </p>
        ) : null}
        <p>
          Seus dados ficam só neste aparelho. Nada do que você escreve é enviado à AyA nem a terceiros. Se você exportar
          um arquivo, ele levará o que você escreveu: guarde-o com cuidado.
        </p>
        <p className="aya-rodape__crise">
          Em sofrimento intenso ou risco? <a href="tel:188">CVV 188</a> (gratuito, 24h) · <a href="tel:192">SAMU 192</a>{' '}
          · ou a emergência mais próxima.
        </p>
        <p className="aya-rodape__versao">
          Versão {versao} · revisado em {revisadoEm} · aya-kit 1.0.0
        </p>
        <p className="aya-rodape__versao">© {ano} Alanne Raquel Fragoso de Farias. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}

export default AyaFooter;
