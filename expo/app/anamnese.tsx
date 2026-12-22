import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Choice, stackHeader } from "@/components/choice";
import { Toggle } from "@/components/native";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Collapsible } from "@/components/ui/Collapsible";
import { Input } from "@/components/ui/Input";
import { type AnamneseField, anamnesePending, pendingSummary, shownBirthDate, typedBirthDate, typedTime } from "@/lib/anamnese-form";
import { ApiError, getAnamnese, requestProtocol, saveAnamnese, type SaveAnamneseInput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { typedNumber } from "@/lib/number-input";
import { space, useThemeColors } from "@/lib/theme";
import { useRemote } from "@/lib/use-remote";

type In = SaveAnamneseInput;
const SEX: { value: In["sex"]; label: string }[] = [{ value: "masculino", label: "Masculino" }, { value: "feminino", label: "Feminino" }];
const GOAL: { value: In["goal"]; label: string }[] = [
  { value: "emagrecimento", label: "Perder gordura" },
  { value: "hipertrofia", label: "Ganhar massa" },
  { value: "definicao", label: "Definição" },
  { value: "saude", label: "Saúde geral" },
  { value: "condicionamento", label: "Condicionamento" },
  { value: "força", label: "Força" },
];
const PLACE: { value: In["place"]; label: string }[] = [{ value: "academia", label: "Academia" }, { value: "casa", label: "Em casa" }, { value: "ambos", label: "Ambos" }];
const DAYS: { value: In["daysPerWeek"]; label: string }[] = (["2", "3", "4", "5", "6"] as const).map((value) => ({ value, label: value }));
const LEVEL: { value: In["level"]; label: string }[] = [{ value: "iniciante", label: "Iniciante" }, { value: "intermediario", label: "Intermediário" }, { value: "avancado", label: "Avançado" }];
const MEALS: { value: In["mealsPerDay"]; label: string }[] = (["2", "3", "4", "5", "6+"] as const).map((value) => ({ value, label: value }));
const SLEEP: { value: In["sleep"]; label: string }[] = [{ value: "excelente", label: "Excelente" }, { value: "boa", label: "Boa" }, { value: "regular", label: "Regular" }, { value: "ruim", label: "Ruim" }];
const STRESS: { value: In["stress"]; label: string }[] = [{ value: "baixo", label: "Baixo" }, { value: "moderado", label: "Moderado" }, { value: "alto", label: "Alto" }, { value: "muito_alto", label: "Muito alto" }];
const among = <T extends string>(options: { value: T }[], value: string | null): T | null => options.find((o) => o.value === value)?.value ?? null;

function Field({ label, problem, ...props }: { label: string; problem?: string | null } & React.ComponentProps<typeof Input>) {
  const colors = useThemeColors();
  return (
    <View className="mt-inset">
      <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">{label}</Text>
      <Input accessibilityLabel={label} placeholderTextColor={colors.mutedForeground} className={problem ? "border-destructive" : ""} {...props} />
      {problem ? <Text className="mt-stack font-body text-[13px] leading-[18px] text-destructive">{problem}</Text> : null}
    </View>
  );
}

/** One part of the questionnaire on its own surface. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <SectionTitle>{title}</SectionTitle>
      <Card className="px-inset pb-inset">{children}</Card>
    </View>
  );
}

const filledCount = (...values: string[]) => values.filter((value) => value.trim().length > 0).length;
const optionalLabel = (count: number) => (count === 0 ? "Detalhes opcionais" : count === 1 ? "Detalhes opcionais (1 preenchido)" : `Detalhes opcionais (${count} preenchidos)`);

export default function Anamnese() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const router = useRouter();
  const remote = useRemote(getAnamnese, true);
  const [filled, setFilled] = useState(false);
  const [birth, setBirth] = useState("");
  const [sex, setSex] = useState<In["sex"] | null>(null);
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [goal, setGoal] = useState<In["goal"] | null>(null);
  const [trained, setTrained] = useState(false);
  const [place, setPlace] = useState<In["place"] | null>(null);
  const [days, setDays] = useState<In["daysPerWeek"] | null>(null);
  const [level, setLevel] = useState<In["level"] | null>(null);
  const [conditions, setConditions] = useState("");
  const [injuries, setInjuries] = useState("");
  const [takesMedication, setTakesMedication] = useState(false);
  const [medication, setMedication] = useState("");
  const [meals, setMeals] = useState<In["mealsPerDay"] | null>(null);
  const [foodRestrictions, setFoodRestrictions] = useState("");
  const [sleep, setSleep] = useState<In["sleep"] | null>(null);
  const [stress, setStress] = useState<In["stress"] | null>(null);
  const [wake, setWake] = useState("06:00");
  const [bed, setBed] = useState("22:00");
  const [trainingTime, setTrainingTime] = useState("18:00");
  const [preferences, setPreferences] = useState("");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState<"form" | "saving" | "planning" | "done">("form");
  const [planned, setPlanned] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  // Pending answers are pointed out only after the first try to save.
  const [tried, setTried] = useState(false);
  // True when the account already said "uses medication" but the text sent before is not shown here.
  const [medicationOnFile, setMedicationOnFile] = useState(false);

  const data = remote.data;
  useEffect(() => {
    // Answers already on file are filled in once; what the person types afterwards is never replaced.
    if (!data || filled) return;
    setFilled(true);
    setBirth(shownBirthDate(data.birthDate));
    setSex(among(SEX, data.sex));
    setWeight(data.weightKg !== null ? String(data.weightKg).replace(".", ",") : "");
    setHeight(data.heightCm !== null ? String(Math.round(data.heightCm)) : "");
    setGoal(among(GOAL, data.goal));
    setTrained(data.trainedBefore === true);
    setPlace(among(PLACE, data.place));
    setDays(among(DAYS, data.daysPerWeek));
    setLevel(among(LEVEL, data.level));
    setConditions(data.healthConditions ?? "");
    setInjuries(data.injuries ?? "");
    setTakesMedication(data.takesMedication === true);
    setMedicationOnFile(data.takesMedication === true);
    setMeals(among(MEALS, data.mealsPerDay));
    setFoodRestrictions(data.foodRestrictions ?? "");
    setSleep(among(SLEEP, data.sleep));
    setStress(among(STRESS, data.stress));
    if (data.wakeTime) setWake(data.wakeTime);
    if (data.sleepTime) setBed(data.sleepTime);
    if (data.trainingTime) setTrainingTime(data.trainingTime);
    setPreferences(data.trainingPreferences ?? "");
    setNotes(data.notes ?? "");
  }, [data, filled]);

  const weightKg = typedNumber(weight);
  const heightCm = typedNumber(height);
  const pendingAnswers = anamnesePending({ birth, weightKg, heightCm, sex, goal, level, place, days, meals, sleep, stress, wake, bed, trainingTime, takesMedication, medication });
  const missing = (field: AnamneseField) => (tried ? (pendingAnswers.find((p) => p.field === field)?.message ?? null) : null);

  const send = async () => {
    if (step !== "form" || !data) return;
    setTried(true);
    const birthDate = typedBirthDate(birth);
    const wakeTime = typedTime(wake);
    const sleepTime = typedTime(bed);
    const training = typedTime(trainingTime);
    if (pendingAnswers.length > 0) return setProblem(pendingSummary(pendingAnswers));
    // Unreachable once nothing is pending; kept so the types below are narrowed.
    if (!birthDate || weightKg === null || heightCm === null || !sex || !goal || !place || !days || !level || !meals || !sleep || !stress || !wakeTime || !sleepTime || !training) return;
    setProblem(null);
    setStep("saving");
    try {
      await saveAnamnese({
        birthDate, sex, weightKg, heightCm, goal, trainedBefore: trained, place, daysPerWeek: days, level,
        healthConditions: conditions.trim(), injuries: injuries.trim(), takesMedication, medication: medication.trim(),
        mealsPerDay: meals, foodRestrictions: foodRestrictions.trim(), sleep, stress,
        wakeTime, sleepTime, trainingTime: training, trainingPreferences: preferences.trim(), notes: notes.trim(),
      });
      if (!data.completed && data.hasAccess) {
        // The first plans come from these answers; a refusal leaves them to the team.
        setStep("planning");
        const results = await Promise.allSettled((["treino", "nutricao", "mindset"] as const).map((kind) => requestProtocol({ kind })));
        setPlanned(results.filter((result) => result.status === "fulfilled" && result.value.created).length);
      }
      success();
      setStep("done");
    } catch (error) {
      setStep("form");
      setProblem(error instanceof ApiError && error.status === 400 ? "Confira a data de nascimento e os campos preenchidos." : "Não foi possível salvar agora. Suas respostas continuam aqui: confira a conexão e tente de novo.");
    }
  };

  const pending = remoteState(remote, "Sua anamnese");
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen options={{ ...stackHeader("Perfil", colors), headerBackVisible: step === "form" || step === "done" }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: insets.bottom + space.pause }}>
        <ScreenTitle title="Anamnese" detail={step === "done" ? null : "Suas respostas orientam treino e dieta."} />
        {pending ? (
          pending
        ) : step === "done" ? (
          <Card className="mt-margin p-margin">
            <StatusBadge state="done" label="Respostas salvas" />
            <Text accessibilityLiveRegion="polite" className="mt-item font-body text-[15px] leading-[21px] text-foreground">
              {planned > 0
                ? "Seus planos já estão no app. A Equipe GB acompanha a partir daqui."
                : data?.completed
                  ? "A Equipe GB considera as suas respostas nos próximos ajustes."
                  : "A Equipe GB prepara o seu treino e a sua dieta. Eles aparecem no app assim que forem publicados."}
            </Text>
            <Button size="large" className="mt-inset" onPress={() => router.back()}>
              Concluir
            </Button>
          </Card>
        ) : step === "planning" || step === "saving" ? (
          <View accessibilityLiveRegion="polite">
            <Text className="mt-margin font-strong text-[17px] leading-[22px] text-foreground">{step === "saving" ? "Salvando as respostas" : "Preparando os seus planos"}</Text>
            <Text className="mt-inline font-body text-[15px] leading-[21px] text-muted-foreground">
              {step === "saving" ? "Só um instante." : "Isso leva alguns minutos. Você pode sair desta tela: os planos aparecem em Treino e Dieta."}
            </Text>
            <View className="mt-inset gap-item">
              <View className="h-[120px] rounded-card bg-card" />
              <View className="h-[120px] rounded-card bg-card" />
            </View>
          </View>
        ) : (
          <View>
            <Section title="Você">
              <Field label="Data de nascimento" value={birth} onChangeText={setBirth} placeholder="21/12/1990" keyboardType="numbers-and-punctuation" problem={missing("birth")} />
              <Choice label="Sexo" options={SEX} value={sex} onChange={setSex} problem={missing("sex")} />
              <View className="flex-row gap-item">
                <View className="flex-1"><Field label="Peso (kg)" value={weight} onChangeText={setWeight} placeholder="80,0" keyboardType="decimal-pad" problem={missing("weight")} /></View>
                <View className="flex-1"><Field label="Altura (cm)" value={height} onChangeText={setHeight} placeholder="175" keyboardType="number-pad" problem={missing("height")} /></View>
              </View>
            </Section>

            <Section title="Treino">
              <Choice label="Objetivo principal" options={GOAL} value={goal} onChange={setGoal} problem={missing("goal")} />
              <Choice label="Nível" options={LEVEL} value={level} onChange={setLevel} problem={missing("level")} />
              <Choice label="Onde você treina" options={PLACE} value={place} onChange={setPlace} problem={missing("place")} />
              <Choice label="Dias por semana" options={DAYS} value={days} onChange={setDays} problem={missing("days")} />
              <Field label="Horário do treino" value={trainingTime} onChangeText={setTrainingTime} placeholder="18:00" keyboardType="numbers-and-punctuation" problem={missing("trainingTime")} />
              <View className="mt-inset"><Toggle label="Já treinei musculação antes" value={trained} onChange={setTrained} /></View>
              <View className="mt-stack">
                <Collapsible label={optionalLabel(filledCount(preferences))} defaultOpen={preferences.trim().length > 0}>
                  <Field label="Preferências de treino" value={preferences} onChangeText={setPreferences} placeholder="Músculos a priorizar, exercícios de que gosta" multiline />
                </Collapsible>
              </View>
            </Section>

            <Section title="Saúde">
              <View className="mt-inset"><Toggle label="Uso medicamentos" value={takesMedication} onChange={setTakesMedication} /></View>
              {takesMedication ? (
                <View>
                  <Field label="Quais medicamentos" value={medication} onChangeText={setMedication} multiline problem={missing("medication")} />
                  {medicationOnFile && !medication.trim() && !missing("medication") ? (
                    <Text className="mt-stack font-body text-[13px] leading-[18px] text-muted-foreground">O texto enviado antes não aparece aqui. Informe de novo para salvar.</Text>
                  ) : null}
                </View>
              ) : null}
              <View className="mt-stack">
                <Collapsible label={optionalLabel(filledCount(conditions, injuries))} defaultOpen={filledCount(conditions, injuries) > 0}>
                  <Field label="Condições de saúde" value={conditions} onChangeText={setConditions} placeholder="Pressão alta, diabetes, outras" multiline />
                  <Field label="Dores ou lesões" value={injuries} onChangeText={setInjuries} placeholder="Onde dói e em que movimento" multiline />
                </Collapsible>
              </View>
            </Section>

            <Section title="Rotina">
              <Choice label="Refeições por dia" options={MEALS} value={meals} onChange={setMeals} problem={missing("meals")} />
              <Choice label="Qualidade do sono" options={SLEEP} value={sleep} onChange={setSleep} problem={missing("sleep")} />
              <Choice label="Nível de estresse" options={STRESS} value={stress} onChange={setStress} problem={missing("stress")} />
              <View className="flex-row gap-item">
                <View className="flex-1"><Field label="Acordo às" value={wake} onChangeText={setWake} placeholder="06:00" keyboardType="numbers-and-punctuation" problem={missing("wake")} /></View>
                <View className="flex-1"><Field label="Durmo às" value={bed} onChangeText={setBed} placeholder="22:00" keyboardType="numbers-and-punctuation" problem={missing("bed")} /></View>
              </View>
              <View className="mt-stack">
                <Collapsible label={optionalLabel(filledCount(foodRestrictions, notes))} defaultOpen={filledCount(foodRestrictions, notes) > 0}>
                  <Field label="Restrições alimentares" value={foodRestrictions} onChangeText={setFoodRestrictions} placeholder="Alergias, intolerâncias, o que não come" multiline />
                  <Field label="Observações" value={notes} onChangeText={setNotes} multiline />
                </Collapsible>
              </View>
            </Section>

            {problem ? (
              <Text accessibilityLiveRegion="polite" className="mt-inset font-body text-[15px] leading-[21px] text-destructive">
                {tried && pendingAnswers.length > 0 ? pendingSummary(pendingAnswers) : problem}
              </Text>
            ) : null}
            <Button size="large" className="mt-group" onPress={() => void send()}>
              {data?.completed ? "Salvar respostas" : "Enviar anamnese"}
            </Button>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
