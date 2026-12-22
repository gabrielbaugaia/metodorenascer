// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AddFoodsInput {
  meal: "breakfast" | "lunch" | "dinner" | "snack";
  /**
   * @minItems 1
   * @maxItems 20
   */
  foods: {
    name: string;
    portion: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }[];
}
export interface AddFoodsOutput {
  entries: {
    id: string;
    meal: string;
    name: string;
    portion: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }[];
}
/** Adds one or more foods to today's log, under one meal. */
export function addFoods(input: AddFoodsInput): Promise<AddFoodsOutput> {
  return api.post<AddFoodsOutput>(`/api/public/food-log`, input);
}

export interface AnalyzeCheckinInput {
  id: string;
}
export interface AnalyzeCheckinOutput {
  id: string;
  date: string;
  weightKg: number | null;
  hasPhotos: boolean;
  sections: {
    title: string;
    lines: string[];
  }[];
}
/** Compares the photos of one check-in with the student's first photos and stores the written result on that check-in. */
export function analyzeCheckin(input: AnalyzeCheckinInput): Promise<AnalyzeCheckinOutput> {
  const { id, ...rest } = input;
  return api.post<AnalyzeCheckinOutput>(`/api/public/checkins/${encodeURIComponent(String(id))}/analysis`, rest);
}

