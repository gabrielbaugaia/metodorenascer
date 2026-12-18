import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteAccount",
        summary: "Deletes the signed-in student's account and data; when it cannot finish, leaves the request for the team.",
        input: z.object({ confirm: z.literal("EXCLUIR") }),
        output: z.object({ completed: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { deleteStudentAccount } = await import("@/lib/phone/account.server");
          const result = await deleteStudentAccount(supabase, userId);
          if (result === "forbidden") throw apiError(403, "Conta de administrador não pode ser excluída pelo app");
          return { completed: result === "completed" };
        },
      }),
    ),
  },
});
