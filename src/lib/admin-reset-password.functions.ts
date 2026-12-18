import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Input = z.object({ userId: z.string().uuid(), newPassword: z.string().min(6) });
export const adminResetPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (roleError || !role) throw new Error("Acesso negado - apenas administradores");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, { password: data.newPassword });
    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("weak") || message.includes("compromised") || message.includes("pwned"))
        throw new Error("Senha muito fraca ou comprometida em vazamentos. Use uma senha mais forte.");
      if (message.includes("same") || message.includes("different"))
        throw new Error("A nova senha não pode ser igual à senha atual.");
      if (message.includes("short") || message.includes("length") || message.includes("at least"))
        throw new Error("A senha deve ter pelo menos 6 caracteres.");
      if (message.includes("common") || message.includes("simple"))
        throw new Error("Senha muito comum. Use uma combinação única de caracteres.");
      throw new Error("Erro ao atualizar senha");
    }
    return { success: true, message: "Senha atualizada com sucesso" };
  });
