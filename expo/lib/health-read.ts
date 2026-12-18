import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

import { HealthConnect, HealthKit } from "./health";
import {
  averageByDay,
  dayKey,
  type DaySummary,
  emptyDay,
  type HealthSnapshot,
  lastDays,
  minutesByEndDay,
  startOfDay,
  type Workout,
} from "./health-days";

const CONNECTED_KEY = "health.connected.v1";
const DAYS = 7;

export type HealthAvailability =
  | { kind: "apple" }
  | { kind: "health-connect" }
  | { kind: "unavailable"; reason: string };

/** Which health store this phone has, or the reason it has none, in the person's words. */
export function healthAvailability(): HealthAvailability {
  if (Platform.OS === "ios") {
    if (HealthKit?.isHealthDataAvailable()) return { kind: "apple" };
    return { kind: "unavailable", reason: "O app Saúde não está disponível neste aparelho." };
  }
  if (Platform.OS === "android") {
    if (HealthConnect) return { kind: "health-connect" };
    return { kind: "unavailable", reason: "O Health Connect não está disponível neste aparelho." };
  }
  return { kind: "unavailable", reason: "A leitura do relógio funciona no app instalado no iPhone ou no Android." };
}

const APPLE_READ = [
  "HKQuantityTypeIdentifierStepCount",
  "HKQuantityTypeIdentifierActiveEnergyBurned",
  "HKQuantityTypeIdentifierRestingHeartRate",
  "HKQuantityTypeIdentifierHeartRateVariabilitySDNN",
  "HKQuantityTypeIdentifierAppleExerciseTime",
  "HKQuantityTypeIdentifierDistanceWalkingRunning",
  "HKCategoryTypeIdentifierSleepAnalysis",
  "HKWorkoutTypeIdentifier",
] as const;

const ANDROID_READ = [
  { accessType: "read", recordType: "Steps" },
  { accessType: "read", recordType: "ActiveCaloriesBurned" },
  { accessType: "read", recordType: "SleepSession" },
  { accessType: "read", recordType: "RestingHeartRate" },
  { accessType: "read", recordType: "HeartRateVariabilityRmssd" },
  { accessType: "read", recordType: "ExerciseSession" },
  { accessType: "read", recordType: "Distance" },
] as const;

export async function wasConnected(): Promise<boolean> {
  return (await AsyncStorage.getItem(CONNECTED_KEY)) === "1";
}

export async function forgetConnection(): Promise<void> {
  await AsyncStorage.removeItem(CONNECTED_KEY);
}

/** Shows the system's permission sheet. Resolves true when the person can now be read. */
export async function connectHealth(): Promise<boolean> {
  const available = healthAvailability();
  if (available.kind === "apple" && HealthKit) {
    // Apple never tells an app whether reading was allowed, only that the sheet was answered.
    const answered = await HealthKit.requestAuthorization({ toRead: APPLE_READ });
    if (answered) await AsyncStorage.setItem(CONNECTED_KEY, "1");
    return answered;
  }
  if (available.kind === "health-connect" && HealthConnect) {
    const status = await HealthConnect.getSdkStatus();
    if (status !== HealthConnect.SdkAvailabilityStatus.SDK_AVAILABLE) return false;
    await HealthConnect.initialize();
    const granted = await HealthConnect.requestPermission([...ANDROID_READ]);
    const ok = granted.length > 0;
    if (ok) await AsyncStorage.setItem(CONNECTED_KEY, "1");
    return ok;
  }
  return false;
}

const APPLE_KINDS: Record<number, string> = {
  13: "Ciclismo",
  20: "Musculação",
  37: "Corrida",
  50: "Musculação",
  52: "Caminhada",
  63: "HIIT",
};

const ANDROID_KINDS: Record<number, string> = {
  8: "Ciclismo",
  36: "HIIT",
  56: "Corrida",
  70: "Musculação",
  79: "Caminhada",
  81: "Musculação",
};

function fill(days: DaySummary[], field: keyof Omit<DaySummary, "date">, values: Record<string, number>) {
  for (const day of days) {
    const value = values[day.date];
    if (value !== undefined) day[field] = value;
  }
}

