import { expect, test } from "bun:test";

import { analysisView, firstSentence } from "./analysis-view";

const sections = [
  { title: "Resumo", lines: ["Evolução consistente no período. O volume de treino foi mantido."] },
  { title: "O que mudou", lines: ["Redução visível na região abdominal. Mais definição nos ombros.", "Postura mais alinhada"] },
  { title: "Pontos de atenção", lines: ["Assimetria leve entre os ombros"] },
  { title: "Peso", lines: ["Queda de 1,4 kg coerente com o plano."] },
  { title: "Treino", lines: ["Manter a progressão de carga"] },
  { title: "Próximos 30 dias", lines: ["Manter 4 treinos por semana", "Registrar as refeições", "Novo check-in em 30 dias"] },
];

test("a leitura vira três achados, um checklist e o texto completo sob demanda", () => {
  const view = analysisView(sections);
  expect(view.findings).toEqual([
    { title: "O que mudou", text: "Redução visível na região abdominal." },
    { title: "Pontos de atenção", text: "Assimetria leve entre os ombros" },
    { title: "Peso", text: "Queda de 1,4 kg coerente com o plano." },
  ]);
  expect(view.checklist).toEqual(["Manter 4 treinos por semana", "Registrar as refeições", "Novo check-in em 30 dias"]);
  expect(view.detail.map((s) => s.title)).toEqual(["Resumo", "O que mudou", "Pontos de atenção", "Peso", "Treino"]);
});

test("texto livre vira um achado só, sem inventar os outros", () => {
  const view = analysisView([{ title: "Resumo", lines: ["Boa evolução geral."] }]);
  expect(view.findings).toEqual([{ title: "Resumo", text: "Boa evolução geral." }]);
  expect(view.checklist).toEqual([]);
  expect(analysisView([]).findings).toEqual([]);
});

test("a primeira frase não corta número decimal nem abreviação curta", () => {
  expect(firstSentence("Queda de 1,4 kg no período. Seguir.")).toBe("Queda de 1,4 kg no período.");
  expect(firstSentence("Sem ponto final")).toBe("Sem ponto final");
});
