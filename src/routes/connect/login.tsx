import { createFileRoute } from "@tanstack/react-router";
import ConnectLogin from "@/pages/connect/ConnectLogin";

export const Route = createFileRoute("/connect/login")({
  component: ConnectLogin,
});
