import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { textoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

const raiz = new URL("..", import.meta.url).pathname;

test("demo determinística e completa", () => {
  assert.equal(textoDemo(), textoDemo());
  assert.match(textoDemo(), /Acordar suave/);
  assert.match(textoDemo(), /acender luz da varanda/);
  assert.match(textoDemo(), /nenhum dispositivo real/);
});

test("gráfico determinístico", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /<svg/);
  assert.match(graficoSvg(), /escritório/);
});

test("CLI: --version, demo e planejar no exemplo", () => {
  const versao = execFileSync("node", ["src/main.ts", "--version"],
    { cwd: raiz, encoding: "utf8" });
  assert.match(versao, /ARA 689 Rotinas Domésticas 1\.0\.0/);

  const demo = execFileSync("node", ["src/main.ts", "demo"],
    { cwd: raiz, encoding: "utf8" });
  assert.equal(demo, textoDemo());

  const plano = JSON.parse(execFileSync(
    "node", ["src/main.ts", "planejar", "exemplo/casa-exemplo.json"],
    { cwd: raiz, encoding: "utf8" }));
  assert.equal(plano.linha_do_tempo.length, 4);
  assert.equal(plano.sugestoes.length, 1);
});
