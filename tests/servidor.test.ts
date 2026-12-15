import assert from "node:assert/strict";
import { test, before, after } from "node:test";
import type { Server } from "node:http";
import { entradaDemo } from "../src/demo.ts";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  assert.ok(endereco && typeof endereco === "object");
  base = `http://127.0.0.1:${endereco.port}`;
});

after(() => servidor.close());

test("health", async () => {
  const resp = await fetch(`${base}/api/health`);
  assert.equal(resp.status, 200);
  assert.deepEqual(await resp.json(), { ok: true, agente: "ara689", porta: 6890 });
});

test("página da casa de bonecas sem rede externa", async () => {
  const resp = await fetch(`${base}/`);
  assert.equal(resp.status, 200);
  const html = await resp.text();
  assert.match(html, /casa de bonecas/);
  assert.ok(!html.includes("https://"), "página não devia referenciar rede externa");
});

test("demo e planejar", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.plano.linha_do_tempo.length, 4);

  const resp = await fetch(`${base}/api/planejar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(entradaDemo()),
  });
  assert.equal(resp.status, 200);
  const plano = await resp.json();
  assert.equal(plano.sugestoes[0].comodo, "varanda");
});

test("estado acende os cômodos da manhã", async () => {
  const resp = await fetch(`${base}/api/estado`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...entradaDemo(), hora: "07:00" }),
  });
  assert.equal(resp.status, 200);
  const { estado } = await resp.json();
  assert.equal(estado.cozinha, 100);
  assert.equal(estado.sala, 0);
});

test("erros 400/404/405", async () => {
  const quebrado = await fetch(`${base}/api/planejar`, {
    method: "POST", body: "{quebrado",
  });
  assert.equal(quebrado.status, 400);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
  assert.equal((await fetch(`${base}/api/planejar`)).status, 405);
});