export interface CompleteWorkoutInput {
  workoutLabel: string;
  exercisesCompleted: number;
  durationMinutes: number;
  effort?: "leve" | "moderado" | "intenso" | "maximo";
  note?: string;
  sessionId?: string;
  performedOn?: string;
  /**
   * @maxItems 300
   */
  sets?: {
    exerciseName: string;
    setNumber: number;
    weightKg: number;
    reps: number;
  }[];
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

export interface DeleteRecipeInput {
  id: string;
}
export interface DeleteRecipeOutput {
  id: string;
}
/** Removes one of the student's saved recipes. */
export function deleteRecipe(input: DeleteRecipeInput): Promise<DeleteRecipeOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteRecipeOutput>(`/api/public/recipes/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GenerateRecipeInput {
  /**
   * @minItems 1
   * @maxItems 20
   */
  ingredients: string[];
}
export interface GenerateRecipeOutput {
  title: string;
  content: string;
}
/** Writes one recipe from the ingredients the student has; nothing is saved until they keep it. */
export function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  return api.post<GenerateRecipeOutput>(`/api/public/recipes`, input);
}

export interface GetAchievementsOutput {
  hasAccess: boolean;
  currentStreak: number;
  longestStreak: number;
  workouts: number;
  checkins: number;
  achievements: {
    id: string;
    name: string;
    description: string;
    requirement: number;
    current: number;
    unlocked: boolean;
  }[];
}
/** The student's training streak, totals and each achievement with its progress, counted from their real records. */
export function getAchievements(): Promise<GetAchievementsOutput> {
  return api.get<GetAchievementsOutput>(`/api/public/achievements`);
}

export interface GetAnamneseOutput {
  completed: boolean;
  hasAccess: boolean;
  birthDate: string | null;
  sex: string | null;
  weightKg: number | null;
  heightCm: number | null;
  goal: string | null;
  trainedBefore: boolean | null;
  place: string | null;
  daysPerWeek: string | null;
  level: string | null;
  healthConditions: string | null;
  injuries: string | null;
  takesMedication: boolean | null;
  mealsPerDay: string | null;
  foodRestrictions: string | null;
  sleep: string | null;
  stress: string | null;
  wakeTime: string | null;
  sleepTime: string | null;
  trainingTime: string | null;
  trainingPreferences: string | null;
  notes: string | null;
}
/** Whether the student's initial questionnaire is done, with the answers already on file to prefill it. */
export function getAnamnese(): Promise<GetAnamneseOutput> {
  return api.get<GetAnamneseOutput>(`/api/public/anamnese`);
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

export interface GetCheckinAnalysisInput {
  id: string;
}
export interface GetCheckinAnalysisOutput {
  id: string;
  date: string;
  weightKg: number | null;
  hasPhotos: boolean;
  sections: {
    title: string;
    lines: string[];
  }[];
}
/** One of the student's own check-ins with the written comparison of their photos, when it exists. */
export function getCheckinAnalysis(input: GetCheckinAnalysisInput): Promise<GetCheckinAnalysisOutput> {
  const { id, ...rest } = input;
  return api.get<GetCheckinAnalysisOutput>(`/api/public/checkins/${encodeURIComponent(String(id))}/analysis` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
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

export interface GetFoodDayOutput {
  hasAccess: boolean;
  date: string;
  entries: {
    id: string;
    meal: string;
    name: string;
    portion: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }[];
  totals: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  targets: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  } | null;
}
/** What the student logged eating today, the day's totals and their calorie and macro targets when set. */
export function getFoodDay(): Promise<GetFoodDayOutput> {
  return api.get<GetFoodDayOutput>(`/api/public/food-log`);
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

export interface GetSubscriptionInput {
  platform?: "ios" | "android";
}
export interface GetSubscriptionOutput {
  status: "active" | "inactive" | "expired" | "__unknown__";
  source: "admin" | "asaas" | "apple" | "google" | "team" | "none" | "__unknown__";
  planName: string | null;
  endsAt: string | null;
  purchasesReady: boolean;
  plans: {
    slug: string;
    name: string;
    intro: string;
    features: string[];
    productId: string | null;
  }[];
}
/** Whether the student's plan is active, where it was bought, and the plans the store sells in the app. Prices come from the store, never from here. */
export function getSubscription(input: GetSubscriptionInput = {}): Promise<GetSubscriptionOutput> {
  return api.get<GetSubscriptionOutput>(`/api/public/subscription` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"status":{"enum":["active","inactive","expired"]},"source":{"enum":["admin","asaas","apple","google","team","none"]}}}) as GetSubscriptionOutput);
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
        lastLoad: {
          weightKg: number;
          reps: number;
          date: string;
        } | null;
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

export interface ListRecipesOutput {
  hasAccess: boolean;
  canGenerate: boolean;
  recipes: {
    id: string;
    title: string;
    ingredients: string[];
    content: string;
    favorite: boolean;
    createdAt: string;
  }[];
}
/** The student's saved recipes, newest first, and whether they can generate another one. */
export function listRecipes(): Promise<ListRecipesOutput> {
  return api.get<ListRecipesOutput>(`/api/public/recipes`);
}

export interface ListStudentsOutput {
  students: {
    id: string;
    name: string;
    anamneseDone: boolean;
    lastWorkout: string | null;
    lastCheckin: string | null;
    weightKg: number | null;
  }[];
}
/** For the consultancy's administrator only: active students with their last workout and last check-in. */
export function listStudents(): Promise<ListStudentsOutput> {
  return api.get<ListStudentsOutput>(`/api/public/students`);
}

export interface LogCardioInput {
  kind: "rua" | "esteira" | "bike" | "eliptico" | "natacao" | "caminhada" | "outro";
  durationMin?: number;
  distanceKm?: number;
  kcal?: number;
  avgHr?: number;
  fasting?: boolean;
  note?: string;
  clientId?: string;
  performedOn?: string;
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

export interface RemoveFoodInput {
  id: string;
}
export interface RemoveFoodOutput {
  id: string;
}
/** Removes one entry from the student's own food log. */
export function removeFood(input: RemoveFoodInput): Promise<RemoveFoodOutput> {
  const { id, ...rest } = input;
  return api.delete<RemoveFoodOutput>(`/api/public/food-log/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface RequestProtocolInput {
  kind: "treino" | "nutricao" | "mindset";
}
export interface RequestProtocolOutput {
  created: boolean;
}
/** Asks for the student's first training, diet or mindset plan from the questionnaire on file; the monthly limit still applies. */
export function requestProtocol(input: RequestProtocolInput): Promise<RequestProtocolOutput> {
  return api.post<RequestProtocolOutput>(`/api/public/anamnese`, input);
}

export interface SaveAnamneseInput {
  birthDate: string;
  sex: "masculino" | "feminino";
  weightKg: number;
  heightCm: number;
  goal: "emagrecimento" | "hipertrofia" | "definicao" | "saude" | "condicionamento" | "força";
  trainedBefore: boolean;
  place: "casa" | "academia" | "ambos";
  daysPerWeek: "2" | "3" | "4" | "5" | "6";
  level: "iniciante" | "intermediario" | "avancado";
  healthConditions: string;
  injuries: string;
  takesMedication: boolean;
  medication: string;
  mealsPerDay: "2" | "3" | "4" | "5" | "6+";
  foodRestrictions: string;
  sleep: "excelente" | "boa" | "regular" | "ruim";
  stress: "baixo" | "moderado" | "alto" | "muito_alto";
  wakeTime: string;
  sleepTime: string;
  trainingTime: string;
  trainingPreferences: string;
  notes: string;
}
export interface SaveAnamneseOutput {
  completed: boolean;
}
/** Stores the student's initial questionnaire on their own profile. */
export function saveAnamnese(input: SaveAnamneseInput): Promise<SaveAnamneseOutput> {
  return api.put<SaveAnamneseOutput>(`/api/public/anamnese`, input);
}

export interface SaveRecipeInput {
  title: string;
  /**
   * @minItems 1
   * @maxItems 20
   */
  ingredients: string[];
  content: string;
  favorite?: boolean;
}
export interface SaveRecipeOutput {
  id: string;
  title: string;
  ingredients: string[];
  content: string;
  favorite: boolean;
  createdAt: string;
}
/** Keeps a generated recipe in the student's own list. */
export function saveRecipe(input: SaveRecipeInput): Promise<SaveRecipeOutput> {
  return api.put<SaveRecipeOutput>(`/api/public/recipes`, input);
}

export interface ScanMealInput {
  jpegBase64: string;
}
export interface ScanMealOutput {
  foods: {
    name: string;
    portion: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }[];
}
/** Reads a photo of a plate and returns the foods it finds with estimated portions; nothing is logged until the student confirms. */
export function scanMeal(input: ScanMealInput): Promise<ScanMealOutput> {
  return api.put<ScanMealOutput>(`/api/public/food-log`, input);
}

export interface SetRecipeFavoriteInput {
  id: string;
  favorite: boolean;
}
export interface SetRecipeFavoriteOutput {
  id: string;
  favorite: boolean;
}
/** Marks or unmarks one of the student's saved recipes as a favourite. */
export function setRecipeFavorite(input: SetRecipeFavoriteInput): Promise<SetRecipeFavoriteOutput> {
  const { id, ...rest } = input;
  return api.patch<SetRecipeFavoriteOutput>(`/api/public/recipes/${encodeURIComponent(String(id))}`, rest);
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

export interface ValidateStorePurchaseInput {
  platform: "ios" | "android";
  productId: string;
  proof: string;
}
export interface ValidateStorePurchaseOutput {
  status: "active" | "__unknown__";
  planName: string | null;
}
/** Confirms with Apple or Google a purchase made in the app before any access is given. Refuses everything until store validation is configured on the server. */
export function validateStorePurchase(input: ValidateStorePurchaseInput): Promise<ValidateStorePurchaseOutput> {
  return api.post<ValidateStorePurchaseOutput>(`/api/public/subscription`, input).then((data) => _knownEnums(data, {"props":{"status":{"enum":["active"]}}}) as ValidateStorePurchaseOutput);
}
