import { createFileRoute } from "@tanstack/react-router";
import Oferta from "@/pages/Oferta";

export const Route = createFileRoute("/oferta")({
  component: Oferta,
});
