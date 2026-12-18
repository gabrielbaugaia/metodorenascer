import { createFileRoute } from "@tanstack/react-router";
import ConnectDashboard from "@/pages/connect/ConnectDashboard";

export const Route = createFileRoute("/connect/dashboard")({
  component: ConnectDashboard,
});
