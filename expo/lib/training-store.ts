import type { GetTrainingOutput } from "./api.gen";

// The last plan the Treino tab loaded, so opening a workout draws at once instead of waiting on the network.
let last: GetTrainingOutput | null = null;

export const rememberTraining = (training: GetTrainingOutput | null) => {
  last = training;
};
export const lastTraining = () => last;
