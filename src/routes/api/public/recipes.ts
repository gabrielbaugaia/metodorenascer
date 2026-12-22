import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import {
  apiError,
  apiGet,
  apiHandlers,
  apiPost,
  apiPut,
} from "@/lib/api-route";
import { loadPhoneAccess } from "@/lib/phone/access.server";
import { canGenerateRecipe, cleanRecipeText, recipeTitle, sameRecipe } from "@/lib/phone/extras";

const Recipe = z.object({
  id: z.uuid(),
  title: z.string(),
  ingredients: z.array(z.string()),
  content: z.string(),
  favorite: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});
const COLUMNS =
  "id, title, ingredients, recipe_content, is_favorite, created_at";
type Row = {
  id: string;
  title: string;
  ingredients: string[] | null;
  recipe_content: string;
  is_favorite: boolean | null;
  created_at: string;
};
const toRecipe = (row: Row) => ({
  id: row.id,
  title: row.title,
  ingredients: row.ingredients ?? [],
  content: row.recipe_content,
  favorite: row.is_favorite === true,
  createdAt: new Date(row.created_at).toISOString(),
});
const Ingredients = z.array(z.string().trim().min(1).max(60)).min(1).max(20);

export const Route = createFileRoute("/api/public/recipes")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRecipes",
        summary:
          "The student's saved recipes, newest first, and whether they can generate another one.",
        output: z.object({
          hasAccess: z.boolean(),
          canGenerate: z.boolean(),
          recipes: z.array(Recipe),
        }),
        handler: async ({ supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            return { hasAccess: false, canGenerate: false, recipes: [] };
          const [saved, usage] = await Promise.all([
            supabase
              .from("saved_recipes")
              .select(COLUMNS)
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(60),
            supabase
              .from("trial_usage")
              .select("used_recipe_count")
              .eq("user_id", userId)
              .maybeSingle(),
          ]);
          if (saved.error) throw saved.error;
          if (usage.error) throw usage.error;
          return {
            hasAccess: true,
            canGenerate: canGenerateRecipe(
              access.level,
              usage.data?.used_recipe_count ?? 0,
            ),
            recipes: (saved.data ?? []).map(toRecipe),
          };
        },
      }),
      apiPost({
        name: "generateRecipe",
        summary:
          "Writes one recipe from the ingredients the student has; nothing is saved until they keep it.",
        input: z.object({ ingredients: Ingredients }),
        output: z.object({ title: z.string(), content: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          const usage = await supabase
            .from("trial_usage")
            .select("used_recipe_count")
            .eq("user_id", userId)
            .maybeSingle();
          if (usage.error) throw usage.error;
          const used = usage.data?.used_recipe_count ?? 0;
          if (!canGenerateRecipe(access.level, used))
            throw apiError(403, "Receitas indisponíveis no seu plano");
          const { data, error } = await supabase.functions.invoke(
            "generate-recipe",
            { body: { ingredients: input.ingredients } },
          );
          const content =
            !error &&
            data &&
            typeof data === "object" &&
            typeof (data as { recipe?: unknown }).recipe === "string"
              ? (data as { recipe: string }).recipe
              : "";
          if (!content) throw apiError(503, "Receita indisponível agora");
          if (access.level === "trial") {
            // The student cannot create their own usage row, so the count is written by the server after the token is verified.
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const counted = await supabaseAdmin
              .from("trial_usage")
              .upsert(
                { user_id: userId, used_recipe_count: used + 1, updated_at: new Date().toISOString() },
                { onConflict: "user_id" },
              );
            if (counted.error) {
              console.error("[api] generateRecipe: usage not counted", counted.error.code);
              // Without the count the limit of the trial cannot hold, so the recipe is not handed out.
              throw apiError(503, "Receita indisponível agora");
            }
          }
          // The team's content standard: no markdown asterisks reach the student.
          const clean = cleanRecipeText(content);
          return { title: recipeTitle(clean), content: clean };
        },
      }),
      apiPut({
        name: "saveRecipe",
        summary: "Keeps a generated recipe in the student's own list.",
        input: z.object({
          title: z.string().trim().min(1).max(120),
          ingredients: Ingredients,
          content: z.string().trim().min(1).max(12000),
          favorite: z.boolean().optional(),
        }),
        output: Recipe,
        handler: async ({ input, supabase, userId }) => {
          const access = await loadPhoneAccess(supabase, userId);
          if (access.level === "none")
            throw apiError(403, "Plano sem acesso ativo");
          // Stored clean, whatever the caller sent.
          const title = recipeTitle(input.title);
          const content = cleanRecipeText(input.content);
          if (!content) throw apiError(400, "Receita vazia");
          // Saving the same recipe twice keeps one: the one already there is the answer.
          const saved = await supabase
            .from("saved_recipes")
            .select(COLUMNS)
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(60);
          if (saved.error) throw saved.error;
          const twin = (saved.data ?? []).find((row) =>
            sameRecipe({ title: row.title, content: row.recipe_content }, { title, content }),
          );
          if (twin) return toRecipe(twin);
          const { data, error } = await supabase
            .from("saved_recipes")
            .insert({
              user_id: userId,
              title,
              ingredients: input.ingredients,
              recipe_content: content,
              is_favorite: input.favorite === true,
            })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toRecipe(data);
        },
      }),
    ),
  },
});
