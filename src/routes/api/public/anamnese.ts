import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import {
  apiError,
  apiGet,
  apiHandlers,
  apiPost,
  apiPut,
} from "@/lib/api-route";
import { loadPhoneAccess, saoPauloDay } from "@/lib/phone/access.server";
import {
  ANAMNESE_CHOICES,
  ageOn,
  medicalRestrictions,
} from "@/lib/phone/extras";

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const Answers = z.object({
  birthDate: z.iso.date(),
  sex: z.enum(ANAMNESE_CHOICES.sex),
  weightKg: z.number().min(25).max(350),
  heightCm: z.number().min(100).max(250),
  goal: z.enum(ANAMNESE_CHOICES.goal),
  trainedBefore: z.boolean(),
  place: z.enum(ANAMNESE_CHOICES.place),
  daysPerWeek: z.enum(ANAMNESE_CHOICES.days),
  level: z.enum(ANAMNESE_CHOICES.level),
  healthConditions: z.string().trim().max(1000),
  injuries: z.string().trim().max(1000),
  takesMedication: z.boolean(),
  medication: z.string().trim().max(500),
  mealsPerDay: z.enum(ANAMNESE_CHOICES.meals),
  foodRestrictions: z.string().trim().max(1000),
  sleep: z.enum(ANAMNESE_CHOICES.sleep),
  stress: z.enum(ANAMNESE_CHOICES.stress),
  wakeTime: Time,
  sleepTime: Time,
  trainingTime: Time,
  trainingPreferences: z.string().trim().max(1000),
  notes: z.string().trim().max(1500),
});

const COLUMNS =
  "anamnese_completa, data_nascimento, sexo, weight, height, objetivo_principal, ja_treinou_antes, local_treino, dias_disponiveis, nivel_experiencia, condicoes_saude, injuries, toma_medicamentos, restricoes_medicas, refeicoes_por_dia, restricoes_alimentares, qualidade_sono, nivel_estresse, horario_acorda, horario_dorme, horario_treino, preferencias_treino, observacoes_adicionais, age";
const hhmm = (value: string | null) => (value ? value.slice(0, 5) : null);

