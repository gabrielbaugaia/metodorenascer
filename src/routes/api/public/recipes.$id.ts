import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/recipes/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "setRecipeFavorite",
        summary:
          "Marks or unmarks one of the student's saved recipes as a favourite.",
        input: z.object({ id: z.uuid(), favorite: z.boolean() }),
        output: z.object({ id: z.uuid(), favorite: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("saved_recipes")
            .update({ is_favorite: input.favorite })
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Receita não encontrada");
          return { id: data.id, favorite: input.favorite };
        },
      }),
      apiDelete({
        name: "deleteRecipe",
        summary: "Removes one of the student's saved recipes.",
        input: z.object({ id: z.uuid() }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("saved_recipes")
            .delete()
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Receita não encontrada");
          return { id: data.id };
        },
      }),
    ),
  },
});
