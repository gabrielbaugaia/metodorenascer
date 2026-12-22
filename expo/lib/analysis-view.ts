// The automatic reading of a check-in, arranged to be scanned: three findings, a checklist for the next 30 days,
// and the full text one tap away. Only the stored text is used; nothing is added to it.

export type AnalysisSection = { title: string; lines: string[] };
export type AnalysisView = {
  findings: { title: string; text: string }[];
  checklist: string[];
  detail: AnalysisSection[];
};

const NEXT = "Próximos 30 dias";
// What leads: what changed, what asks for attention, the weight. The summary and the rest fill in when those are absent.
const ORDER = ["O que mudou", "Pontos de atenção", "Peso", "Resumo", "Treino", "Alimentação"];

/** The first sentence of a line; the whole line when it has no sentence end. */
export function firstSentence(line: string): string {
  const text = line.trim();
  const match = /^(.{20,}?[.!?])(\s|$)/.exec(text);
  return (match?.[1] ?? text).trim();
}

export function analysisView(sections: readonly AnalysisSection[]): AnalysisView {
  const filled = sections.map((s) => ({ title: s.title, lines: s.lines.map((line) => line.trim()).filter(Boolean) })).filter((s) => s.lines.length > 0);
  const byTitle = new Map(filled.map((s) => [s.title, s]));
  const ordered = [...ORDER.flatMap((title) => byTitle.get(title) ?? []), ...filled.filter((s) => !ORDER.includes(s.title) && s.title !== NEXT)];
  const findings = ordered.slice(0, 3).map((s) => ({ title: s.title, text: firstSentence(s.lines[0] ?? "") })).filter((f) => f.text.length > 0);
  return {
    findings,
    checklist: byTitle.get(NEXT)?.lines ?? [],
    detail: filled.filter((s) => s.title !== NEXT),
  };
}