export const Route = createFileRoute("/api/public/anamnese")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAnamnese",
        summary:
          "Whether the student's initial questionnaire is done, with the answers already on file to prefill it.",
        output: z.object({
          completed: z.boolean(),
          hasAccess: z.boolean(),
          birthDate: z.string().nullable(),
          sex: z.string().nullable(),
          weightKg: z.number().nullable(),
          heightCm: z.number().nullable(),
          goal: z.string().nullable(),
          trainedBefore: z.boolean().nullable(),
          place: z.string().nullable(),
          daysPerWeek: z.string().nullable(),
          level: z.string().nullable(),
          healthConditions: z.string().nullable(),
          injuries: z.string().nullable(),
          takesMedication: z.boolean().nullable(),
          mealsPerDay: z.string().nullable(),
          foodRestrictions: z.string().nullable(),
          sleep: z.string().nullable(),
          stress: z.string().nullable(),
          wakeTime: z.string().nullable(),
          sleepTime: z.string().nullable(),
          trainingTime: z.string().nullable(),
          trainingPreferences: z.string().nullable(),
          notes: z.string().nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const [access, profile] = await Promise.all([
            loadPhoneAccess(supabase, userId),
            supabase
              .from("profiles")
              .select(COLUMNS)
              .eq("id", userId)
              .maybeSingle(),
          ]);
          if (profile.error) throw profile.error;
          const row = profile.data;
          return {
            completed: row?.anamnese_completa === true,
            hasAccess: access.level !== "none",
            birthDate: row?.data_nascimento ?? null,
            sex: row?.sexo ?? null,
            weightKg: row?.weight != null ? Number(row.weight) : null,
            heightCm: row?.height != null ? Number(row.height) : null,
            goal: row?.objetivo_principal ?? null,
            trainedBefore: row?.ja_treinou_antes ?? null,
            place: row?.local_treino ?? null,
            daysPerWeek: row?.dias_disponiveis ?? null,
            level: row?.nivel_experiencia ?? null,
            healthConditions: row?.condicoes_saude ?? null,
            injuries: row?.injuries ?? null,
            takesMedication: row?.toma_medicamentos ?? null,
            mealsPerDay: row?.refeicoes_por_dia ?? null,
            foodRestrictions: row?.restricoes_alimentares ?? null,
            sleep: row?.qualidade_sono ?? null,
            stress: row?.nivel_estresse ?? null,
            wakeTime: hhmm(row?.horario_acorda ?? null),
            sleepTime: hhmm(row?.horario_dorme ?? null),
            trainingTime: hhmm(row?.horario_treino ?? null),
            trainingPreferences: row?.preferencias_treino ?? null,
            notes: row?.observacoes_adicionais ?? null,
          };
        },
      }),
      apiPut({
        name: "saveAnamnese",
        summary:
          "Stores the student's initial questionnaire on their own profile.",
        input: Answers,
        output: z.object({ completed: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const today = saoPauloDay();
          const age = ageOn(input.birthDate, today);
          if (age < 14 || age > 100)
            throw apiError(400, "Data de nascimento inválida");
          const { error } = await supabase
            .from("profiles")
            .update({
              age,
              data_nascimento: input.birthDate,
              sexo: input.sex,
              weight: input.weightKg,
              height: input.heightCm,
              goals: input.goal,
              objetivo_principal: input.goal,
              ja_treinou_antes: input.trainedBefore,
              local_treino: input.place,
              availability: input.daysPerWeek,
              dias_disponiveis: input.daysPerWeek,
              nivel_experiencia: input.level,
              nivel_condicionamento: input.level,
              condicoes_saude: input.healthConditions,
              injuries: input.injuries,
              toma_medicamentos: input.takesMedication,
              restricoes_medicas: medicalRestrictions(
                input.injuries,
                input.takesMedication,
                input.medication,
              ),
              refeicoes_por_dia: input.mealsPerDay,
              restricoes_alimentares: input.foodRestrictions,
              qualidade_sono: input.sleep,
              nivel_estresse: input.stress,
              horario_acorda: input.wakeTime,
              horario_dorme: input.sleepTime,
              horario_treino: input.trainingTime,
              preferencias_treino: input.trainingPreferences,
              observacoes_adicionais: input.notes,
              anamnese_completa: true,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId);
          if (error) throw error;
          return { completed: true };
        },
      }),
      apiPost({
        name: "requestProtocol",
        summary:
          "Asks for the student's first training, diet or mindset plan from the questionnaire on file; the monthly limit still applies.",
        input: z.object({ kind: z.enum(["treino", "nutricao", "mindset"]) }),
        output: z.object({ created: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            throw apiError(403, "Plano sem acesso ativo");
          const [profile, subscription] = await Promise.all([
            supabase
              .from("profiles")
              .select(COLUMNS)
              .eq("id", userId)
              .maybeSingle(),
            supabase
              .from("subscriptions")
              .select("plan_type")
              .eq("user_id", userId)
              .eq("status", "active")
              .limit(1)
              .maybeSingle(),
          ]);
          if (profile.error) throw profile.error;
          if (subscription.error) throw subscription.error;
          const row = profile.data;
          if (!row?.anamnese_completa)
            throw apiError(400, "Anamnese ainda não preenchida");
          const { data, error } = await supabase.functions.invoke(
            "generate-protocol",
            {
              body: {
                tipo: input.kind,
                planType: subscription.data?.plan_type || "mensal",
                userContext: {
                  age: row.age,
                  weight: row.weight,
                  height: row.height,
                  sex: row.sexo,
                  goal: row.objetivo_principal,
                  trainingLevel: row.nivel_experiencia,
                  trainingLocation: row.local_treino,
                  daysAvailable: row.dias_disponiveis,
                  medicalRestrictions: row.restricoes_medicas,
                  dietaryRestrictions: row.restricoes_alimentares,
                  sleepQuality: row.qualidade_sono,
                  stressLevel: row.nivel_estresse,
                  observations: row.observacoes_adicionais,
                  preferencias_treino: row.preferencias_treino,
                  horario_treino: hhmm(row.horario_treino) || "18:00",
                  horario_acorda: hhmm(row.horario_acorda) || "06:00",
                  horario_dorme: hhmm(row.horario_dorme) || "22:00",
                  refeicoes_por_dia: row.refeicoes_por_dia || "5",
                  condicoes_saude: row.condicoes_saude,
                  toma_medicamentos: row.toma_medicamentos ? "sim" : "nao",
                },
              },
            },
          );
          // A refusal (monthly limit, review gate) is not an error for the student: the team prepares the plan.
          if (error)
            console.error("[api] requestProtocol: not generated", input.kind);
          return {
            created:
              !error && !(data && typeof data === "object" && "error" in data),
          };
        },
      }),
    ),
  },
});
