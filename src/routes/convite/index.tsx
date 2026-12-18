import { createFileRoute } from "@tanstack/react-router";
import Convite from "@/pages/Convite";

export const Route = createFileRoute("/convite/")({
  component: Convite,
});
