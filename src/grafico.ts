// grafico.ts — a casa de bonecas em corte como SVG: telhado, seis
// cômodos, cada um aceso na intensidade da rotina mais forte do dia
// da demo, com o horário escrito na parede. Determinístico.

import { entradaDemo } from "./demo.ts";
import { COMODOS, planejar } from "./rotinas.ts";

const ROTULO: Record<string, string> = {
  sala: "sala", cozinha: "cozinha", quarto: "quarto",
  banheiro: "banheiro", escritorio: "escritório", varanda: "varanda",
};

// Posição de cada cômodo na planta em corte (coluna, linha).
const POSICAO: Record<string, [number, number]> = {
  quarto: [0, 0], banheiro: [1, 0], escritorio: [2, 0],
  sala: [0, 1], cozinha: [1, 1], varanda: [2, 1],
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSvg(): string {
  const entrada = entradaDemo();
  const plano = planejar(entrada);
  // Luz mais forte e primeira rotina de cada cômodo no dia.
  const porComodo = new Map<string, { luz: number; rotulo: string }>();
  for (const e of plano.linha_do_tempo) {
    const atual = porComodo.get(e.comodo);
    if (!atual) porComodo.set(e.comodo, { luz: e.luz_pct, rotulo: `${e.inicio} ${e.nome}` });
    else atual.luz = Math.max(atual.luz, e.luz_pct);
  }

  const L = 960, A = 520, x0 = 90, y0 = 150, cw = 260, ch = 150;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}" role="img" aria-label="Casa de bonecas em corte com os cômodos acesos">`,
    `<rect width="${L}" height="${A}" fill="#1d2733"/>`,
    `<text x="480" y="48" text-anchor="middle" font-family="Georgia,serif" font-size="27" fill="#f2e7c9">ARA 689 — Rotinas Domésticas</text>`,
    `<text x="480" y="76" text-anchor="middle" font-family="monospace" font-size="13" fill="#a9b8c4">${esc(plano.resumo)}</text>`,
    // telhado
    `<polygon points="60,150 480,84 900,150" fill="#8a4a3a" stroke="#5d3226" stroke-width="4"/>`,
    `<rect x="760" y="92" width="34" height="52" fill="#6e4a3a" stroke="#4a2f24" stroke-width="3"/>`,
  ];
  for (const comodo of COMODOS) {
    const [col, lin] = POSICAO[comodo];
    const x = x0 + col * cw, y = y0 + lin * ch;
    const info = porComodo.get(comodo);
    const luz = info?.luz ?? 0;
    // Parede esquenta com a luz: de azul-noite a amarelo-lâmpada.
    const r = Math.round(38 + (250 - 38) * luz / 100);
    const g = Math.round(48 + (214 - 48) * luz / 100);
    const b = Math.round(66 + (130 - 66) * luz / 100);
    partes.push(
      `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="rgb(${r},${g},${b})" stroke="#e8dcc0" stroke-width="5"/>`,
      `<text x="${x + 18}" y="${y + 34}" font-family="Georgia,serif" font-size="19" fill="#2b2118">${ROTULO[comodo]}</text>`,
    );
    if (info) {
      partes.push(
        `<circle cx="${x + cw - 36}" cy="${y + 36}" r="13" fill="#ffd873" stroke="#b98a2e" stroke-width="2"/>`,
        `<text x="${x + 18}" y="${y + ch - 20}" font-family="monospace" font-size="13" fill="#2b2118">${esc(info.rotulo)}</text>`,
      );
    } else {
      partes.push(
        `<text x="${x + 18}" y="${y + ch - 20}" font-family="monospace" font-size="13" fill="#8fa3b3">apagado hoje</text>`,
      );
    }
  }
  // chão e porta
  partes.push(
    `<rect x="60" y="450" width="840" height="14" fill="#4a5a43"/>`,
    `<text x="480" y="498" text-anchor="middle" font-family="monospace" font-size="12" fill="#a9b8c4">simulação local — nenhum dispositivo real é controlado</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
