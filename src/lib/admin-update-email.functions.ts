import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Input = z.object({ userId: z.string().uuid(), newEmail: z.string().email() });
export const adminUpdateEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (roleError || !role) throw new Error("Acesso negado - apenas administradores");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: updated, error } = await supabaseAdmin.auth.admin.updateUserById(
      data.userId, { email: data.newEmail, email_confirm: true },
    );
    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("already") || message.includes("exists") || message.includes("duplicate"))
        throw new Error("Este email já está em uso por outra conta.");
      if (message.includes("invalid")) throw new Error("Formato de email inválido.");
      throw new Error("Erro ao atualizar email");
    }
    const { error: profileError } = await supabaseAdmin.from("profiles")
      .update({ email: data.newEmail }).eq("id", data.userId);
    if (profileError) console.error("Error updating profile email:", profileError);
    return { success: true, message: "Email atualizado com sucesso", newEmail: updated.user.email };
  });
