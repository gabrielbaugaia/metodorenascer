import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Choice, stackHeader } from "@/components/choice";
import { Toggle } from "@/components/native";
import { remoteState, ScreenTitle, SectionTitle } from "@/components/screen";
import { GlassButton } from "@/components/ui/GlassButton";
import { Input } from "@/components/ui/Input";
import { shownBirthDate, typedBirthDate, typedTime } from "@/lib/anamnese-form";
import { ApiError, getAnamnese, requestProtocol, saveAnamnese, type SaveAnamneseInput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { typedNumber } from "@/lib/number-input";
import { accentDeep, space, useThemeColors } from "@/lib/theme";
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

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof Input>) {
  const colors = useThemeColors();
  return (
    <View className="mt-inset">
      <Text className="mb-stack font-medium text-[15px] leading-[20px] text-foreground">{label}</Text>
      <Input accessibilityLabel={label} placeholderTextColor={colors.mutedForeground} className="font-body text-[17px]" {...props} />
    </View>
  );
}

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

  const send = async () => {
    if (step !== "form" || !data) return;
    const birthDate = typedBirthDate(birth);
    const weightKg = typedNumber(weight);
    const heightCm = typedNumber(height);
    const wakeTime = typedTime(wake);
    const sleepTime = typedTime(bed);
    const training = typedTime(trainingTime);
    if (!birthDate) return setProblem("Informe a data de nascimento como dia/mês/ano.");
    if (weightKg === null || weightKg < 25 || weightKg > 350) return setProblem("Informe o seu peso, em kg.");
    if (heightCm === null || heightCm < 100 || heightCm > 250) return setProblem("Informe a sua altura, em centímetros.");
    if (!sex || !goal || !place || !days || !level || !meals || !sleep || !stress) return setProblem("Falta escolher uma das opções acima.");
    if (!wakeTime || !sleepTime || !training) return setProblem("Informe os horários como 06:00.");
    if (takesMedication && !medication.trim()) return setProblem("Informe quais medicamentos você usa.");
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
        <ScreenTitle title="Anamnese" detail={step === "done" ? null : "Suas respostas orientam o treino e a dieta"} />
        {pending ? (
          pending
        ) : step === "done" ? (
          <View>
            <Text className="mt-group font-display text-[22px] leading-[28px] text-foreground">Respostas salvas</Text>
            <Text className="mt-stack font-body text-[17px] leading-[24px] text-muted-foreground">
              {planned > 0
                ? "Seus planos já estão no app. A Equipe GB acompanha a partir daqui."
                : data?.completed
                  ? "A Equipe GB considera as suas respostas nos próximos ajustes."
                  : "A Equipe GB prepara o seu treino e a sua dieta. Eles aparecem no app assim que forem publicados."}
            </Text>
            <View className="mt-group">
              <GlassButton label="Concluir" prominent fullWidth tint={accentDeep} onPress={() => router.back()} />
            </View>
          </View>
        ) : step === "planning" || step === "saving" ? (
          <View accessibilityLiveRegion="polite">
            <Text className="mt-group font-display text-[22px] leading-[28px] text-foreground">{step === "saving" ? "Salvando as respostas" : "Preparando os seus planos"}</Text>
            <Text className="mt-stack font-body text-[17px] leading-[24px] text-muted-foreground">
              {step === "saving" ? "Só um instante." : "Isso leva alguns minutos. Você pode sair desta tela: os planos aparecem em Treino e Dieta."}
            </Text>
            <View className="mt-group h-[20px] w-[70%] rounded-control bg-muted" />
            <View className="mt-inset h-[20px] w-[50%] rounded-control bg-muted" />
          </View>
        ) : (
          <View>
            <SectionTitle>Você</SectionTitle>
            <Field label="Data de nascimento" value={birth} onChangeText={setBirth} placeholder="21/12/1990" keyboardType="numbers-and-punctuation" />
            <Choice label="Sexo" options={SEX} value={sex} onChange={setSex} />
            <View className="flex-row gap-item">
              <View className="flex-1"><Field label="Peso (kg)" value={weight} onChangeText={setWeight} placeholder="80,0" keyboardType="decimal-pad" /></View>
              <View className="flex-1"><Field label="Altura (cm)" value={height} onChangeText={setHeight} placeholder="175" keyboardType="number-pad" /></View>
            </View>

            <SectionTitle>Treino</SectionTitle>
            <Choice label="Objetivo principal" options={GOAL} value={goal} onChange={setGoal} />
            <Choice label="Nível" options={LEVEL} value={level} onChange={setLevel} />
            <Choice label="Onde você treina" options={PLACE} value={place} onChange={setPlace} />
            <Choice label="Dias por semana" options={DAYS} value={days} onChange={setDays} />
            <View className="mt-inset"><Toggle label="Já treinei musculação antes" value={trained} onChange={setTrained} /></View>
            <Field label="Horário do treino" value={trainingTime} onChangeText={setTrainingTime} placeholder="18:00" keyboardType="numbers-and-punctuation" />
            <Field label="Preferências de treino (opcional)" value={preferences} onChangeText={setPreferences} placeholder="Músculos que quer priorizar, exercícios de que gosta" multiline />

            <SectionTitle>Saúde</SectionTitle>
            <Field label="Condições de saúde (opcional)" value={conditions} onChangeText={setConditions} placeholder="Pressão alta, diabetes, outras" multiline />
            <Field label="Dores ou lesões (opcional)" value={injuries} onChangeText={setInjuries} placeholder="Onde dói e em que movimento" multiline />
            <View className="mt-inset"><Toggle label="Uso medicamentos" value={takesMedication} onChange={setTakesMedication} /></View>
            {takesMedication ? <Field label="Quais medicamentos" value={medication} onChangeText={setMedication} multiline /> : null}

            <SectionTitle>Rotina</SectionTitle>
            <Choice label="Refeições por dia" options={MEALS} value={meals} onChange={setMeals} />
            <Field label="Restrições alimentares (opcional)" value={foodRestrictions} onChangeText={setFoodRestrictions} placeholder="Alergias, intolerâncias, o que não come" multiline />
            <Choice label="Qualidade do sono" options={SLEEP} value={sleep} onChange={setSleep} />
            <Choice label="Nível de estresse" options={STRESS} value={stress} onChange={setStress} />
            <View className="flex-row gap-item">
              <View className="flex-1"><Field label="Acordo às" value={wake} onChangeText={setWake} placeholder="06:00" keyboardType="numbers-and-punctuation" /></View>
              <View className="flex-1"><Field label="Durmo às" value={bed} onChangeText={setBed} placeholder="22:00" keyboardType="numbers-and-punctuation" /></View>
            </View>
            <Field label="Observações (opcional)" value={notes} onChangeText={setNotes} multiline />

            {problem ? <Text accessibilityLiveRegion="polite" className="mt-inset font-body text-[15px] leading-[20px] text-destructive">{problem}</Text> : null}
            <View className="mt-group">
              <GlassButton label={data?.completed ? "Salvar respostas" : "Enviar anamnese"} prominent fullWidth tint={accentDeep} onPress={() => void send()} />
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
