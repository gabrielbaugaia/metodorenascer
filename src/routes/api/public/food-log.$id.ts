import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/food-log/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "removeFood",
        summary: "Removes one entry from the student's own food log.",
        input: z.object({ id: z.uuid() }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("food_logs")
            .delete()
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Registro não encontrado");
          return { id: data.id };
        },
      }),
    ),
  },
});
