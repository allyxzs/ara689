# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 689 — Rotinas Domésticas (TypeScript no Node 22+,
  zero dependências), da família 6xx de Automação & Integrações.
- Rotinas locais por cômodo (sala, cozinha, quarto, banheiro,
  escritório, varanda) com cena (luz %, temperatura, dispositivos e
  watts), horário, duração e dias da semana.
- Plano do dia: linha do tempo ordenada, rotinas fora do dia,
  conflitos de sobreposição no mesmo cômodo e estimativa de energia
  em kWh por cena e no total.
- Sugestões que aprendem com você: padrões dos seus registros
  (mesmo cômodo e ação, janela de 60 min, 3+ dias distintos) viram
  sugestão de rotina com horário mediano e confiança — sem repetir
  rotina que já existe.
- Casa de bonecas em corte em `127.0.0.1:6890`: arrastar a hora
  acende e apaga os cômodos, clicar num cômodo mostra suas rotinas,
  JSON editável chama `/api/planejar` e `/api/estado`; API com
  `/api/health` e `/api/demo`.
- CLI `demo`, `planejar`, `serve`, `grafico`, `--version` e `help`;
  gráfico SVG (casa em corte) gerado pelo próprio código,
  determinístico byte a byte.
- Nenhum dispositivo real é controlado: planejamento, simulação e
  sugestões apenas, tudo nesta máquina.
