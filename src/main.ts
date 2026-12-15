#!/usr/bin/env node
// main.ts — CLI do ARA 689 · Rotinas Domésticas.

import { readFileSync } from "node:fs";
import { textoDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { ErroRotina, planejar, validarEntrada } from "./rotinas.ts";
import { PORTA_PADRAO, VERSAO, servir } from "./servidor.ts";

const AJUDA = `ARA 689 — Rotinas Domésticas
Casa automatizada por rotinas que aprendem com você — na casa de
bonecas em corte, sem controlar nenhum dispositivo real.

Uso:
  ara689 demo                        ensaio determinístico offline (casa fictícia)
  ara689 planejar <arquivo.json>     linha do tempo, conflitos, energia e sugestões
  ara689 serve [porta]               casa de bonecas web em http://127.0.0.1:6890
  ara689 grafico                     casa em corte SVG da demo (stdout)
  ara689 --version                   mostra a versão
  ara689 help                        esta ajuda

As sugestões nascem dos registros que você mesmo anota (cômodo, ação,
hora). Nada sai da máquina e nenhum aparelho é ligado de verdade.
`;

function falhar(mensagem: string): never {
  console.error(`erro: ${mensagem}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const comando = args[0] ?? "help";

try {
  switch (comando) {
    case "help":
    case "-h":
    case "--help":
    case "ajuda":
      process.stdout.write(AJUDA);
      break;
    case "--version":
    case "versao":
    case "-v":
      console.log(`ARA 689 Rotinas Domésticas ${VERSAO}`);
      break;
    case "demo":
      process.stdout.write(textoDemo());
      break;
    case "planejar": {
      if (!args[1]) falhar("informe o arquivo JSON (ex.: exemplo/casa-exemplo.json)");
      const dados = JSON.parse(readFileSync(args[1], "utf8"));
      console.log(JSON.stringify(planejar(validarEntrada(dados)), null, 2));
      break;
    }
    case "grafico":
      process.stdout.write(graficoSvg());
      break;
    case "serve":
    case "servir": {
      const porta = args[1] ? Number(args[1]) : PORTA_PADRAO;
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        falhar(`porta inválida: ${args[1]}`);
      }
      servir(porta);
      break;
    }
    default:
      console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
      process.exit(2);
  }
} catch (erro) {
  if (erro instanceof ErroRotina) falhar(erro.message);
  if (erro instanceof SyntaxError) falhar(`JSON inválido: ${erro.message}`);
  throw erro;
}
