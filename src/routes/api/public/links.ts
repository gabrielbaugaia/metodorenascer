import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getLinks",
        summary: "Public pages of the website the app opens: privacy, terms, support, account deletion, password reset.",
        public: true,
        output: z.object({
          privacyUrl: z.string(),
          termsUrl: z.string(),
          supportUrl: z.string(),
          deleteAccountUrl: z.string(),
          passwordResetUrl: z.string(),
        }),
        handler: ({ request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(/\/$/, "");
          return {
            privacyUrl: `${site}/privacidade`,
            termsUrl: `${site}/termos`,
            supportUrl: `${site}/suporte`,
            deleteAccountUrl: `${site}/excluir-conta`,
            passwordResetUrl: `${site}/redefinir-senha`,
          };
        },
      }),
    ),
  },
});
