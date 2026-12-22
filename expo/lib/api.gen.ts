// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CompleteWorkoutInput {
  workoutLabel: string;
  exercisesCompleted: number;
  durationMinutes: number;
  effort?: "leve" | "moderado" | "intenso" | "maximo";
  note?: string;
}
export interface CompleteWorkoutOutput {
  completedThisWeek: number;
  streak: number;
}
/** Records today's session as done, once per day, with how hard it felt. */
export function completeWorkout(input: CompleteWorkoutInput): Promise<CompleteWorkoutOutput> {
  return api.post<CompleteWorkoutOutput>(`/api/public/training`, input);
}

export interface CreateCheckinInput {
  weightKg: number;
  note?: string;
  photos: {
    frente?: string;
    lado?: string;
    costas?: string;
  };
}
export interface CreateCheckinOutput {
  id: string;
  weightKg: number;
  date: string;
}
/** Records a check-in: today's weight, a note and the photos already uploaded. */
export function createCheckin(input: CreateCheckinInput): Promise<CreateCheckinOutput> {
  return api.post<CreateCheckinOutput>(`/api/public/checkins`, input);
}

export interface DeleteAccountInput {
  confirm: "EXCLUIR";
}
export interface DeleteAccountOutput {
  completed: boolean;
}
/** Deletes the signed-in student's account and data; when it cannot finish, leaves the request for the team. */
export function deleteAccount(input: DeleteAccountInput): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface GetAssessmentInput {
  id: string;
}
export interface GetAssessmentOutput {
  id: string;
  date: string;
  weightKg: number | null;
  heightCm: number | null;
  bodyFatPct: number | null;
  fatMassKg: number | null;
  leanMassKg: number | null;
  bmi: number | null;
  waistHipRatio: number | null;
  waistHeightRatio: number | null;
  skinfoldSumMm: number | null;
  skinfolds: {
    name: string;
    value: number;
  }[];
  circumferences: {
    name: string;
    value: number;
  }[];
  notes: string | null;
  recommendations: string | null;
  photos: {
    position: string;
    url: string;
  }[];
}
/** One published physical assessment with its measurements and photos. */
export function getAssessment(input: GetAssessmentInput): Promise<GetAssessmentOutput> {
  const { id, ...rest } = input;
  return api.get<GetAssessmentOutput>(`/api/public/assessments/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetEvolutionOutput {
  currentWeightKg: number | null;
  weights: {
    id: string;
    date: string;
    weightKg: number;
  }[];
  assessments: {
    id: string;
    date: string;
    weightKg: number | null;
    bodyFatPct: number | null;
    leanMassKg: number | null;
  }[];
}
/** The student's weight history from check-ins and their published physical assessments. */
export function getEvolution(): Promise<GetEvolutionOutput> {
  return api.get<GetEvolutionOutput>(`/api/public/evolution`);
}

export interface GetLinksOutput {
  privacyUrl: string;
  termsUrl: string;
  supportUrl: string;
  deleteAccountUrl: string;
  passwordResetUrl: string;
}
/** Public pages of the website the app opens: privacy, terms, support, account deletion, password reset. */
export function getLinks(): Promise<GetLinksOutput> {
  return api.get<GetLinksOutput>(`/api/public/links`);
}

export interface GetMeOutput {
  name: string;
  email: string | null;
  hasAccess: boolean;
  isAdmin: boolean;
  planName: string | null;
}
/** The signed-in student's name, e-mail and whether their plan gives access. */
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetNutritionOutput {
  hasAccess: boolean;
  plan: {
    id: string;
    title: string;
    daily: {
      kcal: number | null;
      proteinG: number | null;
      carbG: number | null;
      fatG: number | null;
      waterL: number | null;
    };
    days: {
      key: string;
      label: string;
      kcal: number | null;
      note: string | null;
      meals: {
        name: string;
        time: string | null;
        kcal: number | null;
        proteinG: number | null;
        carbG: number | null;
        fatG: number | null;
        foods: string[];
        swaps: string[];
      }[];
    }[];
    tips: string[];
    shopping: {
      category: string;
      items: {
        name: string;
        amount: string | null;
      }[];
    }[];
  } | null;
}
/** The student's active eating plan: daily targets and the meals of each kind of day. */
export function getNutrition(): Promise<GetNutritionOutput> {
  return api.get<GetNutritionOutput>(`/api/public/nutrition`);
}

export interface GetTrainingOutput {
  hasAccess: boolean;
  plan: {
    id: string;
    title: string;
    weeklyTarget: number | null;
    workouts: {
      key: string;
      label: string;
      focus: string | null;
      durationMin: number | null;
      exercises: {
        name: string;
        sets: string | null;
        reps: string | null;
        rest: string | null;
        tips: string | null;
        videoUrl: string | null;
      }[];
    }[];
  } | null;
  completedThisWeek: number;
  doneToday: boolean;
}
/** The student's active training plan and this week's completed sessions. */
export function getTraining(): Promise<GetTrainingOutput> {
  return api.get<GetTrainingOutput>(`/api/public/training`);
}

export interface ListCardioOutput {
  hasAccess: boolean;
  sessions: {
    id: string;
    date: string;
    kind: string;
    durationMin: number | null;
    distanceKm: number | null;
    kcal: number | null;
    avgHr: number | null;
    fasting: boolean;
  }[];
}
/** The student's most recent cardio sessions, newest first. */
export function listCardio(): Promise<ListCardioOutput> {
  return api.get<ListCardioOutput>(`/api/public/cardio`);
}

export interface LogCardioInput {
  kind: "rua" | "esteira" | "bike" | "eliptico" | "natacao" | "caminhada" | "outro";
  durationMin?: number;
  distanceKm?: number;
  kcal?: number;
  avgHr?: number;
  fasting?: boolean;
  note?: string;
}
export interface LogCardioOutput {
  id: string;
  date: string;
  kind: string;
  durationMin: number | null;
  distanceKm: number | null;
  kcal: number | null;
  avgHr: number | null;
  fasting: boolean;
}
/** Records today's cardio session; it counts toward the day's activity, apart from the strength workout. */
export function logCardio(input: LogCardioInput): Promise<LogCardioOutput> {
  return api.post<LogCardioOutput>(`/api/public/cardio`, input);
}

export interface SyncHealthInput {
  source: "apple" | "health-connect";
  /**
   * @maxItems 14
   */
  days: {
    date: string;
    steps?: number | null;
    activeKcal?: number | null;
    sleepMinutes?: number | null;
    restingHr?: number | null;
    hrvMs?: number | null;
    exerciseMinutes?: number | null;
    distanceKm?: number | null;
  }[];
  /**
   * @maxItems 100
   */
  workouts: {
    externalId: string;
    start: string;
    end: string;
    kind: string;
    kcal?: number | null;
  }[];
}
export interface SyncHealthOutput {
  daysSaved: number;
  workoutsSaved: number;
}
/** Stores the watch readings the phone read, per day, and new watch workouts. */
export function syncHealth(input: SyncHealthInput): Promise<SyncHealthOutput> {
  return api.post<SyncHealthOutput>(`/api/public/health`, input);
}

export interface UploadCheckinPhotoInput {
  view: "frente" | "lado" | "costas";
  jpegBase64: string;
}
export interface UploadCheckinPhotoOutput {
  path: string;
}
/** Stores one evolution photo (front, side or back) in the student's private folder. */
export function uploadCheckinPhoto(input: UploadCheckinPhotoInput): Promise<UploadCheckinPhotoOutput> {
  return api.put<UploadCheckinPhotoOutput>(`/api/public/checkins`, input);
}
