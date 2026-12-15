// demo.ts — a casa fictícia de exemplo/casa-exemplo.json, segunda-feira.
// Valores fixos, offline: mesma saída em qualquer máquina.

import { readFileSync } from "node:fs";
import { planejar, validarEntrada, type Entrada, type Plano } from "./rotinas.ts";

export function entradaDemo(): Entrada {
  const caminho = new URL("../exemplo/casa-exemplo.json", import.meta.url);
  return validarEntrada(JSON.parse(readFileSync(caminho, "utf8")));
}

export function planoDemo(): Plano {
  return planejar(entradaDemo());
}

const ROTULO: Record<string, string> = {
  sala: "sala", cozinha: "cozinha", quarto: "quarto",
  banheiro: "banheiro", escritorio: "escritório", varanda: "varanda",
};

export function textoDemo(): string {
  const plano = planoDemo();
  const linhas: string[] = [
    "ARA 689 — Rotinas Domésticas · casa de bonecas em corte",
    `Segunda-feira fictícia: ${plano.resumo}.`,
    "",
    "Linha do tempo da casa:",
  ];
  for (const e of plano.linha_do_tempo) {
    linhas.push(
      `  ${e.inicio}–${e.fim}  ${ROTULO[e.comodo].padEnd(11)} ${e.nome} ` +
      `(luz ${e.luz_pct}%, ${String(e.energia_kwh).replace(".", ",")} kWh)`);
  }
  if (plano.fora_do_dia.length > 0) {
    linhas.push(`  fora de hoje: ${plano.fora_do_dia.join(", ")}`);
  }
  linhas.push("", "O que a casa aprendeu dos seus registros:");
  if (plano.sugestoes.length === 0) linhas.push("  (nenhum padrão forte ainda)");
  for (const s of plano.sugestoes) {
    linhas.push(
      `  💡 ${ROTULO[s.comodo]} às ${s.horario_sugerido}: "${s.acao}" — ` +
      `${s.motivo} (confiança ${s.confianca_pct}%)`);
  }
  linhas.push(
    "",
    "Simulação local: nenhum dispositivo real é controlado — o agente",
    "planeja, estima e sugere; quem aperta o interruptor é você.",
  );
  return linhas.join("\n") + "\n";
}
