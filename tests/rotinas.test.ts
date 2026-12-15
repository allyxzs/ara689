import assert from "node:assert/strict";
import { test } from "node:test";
import { entradaDemo, planoDemo } from "../src/demo.ts";
import {
  ErroRotina, estadoAs, planejar, validarEntrada,
} from "../src/rotinas.ts";

test("demo: linha do tempo da segunda-feira", () => {
  const plano = planoDemo();
  assert.deepEqual(
    plano.linha_do_tempo.map((e) => e.id),
    ["acordar", "cafe-da-manha", "trabalho", "boa-noite"]);
  assert.deepEqual(plano.fora_do_dia, ["banho-relaxante", "cinema"]);
  assert.equal(plano.conflitos.length, 0);
});

test("demo: energia estimada soma as cenas", () => {
  const plano = planoDemo();
  // acordar 612W×0,75h + café 820W×2/3h + trabalho 55W×4h + boa-noite 8W×0,25h
  assert.ok(Math.abs(plano.energia_total_kwh - 1.227) < 0.01,
    `energia ${plano.energia_total_kwh}`);
});

test("sugestão aprendida: luz da varanda no entardecer", () => {
  const plano = planoDemo();
  assert.equal(plano.sugestoes.length, 1);
  const s = plano.sugestoes[0];
  assert.equal(s.comodo, "varanda");
  assert.equal(s.dias_distintos, 5);
  assert.equal(s.horario_sugerido, "18:50");
  assert.equal(s.confianca_pct, 100);
});

test("conflito: duas rotinas sobrepostas no mesmo cômodo", () => {
  const entrada = validarEntrada({
    dia_semana: "sex",
    rotinas: [
      { id: "a", nome: "Cinema", comodo: "sala", horario: "20:00",
        duracao_min: 120, dias: [], cena: { luz_pct: 15, dispositivos: [] }, ativa: true },
      { id: "b", nome: "Leitura", comodo: "sala", horario: "21:00",
        duracao_min: 60, dias: [], cena: { luz_pct: 70, dispositivos: [] }, ativa: true },
      { id: "c", nome: "Chá", comodo: "cozinha", horario: "21:00",
        duracao_min: 30, dias: [], cena: { luz_pct: 90, dispositivos: [] }, ativa: true },
    ],
  });
  const plano = planejar(entrada);
  assert.equal(plano.conflitos.length, 1);
  assert.deepEqual(plano.conflitos[0].rotinas, ["a", "b"]);
});

test("estado da casa às 07:00 e às 03:00", () => {
  const entrada = entradaDemo();
  const manha = estadoAs(entrada, "07:00");
  assert.equal(manha.cozinha, 100);
  assert.equal(manha.quarto, 60);
  assert.equal(manha.sala, 0);
  const madrugada = estadoAs(entrada, "03:00");
  assert.ok(Object.values(madrugada).every((luz) => luz === 0));
});

test("validação rejeita entrada quebrada", () => {
  assert.throws(() => validarEntrada({ dia_semana: "xyz", rotinas: [] }), ErroRotina);
  assert.throws(() => validarEntrada({
    dia_semana: "seg",
    rotinas: [{ id: "a", nome: "A", comodo: "garagem", horario: "07:00",
      duracao_min: 10, dias: [], cena: { luz_pct: 50, dispositivos: [] } }],
  }), ErroRotina);
  assert.throws(() => validarEntrada({
    dia_semana: "seg",
    rotinas: [
      { id: "a", nome: "A", comodo: "sala", horario: "25:00",
        duracao_min: 10, dias: [], cena: { luz_pct: 50, dispositivos: [] } },
    ],
  }), ErroRotina);
  assert.throws(() => validarEntrada({
    dia_semana: "seg",
    rotinas: [
      { id: "a", nome: "A", comodo: "sala", horario: "07:00",
        duracao_min: 10, dias: [], cena: { luz_pct: 150, dispositivos: [] } },
    ],
  }), ErroRotina);
});

test("sugestão não repete rotina que já existe", () => {
  const entrada = entradaDemo();
  entrada.rotinas.push({
    id: "varanda-entardecer", nome: "Varanda no entardecer", comodo: "varanda",
    horario: "18:45", duracao_min: 60, dias: [],
    cena: { luz_pct: 80, dispositivos: [{ nome: "arandela", watts: 9 }] },
    ativa: true,
  });
  assert.equal(planejar(entrada).sugestoes.length, 0);
});
