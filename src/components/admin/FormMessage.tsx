import type { ActionResult } from "@/app/admin/actions";

/** Mensagem de sucesso (dourada) ou erro (vermelha) depois de salvar. */
export default function FormMessage({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p role={result.ok ? "status" : "alert"} className={`text-sm ${result.ok ? "text-gold" : "text-danger"}`}>
      {result.message}
    </p>
  );
}
