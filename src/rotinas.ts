// rotinas.ts — núcleo do ARA 689 · Rotinas Domésticas.
//
// Rotinas da casa planejadas e simuladas localmente: cenas por cômodo,
// horários, conflitos, estimativa de energia e sugestões aprendidas dos
// padrões que você registra. Nenhum dispositivo real é controlado —
// o agente planeja e mostra; quem aperta o interruptor é você.

export interface Dispositivo {
  nome: string;
  watts: number;
}

export interface Cena {
  luz_pct: number;
  temperatura_c?: number;
  dispositivos: Dispositivo[];
}

export interface Rotina {
  id: string;
  nome: string;
  comodo: string;
  horario: string;
  duracao_min: number;
  dias: string[]; // vazio = todos os dias
  cena: Cena;
  ativa: boolean;
}

export interface Registro {
  data: string; // AAAA-MM-DD
  hora: string; // HH:MM
  comodo: string;
  acao: string;
}

export interface Entrada {
  dia_semana: string;
  rotinas: Rotina[];
  registros?: Registro[];
}

export interface EventoPlano {
  id: string;
  nome: string;
  comodo: string;
  inicio: string;
  fim: string;
  luz_pct: number;
  energia_kwh: number;
}

export interface Conflito {
  comodo: string;
  rotinas: [string, string];
  detalhe: string;
}

export interface Sugestao {
  comodo: string;
  acao: string;
  horario_sugerido: string;
  ocorrencias: number;
  dias_distintos: number;
  confianca_pct: number;
  motivo: string;
}

export interface Plano {
  dia_semana: string;
  resumo: string;
  linha_do_tempo: EventoPlano[];
  fora_do_dia: string[];
  conflitos: Conflito[];
  sugestoes: Sugestao[];
  energia_total_kwh: number;
  comodos: string[];
}

export class ErroRotina extends Error {}

export const COMODOS = [
  "sala", "cozinha", "quarto", "banheiro", "escritorio", "varanda",
] as const;

const DIAS = new Set(["seg", "ter", "qua", "qui", "sex", "sab", "dom"]);

export function minutos(hora: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(hora);
  if (!m) throw new ErroRotina(`hora "${hora}" inválida (use HH:MM)`);
  const h = Number(m[1]), min = Number(m[2]);
  if (h > 23 || min > 59) throw new ErroRotina(`hora "${hora}" inválida (use HH:MM)`);
  return h * 60 + min;
}

