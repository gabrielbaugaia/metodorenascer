import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

export type AppTab = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

/** The app's sections, in order. Both tab layouts map over this list. */
export const tabs: AppTab[] = [
  { name: "index", title: "Hoje", sf: { default: "sun.max", selected: "sun.max.fill" }, md: "today", web: "today" },
  { name: "treino", title: "Treino", sf: { default: "dumbbell", selected: "dumbbell.fill" }, md: "fitness_center", web: "fitness_center" },
  { name: "dieta", title: "Dieta", sf: { default: "fork.knife", selected: "fork.knife" }, md: "restaurant", web: "restaurant" },
  { name: "evolucao", title: "Evolução", sf: { default: "chart.line.uptrend.xyaxis", selected: "chart.line.uptrend.xyaxis" }, md: "trending_up", web: "trending_up" },
  { name: "perfil", title: "Perfil", sf: { default: "person", selected: "person.fill" }, md: "person", web: "person" },
];

export const accent = palette.dark.primary;
/** Android's selected-tab pill: the bronze at low strength over graphite. */
export const accentTint = "#3a2f20";
