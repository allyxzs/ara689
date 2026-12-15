# ARA 689 · Rotinas Domésticas

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="120" alt="Logo do ARA 689 — casa de bonecas acesa">

> **Casa automatizada por rotinas que aprendem com você** — na casa de
> bonecas em corte, sem controlar nenhum dispositivo real.

Família **ARA 6xx · Automação & Integrações**. O 689 é a casa de
bonecas aberta na frente: telhado, seis cômodos, janelinhas que
acendem. Você descreve as rotinas (cômodo, horário, cena de luz e
aparelhos) e anota o que faz na mão; ele monta a **linha do tempo do
dia**, aponta **conflitos** no mesmo cômodo, estima a **energia** de
cada cena e **sugere rotinas novas** a partir dos seus padrões —
"você acendeu a luz da varanda em 5 dias, sempre perto das 18:50".
Ele planeja e sugere; quem aperta o interruptor é você.

![A casa de bonecas em corte](assets/print.png)

## O que ele faz

- **Rotinas por cômodo** (sala, cozinha, quarto, banheiro,
  escritório, varanda) com cena completa: `luz_pct`, temperatura
  opcional e dispositivos com watts.
- **Plano do dia**: linha do tempo ordenada do dia da semana pedido,
  rotinas que ficam fora de hoje (outro dia ou desativadas) e
  estimativa de energia em kWh por cena e no total.
- **Conflitos**: duas rotinas sobrepostas no mesmo cômodo aparecem
  nomeadas, com os horários — antes de a casa brigar consigo mesma.
- **Aprende com você**: dos `registros` que você anota (data, hora,
  cômodo, ação), padrões repetidos em **3+ dias distintos** dentro de
  uma janela de 60 minutos viram sugestão com horário mediano e
  confiança (fração dos dias registrados). Se a rotina já existe,
  ele não sugere de novo.
- **Simulação da casa**: o estado de cada cômodo em qualquer hora —
  na web, arrastar o relógio acende e apaga a casa de bonecas.

## Demo (saída real, determinística e offline)

```console
$ ./bin/ara689 demo
ARA 689 — Rotinas Domésticas · casa de bonecas em corte
Segunda-feira fictícia: 4 rotinas nesta seg em 4 cômodos, 1,228 kWh estimados, 0 conflito(s), 1 sugestão(ões) dos seus padrões.

Linha do tempo da casa:
  06:30–07:15  quarto      Acordar suave (luz 60%, 0,459 kWh)
  07:00–07:40  cozinha     Café da manhã (luz 100%, 0,547 kWh)
  09:00–13:00  escritório  Expediente em casa (luz 80%, 0,22 kWh)
  22:30–22:45  sala        Boa noite (luz 0%, 0,002 kWh)
  fora de hoje: banho-relaxante, cinema

O que a casa aprendeu dos seus registros:
  💡 varanda às 18:50: "acender luz da varanda" — você fez "acender luz da varanda" em 5 dias, sempre perto das 18:50 (confiança 100%)

Simulação local: nenhum dispositivo real é controlado — o agente
planeja, estima e sugere; quem aperta o interruptor é você.
```

![Casa em corte com os cômodos do dia](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (TypeScript com type stripping nativo, zero
dependências):

```sh
./bin/ara689 demo                               # ensaio offline
./bin/ara689 planejar exemplo/casa-exemplo.json # plano do dia (JSON)
./bin/ara689 serve                              # casa em http://127.0.0.1:6890
./bin/ara689 grafico > assets/grafico.svg       # casa em corte SVG
./bin/ara689 --version
make check                                      # testes + demo + gráfico byte a byte
```

Na casa web, o controle de hora acende os cômodos conforme as
rotinas, clicar num cômodo lista as rotinas dele e o JSON de
rotinas/registros é editável na própria página.

## Formato de entrada

Veja [`exemplo/casa-exemplo.json`](exemplo/casa-exemplo.json): um
objeto com `dia_semana` (`seg`…`dom`), `rotinas` (cada uma com `id`,
`nome`, `comodo`, `horario`, `duracao_min`, `dias` — vazio = todos —
`cena` e `ativa`) e `registros` opcionais para as sugestões.

## API local

Servidor só em `127.0.0.1:6890`, sem rede externa:

| Rota | O que faz |
|---|---|
| `GET /` | a casa de bonecas em corte |
| `GET /api/health` | `{"ok":true,"agente":"ara689","porta":6890}` |
| `GET /api/demo` | entrada fictícia + plano da segunda-feira |
| `POST /api/planejar` | corpo = entrada JSON → linha do tempo, conflitos, energia, sugestões |
| `POST /api/estado` | corpo = entrada + `hora` → luz de cada cômodo naquele instante |

## Testes

```sh
node --test tests/*.test.ts   # 15 testes
```

Cobrem o núcleo (linha do tempo, energia, sugestão aprendida,
conflito, estado da casa, validação, não repetir sugestão), a demo
e o gráfico determinísticos, a CLI e o servidor (health, página sem
rede externa, demo, POSTs e erros 400/404/405).

## Privacidade

Local e privado por construção: o servidor escuta só em
`127.0.0.1`, não há telemetria, CDN nem fonte externa, e o agente
**não** fala com lâmpada, tomada ou hub nenhum — ele trabalha só com
o JSON que você entrega, nesta máquina. Os registros dos seus
hábitos ficam no seu arquivo; a "aprendizagem" é contagem de
padrões, não nuvem.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 allyxzs.
