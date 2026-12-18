import { createFileRoute } from "@tanstack/react-router";
import ConviteLink from "@/pages/ConviteLink";

export const Route = createFileRoute("/convite/$slug")({
  component: ConviteLink,
});
