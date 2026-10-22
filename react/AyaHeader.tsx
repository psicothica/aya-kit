/* aya-kit 1.0.0 — AyaHeader.tsx (sem dependências além de React)
 * Mesmo resultado visual de html/aya-header.html.
 * O modo embutido é decidido pela classe .aya-embutido no <html>: cole no
 * index.html, antes do CSS, o script do bloco HEAD de html/aya-header.html.
 */
import React from 'react';

export interface AyaHeaderProps {
  /** Nome do app, ex.: "Vias de Sentido" */
  app: string;
  /** Programa da AyA que distribui o app. Padrão: "Ramificar" */
  programa?: string;
  /** Caminho da logo da árvore. Padrão: "logo/aya-arvore-128.webp" (ajuste ao `base` do Vite) */
  logoSrc?: string;
}

export function AyaHeader({ app, programa = 'Ramificar', logoSrc = 'logo/aya-arvore-128.webp' }: AyaHeaderProps) {
  return (
    <header className="aya-cab">
      <div className="aya-cab__interno">
        <div className="aya-cab__marca">
          <img className="aya-cab__logo" src={logoSrc} width={87} height={128} alt="AyA" />
          <div className="aya-cab__nomes">
            <span className="aya-cab__aya">AyA</span>
            <h1 className="aya-cab__app">{app}</h1>
          </div>
        </div>
        <span className="aya-selo">Programa {programa}</span>
      </div>
    </header>
  );
}

export default AyaHeader;