export function fmtHora(min: number): string {
  const total = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function ehObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validarEntrada(dados: unknown): Entrada {
  if (!ehObjeto(dados)) throw new ErroRotina("a entrada precisa ser um objeto JSON");
  const dia = dados.dia_semana;
  if (typeof dia !== "string" || !DIAS.has(dia)) {
    throw new ErroRotina(`dia_semana "${String(dia)}" inválido (seg..dom)`);
  }
  if (!Array.isArray(dados.rotinas) || dados.rotinas.length === 0) {
    throw new ErroRotina("informe ao menos uma rotina");
  }
  const ids = new Set<string>();
  const rotinas: Rotina[] = dados.rotinas.map((bruta, i) => {
    if (!ehObjeto(bruta)) throw new ErroRotina(`rotina ${i + 1} não é um objeto`);
    const r = bruta as unknown as Rotina;
    if (!r.id || !r.nome || !r.comodo) {
      throw new ErroRotina(`rotina ${i + 1}: id, nome e comodo são obrigatórios`);
    }
    if (ids.has(r.id)) throw new ErroRotina(`id de rotina duplicado: "${r.id}"`);
    ids.add(r.id);
    if (!(COMODOS as readonly string[]).includes(r.comodo)) {
      throw new ErroRotina(
        `rotina "${r.id}": cômodo "${r.comodo}" desconhecido (${COMODOS.join(", ")})`);
    }
    minutos(r.horario);
    if (!(r.duracao_min > 0) || r.duracao_min > 1440) {
      throw new ErroRotina(`rotina "${r.id}": duracao_min fora da faixa 1..1440`);
    }
    if (!Array.isArray(r.dias) || r.dias.some((d) => !DIAS.has(d))) {
      throw new ErroRotina(`rotina "${r.id}": dias deve listar seg..dom (ou [] p/ todos)`);
    }
    if (!ehObjeto(r.cena) || !(r.cena.luz_pct >= 0 && r.cena.luz_pct <= 100)) {
      throw new ErroRotina(`rotina "${r.id}": cena.luz_pct fora da faixa 0..100`);
    }
    if (!Array.isArray(r.cena.dispositivos)) {
      throw new ErroRotina(`rotina "${r.id}": cena.dispositivos precisa ser uma lista`);
    }
    for (const d of r.cena.dispositivos) {
      if (!d.nome || !(d.watts >= 0)) {
        throw new ErroRotina(`rotina "${r.id}": dispositivo sem nome ou watts negativo`);
      }
    }
    return { ...r, ativa: r.ativa !== false };
  });

  const registros: Registro[] = [];
  if (dados.registros !== undefined) {
    if (!Array.isArray(dados.registros)) {
      throw new ErroRotina("registros precisa ser uma lista");
    }
    for (const bruto of dados.registros) {
      if (!ehObjeto(bruto)) throw new ErroRotina("registro não é um objeto");
      const reg = bruto as unknown as Registro;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(reg.data ?? "")) {
        throw new ErroRotina(`registro com data "${String(reg.data)}" inválida (AAAA-MM-DD)`);
      }
      minutos(reg.hora);
      if (!reg.comodo || !reg.acao) {
        throw new ErroRotina("registro precisa de comodo e acao");
      }
      registros.push(reg);
    }
  }
  return { dia_semana: dia, rotinas, registros };
}

function energiaKwh(r: Rotina): number {
  const watts = r.cena.dispositivos.reduce((s, d) => s + d.watts, 0);
  return Math.round((watts * r.duracao_min) / 60 / 1000 * 1000) / 1000;
}

// Sugestões: mesmo cômodo + mesma ação, em janela de 60 min, em pelo
// menos 3 dias distintos dos registros. Confiança = fração dos dias
// registrados em que o padrão apareceu.
export function sugerir(entrada: Entrada): Sugestao[] {
  const registros = entrada.registros ?? [];
  if (registros.length === 0) return [];
  const diasRegistrados = new Set(registros.map((r) => r.data)).size;

  const grupos = new Map<string, Registro[]>();
  for (const reg of registros) {
    const chave = `${reg.comodo}|${reg.acao}`;
    grupos.set(chave, [...(grupos.get(chave) ?? []), reg]);
  }

  const sugestoes: Sugestao[] = [];
  for (const [chave, regs] of [...grupos.entries()].sort()) {
    const [comodo, acao] = chave.split("|");
    const ordenados = [...regs].sort((a, b) => minutos(a.hora) - minutos(b.hora));
    let melhor: Registro[] = [];
    for (let i = 0; i < ordenados.length; i++) {
      const janela = ordenados.filter(
        (r) => minutos(r.hora) - minutos(ordenados[i].hora) >= 0 &&
               minutos(r.hora) - minutos(ordenados[i].hora) <= 60);
      const diasJanela = new Set(janela.map((r) => r.data)).size;
      const diasMelhor = new Set(melhor.map((r) => r.data)).size;
      if (diasJanela > diasMelhor) melhor = janela;
    }
    const diasDistintos = new Set(melhor.map((r) => r.data)).size;
    if (diasDistintos < 3) continue;
    const horas = melhor.map((r) => minutos(r.hora)).sort((a, b) => a - b);
    const mediana = horas[Math.floor(horas.length / 2)];
    // Já existe rotina parecida nesse cômodo e horário? Então não sugere.
    const jaExiste = entrada.rotinas.some(
      (r) => r.comodo === comodo && Math.abs(minutos(r.horario) - mediana) <= 30);
    if (jaExiste) continue;
    sugestoes.push({
      comodo,
      acao,
      horario_sugerido: fmtHora(mediana),
      ocorrencias: melhor.length,
      dias_distintos: diasDistintos,
      confianca_pct: Math.round((diasDistintos / diasRegistrados) * 100),
      motivo: `você fez "${acao}" em ${diasDistintos} dias, sempre perto das ${fmtHora(mediana)}`,
    });
  }
  return sugestoes.sort((a, b) => b.confianca_pct - a.confianca_pct ||
    a.comodo.localeCompare(b.comodo));
}

