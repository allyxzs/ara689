// pagina.ts — a casa de bonecas em corte: telhado de telhas, seis
// cômodos com mobília desenhada em CSS, janelas que acendem conforme
// a hora simulada. Sem CDN nem fonte externa; só chama a API local.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 689 — Rotinas Domésticas · casa de bonecas</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family: Georgia, "Times New Roman", serif; color:#2b2118;
    background: linear-gradient(180deg,#141e29 0%,#1d2733 55%,#26333f 100%); min-height:100vh; }
  .ceu { max-width:1020px; margin:0 auto; padding:26px 20px 40px; position:relative; }
  .lua { position:absolute; top:26px; right:36px; width:52px; height:52px; border-radius:50%;
    background:#f2e7c9; box-shadow:0 0 34px #f2e7c955, inset -12px 4px 0 #e2d3a8; }
  h1 { color:#f2e7c9; text-align:center; margin:6px 0 2px; font-size:31px; }
  .sub { color:#a9b8c4; text-align:center; font-style:italic; margin:0 0 22px; }
  .casa { max-width:860px; margin:0 auto; }
  .telhado { height:86px; margin:0 -26px; position:relative;
    background: repeating-linear-gradient(90deg,#8a4a3a 0 34px,#7c4032 34px 36px);
    clip-path: polygon(50% 0, 100% 100%, 0 100%); }
  .chamine { position:absolute; right:16%; top:-34px; width:34px; height:52px;
    background:#6e4a3a; border:3px solid #4a2f24; border-bottom:none; }
  .grade { display:grid; grid-template-columns:repeat(3,1fr); border:6px solid #e8dcc0;
    border-top:none; box-shadow:0 22px 44px rgba(0,0,0,.55); }
  .comodo { min-height:168px; padding:12px 14px; position:relative; cursor:pointer;
    border:2.5px solid #e8dcc0; transition: background .45s ease; overflow:hidden; }
  .comodo:hover { outline:3px dashed #ffd873; outline-offset:-8px; }
  .comodo.selecionado { outline:4px solid #ffd873; outline-offset:-8px; }
  .comodo .nome { font-size:17px; font-weight:bold; letter-spacing:.4px; }
  .comodo .rotina { font-size:13px; font-family:ui-monospace,Menlo,Consolas,monospace; margin-top:3px; }
  .comodo .movel { position:absolute; bottom:10px; left:14px; font-size:30px; line-height:1;
    filter: drop-shadow(0 3px 2px rgba(0,0,0,.35)); }
  .comodo .lampada { position:absolute; top:10px; right:14px; width:20px; height:20px;
    border-radius:50%; border:2px solid #b98a2e; background:#39434e; transition:all .45s ease; }
  .comodo.aceso .lampada { background:#ffd873; box-shadow:0 0 22px 6px #ffd87388; }
  .chao { height:16px; margin:0 -26px; background:#4a5a43; border-radius:0 0 10px 10px; }
  .painel { max-width:860px; margin:24px auto 0; background:#f7efdb; border-radius:12px;
    border:3px solid #c9ab7c; padding:18px 22px; box-shadow:0 10px 26px rgba(0,0,0,.45); }
  .painel h2 { margin:0 0 10px; font-size:20px; }
  label { display:block; font-variant:small-caps; letter-spacing:.6px; font-size:14px; }
  label output { font-weight:bold; font-variant:normal; font-size:17px; }
  input[type=range] { width:100%; accent-color:#b3542e; }
  textarea { width:100%; height:150px; font-family:ui-monospace,Menlo,Consolas,monospace;
    font-size:12px; background:#fffaf0; border:1.5px solid #b99b6b; border-radius:6px;
    padding:8px; color:#2b2118; }
  .botoes { display:flex; gap:12px; flex-wrap:wrap; margin-top:12px; }
  button { font:inherit; font-weight:bold; cursor:pointer; border-radius:999px;
    border:2px solid #5d3a1e; padding:9px 20px; background:#e8a13a; color:#2b2118;
    box-shadow:0 3px 0 #5d3a1e; }
  button:active { transform:translateY(2px); box-shadow:0 1px 0 #5d3a1e; }
  .linha { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:14px; padding:3px 0;
    border-top:1.5px dashed #d8c49a; }
  .linha:first-of-type { border-top:none; }
  .sugestao { background:#fdf3d3; border:1.5px solid #e8c96a; border-radius:8px;
    padding:9px 12px; margin-top:9px; }
  .erro { color:#8f2d1d; font-weight:bold; }
  .rodape { text-align:center; color:#a9b8c4; font-style:italic; margin-top:20px; font-size:14px; }
  @media (max-width:640px){ .grade{grid-template-columns:repeat(2,1fr);} }
</style>
</head>
<body>
<main class="ceu">
  <div class="lua" aria-hidden="true"></div>
  <h1>ARA 689 · Rotinas Domésticas</h1>
  <p class="sub">a casa de bonecas que aprende com você — arraste a hora e veja os cômodos acenderem</p>

  <div class="casa">
    <div class="telhado"><div class="chamine"></div></div>
    <div class="grade" id="grade"></div>
    <div class="chao"></div>
  </div>

  <section class="painel">
    <h2>Relógio da casa</h2>
    <label>Hora simulada <output id="saida-hora">07:00</output>
      <input type="range" id="ctl-hora" min="0" max="1439" step="15" value="420"></label>
    <p id="detalhe-comodo" style="margin:8px 0 0">Clique num cômodo para ver as rotinas dele.</p>
  </section>

  <section class="painel">
    <h2>Plano do dia e o que a casa aprendeu</h2>
    <div id="resultado"><p>Carregando a casa de exemplo…</p></div>
    <p style="margin:16px 0 6px">Rotinas e registros (JSON editável):</p>
    <textarea id="entrada" spellcheck="false"></textarea>
    <div class="botoes"><button id="btn-planejar">🏠 Replanejar a casa</button></div>
    <p class="erro" id="erro"></p>
  </section>

  <p class="rodape">Tudo local em 127.0.0.1:6890 — simulação e sugestões apenas; nenhum dispositivo real é controlado.</p>
</main>
<script>
const $ = id => document.getElementById(id);
const COMODOS = [
  ["quarto","quarto","🛏️"],["banheiro","banheiro","🛁"],["escritorio","escritório","🖥️"],
  ["sala","sala","🛋️"],["cozinha","cozinha","🍳"],["varanda","varanda","🪴"]
];
let planoAtual = null;

const grade = $("grade");
for (const [id, nome, movel] of COMODOS) {
  const div = document.createElement("div");
  div.className = "comodo"; div.id = "comodo-" + id; div.dataset.comodo = id;
  div.innerHTML = '<span class="lampada"></span><div class="nome">' + nome + '</div>' +
    '<div class="rotina"></div><div class="movel">' + movel + '</div>';
  div.addEventListener("click", () => selecionar(id, nome));
  grade.appendChild(div);
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function fmtHora(min){return String(Math.floor(min/60)).padStart(2,"0")+":"+String(min%60).padStart(2,"0");}

function pintar(estado) {
  for (const [id] of COMODOS) {
    const luz = estado[id] ?? 0;
    const el = $("comodo-" + id);
    const r = Math.round(38 + 212 * luz / 100), g = Math.round(48 + 166 * luz / 100),
          b = Math.round(66 + 64 * luz / 100);
    el.style.background = "rgb(" + r + "," + g + "," + b + ")";
    el.style.color = luz > 45 ? "#2b2118" : "#c8d4de";
    el.classList.toggle("aceso", luz > 0);
    const ativa = planoAtual?.linha_do_tempo.find(e => e.comodo === id &&
      fmtHora(+$("ctl-hora").value) >= e.inicio && fmtHora(+$("ctl-hora").value) < e.fim);
    el.querySelector(".rotina").textContent = ativa
      ? ativa.inicio + " " + ativa.nome + " · luz " + ativa.luz_pct + "%"
      : (luz > 0 ? "luz " + luz + "%" : "apagado");
  }
}
async function atualizarHora() {
  $("saida-hora").textContent = fmtHora(+$("ctl-hora").value);
  let entrada;
  try { entrada = JSON.parse($("entrada").value); } catch { return; }
  entrada.hora = fmtHora(+$("ctl-hora").value);
  const resp = await fetch("/api/estado", { method:"POST",
    headers:{"content-type":"application/json"}, body: JSON.stringify(entrada) });
  if (resp.ok) pintar((await resp.json()).estado);
}
$("ctl-hora").addEventListener("input", atualizarHora);

function selecionar(id, nome) {
  document.querySelectorAll(".comodo").forEach(el =>
    el.classList.toggle("selecionado", el.dataset.comodo === id));
  const rotinas = planoAtual?.linha_do_tempo.filter(e => e.comodo === id) ?? [];
  $("detalhe-comodo").textContent = rotinas.length
    ? nome + ": " + rotinas.map(e => e.inicio + "–" + e.fim + " " + e.nome).join(" · ")
    : nome + ": nenhuma rotina hoje — cômodo descansando.";
}

function mostrarPlano(plano) {
  planoAtual = plano;
  let html = "<p><strong>" + esc(plano.resumo) + ".</strong></p>";
  for (const e of plano.linha_do_tempo) {
    html += '<div class="linha">' + e.inicio + "–" + e.fim + " · " + esc(e.comodo) +
      " · " + esc(e.nome) + " (luz " + e.luz_pct + "%, " +
      String(e.energia_kwh).replace(".", ",") + " kWh)</div>";
  }
  for (const c of plano.conflitos) {
    html += '<div class="sugestao">⚠️ ' + esc(c.detalhe) + "</div>";
  }
  for (const s of plano.sugestoes) {
    html += '<div class="sugestao">💡 <strong>' + esc(s.comodo) + " às " +
      s.horario_sugerido + '</strong>: "' + esc(s.acao) + '" — ' + esc(s.motivo) +
      " (confiança " + s.confianca_pct + "%). Quer virar rotina?</div>";
  }
  $("resultado").innerHTML = html;
}

async function planejar() {
  $("erro").textContent = "";
  let entrada;
  try { entrada = JSON.parse($("entrada").value); }
  catch (e) { $("erro").textContent = "JSON inválido: " + e.message; return; }
  const resp = await fetch("/api/planejar", { method:"POST",
    headers:{"content-type":"application/json"}, body: JSON.stringify(entrada) });
  const dados = await resp.json();
  if (!resp.ok) { $("erro").textContent = dados.erro || "erro inesperado"; return; }
  mostrarPlano(dados);
  atualizarHora();
}
$("btn-planejar").addEventListener("click", planejar);

(async () => {
  const resp = await fetch("/api/demo");
  const dados = await resp.json();
  $("entrada").value = JSON.stringify(dados.entrada, null, 2);
  mostrarPlano(dados.plano);
  atualizarHora();
})();
</script>
</body>
</html>
`;
}
