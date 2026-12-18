import { createFileRoute } from "@tanstack/react-router";
import AnamneseExterna from "@/pages/AnamneseExterna";

export const Route = createFileRoute("/anamnese-externa/$token")({
  component: AnamneseExterna,
});