async function readApple(now: Date): Promise<HealthSnapshot> {
  const hk = HealthKit;
  if (!hk) throw new Error("HealthKit missing");
  const dates = lastDays(DAYS, now);
  const days = dates.map(emptyDay);
  const from = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (DAYS - 1)));
  const filter = { date: { startDate: from, endDate: now } };

  const perDay = async (
    run: () => Promise<readonly { startDate?: Date; sumQuantity?: { quantity: number }; averageQuantity?: { quantity: number } }[]>,
    pick: "sumQuantity" | "averageQuantity",
    digits = 0,
  ) => {
    const out: Record<string, number> = {};
    // One denied or empty type must not hide the others.
    const rows = await run().catch(() => []);
    for (const row of rows) {
      const quantity = row[pick]?.quantity;
      if (row.startDate && quantity !== undefined && Number.isFinite(quantity)) {
        const scale = 10 ** digits;
        out[dayKey(row.startDate)] = Math.round(quantity * scale) / scale;
      }
    }
    return out;
  };
  const day = { day: 1 };

  const [steps, kcal, resting, hrv, exercise, distance, sleep, workouts] = await Promise.all([
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierStepCount", ["cumulativeSum"], from, day, { filter, unit: "count" }), "sumQuantity"),
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierActiveEnergyBurned", ["cumulativeSum"], from, day, { filter, unit: "kcal" }), "sumQuantity"),
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierRestingHeartRate", ["discreteAverage"], from, day, { filter, unit: "count/min" }), "averageQuantity"),
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierHeartRateVariabilitySDNN", ["discreteAverage"], from, day, { filter, unit: "ms" }), "averageQuantity"),
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierAppleExerciseTime", ["cumulativeSum"], from, day, { filter, unit: "min" }), "sumQuantity"),
    perDay(() => hk.queryStatisticsCollectionForQuantity("HKQuantityTypeIdentifierDistanceWalkingRunning", ["cumulativeSum"], from, day, { filter, unit: "km" }), "sumQuantity", 1),
    hk.queryCategorySamples("HKCategoryTypeIdentifierSleepAnalysis", { limit: 0, filter }).catch(() => []),
    hk.queryWorkoutSamples({ limit: 30, ascending: false, filter }).catch(() => []),
  ]);

  fill(days, "steps", steps);
  fill(days, "activeKcal", kcal);
  fill(days, "restingHr", resting);
  fill(days, "hrvMs", hrv);
  fill(days, "exerciseMinutes", exercise);
  fill(days, "distanceKm", distance);
  // 0 is "in bed" and 2 is "awake"; every other value is a stage of sleep.
  const asleep = sleep.filter((s) => s.value !== 0 && s.value !== 2).map((s) => ({ start: s.startDate, end: s.endDate }));
  fill(days, "sleepMinutes", minutesByEndDay(asleep));

  const list: Workout[] = workouts.map((w) => ({
    id: w.uuid,
    start: w.startDate.toISOString(),
    end: w.endDate.toISOString(),
    kind: APPLE_KINDS[w.workoutActivityType] ?? "Treino",
    kcal: w.totalEnergyBurned ? Math.round(w.totalEnergyBurned.quantity) : null,
  }));

  return { days, workouts: list, source: "apple", readAt: now.toISOString() };
}

async function readAndroid(now: Date): Promise<HealthSnapshot> {
  const hc = HealthConnect;
  if (!hc) throw new Error("Health Connect missing");
  await hc.initialize();
  const dates = lastDays(DAYS, now);
  const days = dates.map(emptyDay);
  const from = startOfDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (DAYS - 1)));
  const range = { operator: "between" as const, startTime: from.toISOString(), endTime: now.toISOString() };
  const slicer = { period: "DAYS" as const, length: 1 };

  const [steps, kcal, distance, resting, hrv, sleep, sessions] = await Promise.all([
    hc.aggregateGroupByPeriod({ recordType: "Steps", timeRangeFilter: range, timeRangeSlicer: slicer }).catch(() => []),
    hc.aggregateGroupByPeriod({ recordType: "ActiveCaloriesBurned", timeRangeFilter: range, timeRangeSlicer: slicer }).catch(() => []),
    hc.aggregateGroupByPeriod({ recordType: "Distance", timeRangeFilter: range, timeRangeSlicer: slicer }).catch(() => []),
    hc.readRecords("RestingHeartRate", { timeRangeFilter: range }).catch(() => ({ records: [] })),
    hc.readRecords("HeartRateVariabilityRmssd", { timeRangeFilter: range }).catch(() => ({ records: [] })),
    hc.readRecords("SleepSession", { timeRangeFilter: range }).catch(() => ({ records: [] })),
    hc.readRecords("ExerciseSession", { timeRangeFilter: range, ascendingOrder: false }).catch(() => ({ records: [] })),
  ]);

  const byStart = <T>(rows: readonly { startTime: string; result: T }[], pick: (result: T) => number, digits = 0) => {
    const out: Record<string, number> = {};
    for (const row of rows) {
      const value = pick(row.result);
      if (Number.isFinite(value)) {
        const scale = 10 ** digits;
        out[dayKey(new Date(row.startTime))] = Math.round(value * scale) / scale;
      }
    }
    return out;
  };

  fill(days, "steps", byStart(steps, (r) => r.COUNT_TOTAL));
  fill(days, "activeKcal", byStart(kcal, (r) => r.ACTIVE_CALORIES_TOTAL?.inKilocalories));
  fill(days, "distanceKm", byStart(distance, (r) => r.DISTANCE?.inKilometers, 1));
  fill(days, "restingHr", averageByDay(resting.records.map((r) => ({ at: new Date(r.time), value: r.beatsPerMinute }))));
  fill(days, "hrvMs", averageByDay(hrv.records.map((r) => ({ at: new Date(r.time), value: r.heartRateVariabilityMillis }))));
  fill(days, "sleepMinutes", minutesByEndDay(sleep.records.map((r) => ({ start: new Date(r.startTime), end: new Date(r.endTime) }))));
  const sessionSpans = sessions.records.map((r) => ({ start: new Date(r.startTime), end: new Date(r.endTime) }));
  fill(days, "exerciseMinutes", minutesByEndDay(sessionSpans));

  const list: Workout[] = sessions.records.slice(0, 30).map((r, i) => ({
    id: r.metadata?.id ?? `${r.startTime}-${i}`,
    start: r.startTime,
    end: r.endTime,
    kind: ANDROID_KINDS[r.exerciseType] ?? "Treino",
    kcal: null,
  }));

  return { days, workouts: list, source: "health-connect", readAt: now.toISOString() };
}

/** Reads the last week from the phone's health store. Call only after `connectHealth` succeeded once. */
export async function readHealth(now: Date = new Date()): Promise<HealthSnapshot> {
  const available = healthAvailability();
  if (available.kind === "apple") return readApple(now);
  if (available.kind === "health-connect") return readAndroid(now);
  throw new Error(available.reason);
}
