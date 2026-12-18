import { createFileRoute } from "@tanstack/react-router";
import LandingGB from "@/pages/LandingGB";

export const Route = createFileRoute("/")({
  component: LandingGB,
});
