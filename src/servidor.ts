// servidor.ts — HTTP local do ARA 689, só em 127.0.0.1:6890.
// Serve a casa de bonecas e a API JSON de planejamento. Nenhuma rota
// controla dispositivo real nem toca a rede externa.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { entradaDemo, planoDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { ErroRotina, estadoAs, planejar, validarEntrada } from "./rotinas.ts";

export const PORTA_PADRAO = 6890;
export const VERSAO = "1.0.0";
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "content-security-policy":
      "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; " +
      "img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroRotina("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroRotina("corpo não é JSON válido");
  }
  if (typeof dados !== "object" || dados === null) {
    throw new ErroRotina("corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const rota = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    try {
      if (rota === "/" && req.method === "GET") {
        const html = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "x-frame-options": "DENY",
          "referrer-policy": "no-referrer",
          "content-security-policy":
            "default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; " +
            "img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'self'",
        });
        res.end(html);
        return;
      }
      if (rota === "/api/health" && req.method === "GET") {
        responderJson(res, 200, { ok: true, agente: "ara689", porta: PORTA_PADRAO });
        return;
      }
      if (rota === "/api/demo" && req.method === "GET") {
        responderJson(res, 200, { entrada: entradaDemo(), plano: planoDemo() });
        return;
      }
      if (rota === "/api/planejar" && req.method === "POST") {
        responderJson(res, 200, planejar(validarEntrada(await lerJson(req))));
        return;
      }
      if (rota === "/api/estado" && req.method === "POST") {
        const corpo = await lerJson(req);
        const hora = typeof corpo.hora === "string" ? corpo.hora : "12:00";
        responderJson(res, 200, { hora, estado: estadoAs(validarEntrada(corpo), hora) });
        return;
      }
      if (["/", "/api/health", "/api/demo", "/api/planejar", "/api/estado"].includes(rota)) {
        responderJson(res, 405, { erro: `método ${req.method} não vale nesta rota` });
        return;
      }
      responderJson(res, 404, { erro: "rota não encontrada nesta casa" });
    } catch (erro) {
      if (erro instanceof ErroRotina) {
        responderJson(res, 400, { erro: erro.message });
      } else {
        responderJson(res, 500, { erro: "erro interno da casa" });
      }
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(
      `ARA 689 — casa de bonecas acesa em http://127.0.0.1:${porta} ` +
      `(só nesta máquina; Ctrl+C apaga as luzes)`);
  });
  return servidor;
}