export function planejar(entrada: Entrada): Plano {
  const doDia = entrada.rotinas.filter(
    (r) => r.ativa && (r.dias.length === 0 || r.dias.includes(entrada.dia_semana)));
  const fora = entrada.rotinas
    .filter((r) => !doDia.includes(r))
    .map((r) => r.id)
    .sort();

  const linha: EventoPlano[] = doDia
    .map((r) => ({
      id: r.id,
      nome: r.nome,
      comodo: r.comodo,
      inicio: r.horario,
      fim: fmtHora(minutos(r.horario) + r.duracao_min),
      luz_pct: r.cena.luz_pct,
      energia_kwh: energiaKwh(r),
    }))
    .sort((a, b) => a.inicio.localeCompare(b.inicio) || a.id.localeCompare(b.id));

  const conflitos: Conflito[] = [];
  for (let i = 0; i < doDia.length; i++) {
    for (let j = i + 1; j < doDia.length; j++) {
      const a = doDia[i], b = doDia[j];
      if (a.comodo !== b.comodo) continue;
      const iniA = minutos(a.horario), fimA = iniA + a.duracao_min;
      const iniB = minutos(b.horario), fimB = iniB + b.duracao_min;
      if (iniA < fimB && iniB < fimA) {
        const [primeira, segunda] = iniA <= iniB ? [a, b] : [b, a];
        conflitos.push({
          comodo: a.comodo,
          rotinas: [primeira.id, segunda.id],
          detalhe: `"${primeira.nome}" (${primeira.horario}–${fmtHora(minutos(primeira.horario) + primeira.duracao_min)}) e "${segunda.nome}" (${segunda.horario}–${fmtHora(minutos(segunda.horario) + segunda.duracao_min)}) se sobrepõem em ${a.comodo}`,
        });
      }
    }
  }
  conflitos.sort((x, y) => x.comodo.localeCompare(y.comodo) ||
    x.rotinas[0].localeCompare(y.rotinas[0]));

  const energiaTotal = Math.round(
    linha.reduce((s, e) => s + e.energia_kwh, 0) * 1000) / 1000;
  const comodos = [...new Set(linha.map((e) => e.comodo))].sort();
  const sugestoes = sugerir(entrada);

  return {
    dia_semana: entrada.dia_semana,
    resumo: `${linha.length} rotinas nesta ${entrada.dia_semana} em ${comodos.length} cômodos, ` +
      `${String(energiaTotal).replace(".", ",")} kWh estimados, ` +
      `${conflitos.length} conflito(s), ${sugestoes.length} sugestão(ões) dos seus padrões`,
    linha_do_tempo: linha,
    fora_do_dia: fora,
    conflitos,
    sugestoes,
    energia_total_kwh: energiaTotal,
    comodos,
  };
}

// Estado da casa num instante: quais cômodos estão "acesos" e com que luz.
export function estadoAs(entrada: Entrada, hora: string): Record<string, number> {
  const agora = minutos(hora);
  const estado: Record<string, number> = {};
  for (const comodo of COMODOS) estado[comodo] = 0;
  for (const r of entrada.rotinas) {
    if (!r.ativa || (r.dias.length > 0 && !r.dias.includes(entrada.dia_semana))) continue;
    const ini = minutos(r.horario);
    if (agora >= ini && agora < ini + r.duracao_min) {
      estado[r.comodo] = Math.max(estado[r.comodo], r.cena.luz_pct);
    }
  }
  return estado;
}
