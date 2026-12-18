import { createFileRoute } from "@tanstack/react-router";
import { AdminGuard } from "@/components/auth/AdminGuard";
import AdminExerciseGifs from "@/pages/admin/AdminExerciseGifs";

export const Route = createFileRoute("/admin/gifs")({
  component: () => (
    <AdminGuard>
      <AdminExerciseGifs />
    </AdminGuard>
  ),
});
