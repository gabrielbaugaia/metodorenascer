import { createFileRoute } from "@tanstack/react-router";
import CheckoutAsaas from "@/pages/CheckoutAsaas";

export const Route = createFileRoute("/checkout")({
  component: CheckoutAsaas,
});
