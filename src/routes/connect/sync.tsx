import { createFileRoute } from "@tanstack/react-router";
import ConnectSync from "@/pages/connect/ConnectSync";

export const Route = createFileRoute("/connect/sync")({
  component: ConnectSync,
});
